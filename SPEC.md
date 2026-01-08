# deblur - Technical Specification

> Clarity for time blindness

## Overview

deblur is a calendar app designed for people with time blindness. It visualizes time through a "city lights through rain" aesthetic - important dates glow like distant lights, making the abstract passage of time tangible and motivating.

## Core Philosophy

- **Year-first thinking**: See the full year at a glance, not just today
- **Important dates drive visualization**: Deadlines, countdowns, and milestones light up the calendar
- **Regular events are secondary**: Standard calendar events are subtle (white dots)
- **Minimal friction**: LLM-first entry via Groq, minimal manual input
- **Time awareness**: "Leave by" times, day-of-year progress, countdown tracking

---

## MVP Features

### 1. Year View (Primary)

A 12x31 grid showing the entire year at once.

**Layout:**
- 12 rows (months: Jan-Dec)
- 31 columns (days: 1-31)
- Empty cells for non-existent days (Feb 29-31, Apr 31, etc.)
- Month labels on the left

**Visual states for day cells:**

| State | Visual | Use Case |
|-------|--------|----------|
| Default | `rgba(255,255,255,0.02)` | Empty future day |
| Past | Blue-gray tint `rgba(100,120,150,0.06)` | Days that have passed |
| Today | Amber glow with large spread | Current day |
| Has Event | White dot (4px) | Regular calendar events |
| Busy | Brighter white dot (5px) | Multiple events |
| Deadline | Red glow | Hard deadlines |
| Countdown | Orange glow | Upcoming important dates |
| Milestone | Purple glow | Anniversaries, achievements |
| Frame Start | Teal glow | Start of a time period |
| Frame End | Blue glow | End of a time period |

**Glow effect (city lights):**
```css
box-shadow:
  0 0 15px rgba(color, 0.5),
  0 0 35px rgba(color, 0.25),
  0 0 55px rgba(color, 0.1);
```

**Interactions:**
- Hover: Show tooltip with day number + weekday
- Click: Navigate to Today view for that date
- Year nav arrows: Switch between years

**Header info:**
- Year title with nav arrows
- Progress: "day X of 365"

### 2. Today View (Detail)

Focused view of a single day with navigation.

**Header:**
- Back to Year button
- Date nav arrows (yesterday/tomorrow)
- Date display: "Wednesday, Jan 7"
- Sub-text: "day 7 of 365"

**Main content:**
- Timeline of events (to be designed)
- "Leave by" times with travel duration badges

### 3. Tracking System (Sidebar)

User-defined important dates that light up the calendar.

**Types of tracked items:**

| Type | Color | Description |
|------|-------|-------------|
| Deadline | Red | Hard due dates |
| Countdown | Orange | Upcoming events to anticipate |
| Milestone | Purple | Anniversaries, achievements |
| Time Frame | Teal/Blue | Date ranges (start/end) |
| Count-up | Gray | Days since an event |

**Sidebar display:**
- Colored dot matching calendar glow
- Title
- Count (e.g., "6d", "32d", "Aug 16-23")

**Auto-generated tracking:**
- End of month
- End of year
- (Future: next birthday in contacts, etc.)

**Storage:**
- Tracked items sync to Google Calendar as all-day events
- Special prefix or calendar for identification

### 4. Universal Add (Command Palette)

Single entry point for creating anything.

**Trigger:** Click add button or `Cmd+K`

**Entry types:**
- Event (syncs to Google Calendar)
- Task (syncs to Google Tasks)
- Tracked Date (countdown/deadline/milestone)

**Input:**
- Natural language via Groq LLM
- Examples:
  - "lunch with alex tomorrow at 1pm"
  - "resume deadline jan 13" (creates deadline)
  - "mom's birthday feb 8" (creates countdown)
  - "conference aug 16-23" (creates time frame)

### 5. Google Calendar Integration

**Read:**
- Fetch events for year view (detect which days have events)
- Fetch events for today view (full details)

**Write:**
- Create events via add modal
- Update events (drag in future)
- Delete events

**Tracked dates:**
- Store as all-day events in a dedicated "deblur" calendar
- Or use extended properties for metadata

### 6. Settings

**Minimal settings panel:**
- Google account (sign in/out)
- Groq API key
- Theme (dark only for MVP)

---

## Technical Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + CSS variables |
| State | Zustand |
| Auth | NextAuth.js (Google OAuth) |
| API | Google Calendar API, Google Tasks API |
| LLM | Groq (llama-3.3-70b-versatile) |
| Database | None for MVP (all data in Google) |

## File Structure

```
/home/jut/projects/deblur/
├── SPEC.md                 # This file
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── calendar/
│   │       │   └── events/route.ts
│   │       └── llm/route.ts
│   ├── components/
│   │   ├── YearView.tsx
│   │   ├── TodayView.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── AddModal.tsx
│   │   └── TrackingCard.tsx
│   ├── hooks/
│   │   ├── useCalendar.ts
│   │   └── useTracking.ts
│   ├── lib/
│   │   ├── google.ts
│   │   ├── llm.ts
│   │   └── date-utils.ts
│   ├── store/
│   │   └── calendar.ts
│   └── types/
│       └── index.ts
├── public/
├── .env.local
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## Design Tokens

```css
:root {
  /* Background */
  --bg-primary: #0a0a0f;
  --bg-secondary: rgba(255, 255, 255, 0.02);
  --bg-hover: rgba(255, 255, 255, 0.08);
  --bg-past: rgba(100, 120, 150, 0.06);

  /* Text */
  --text-primary: rgba(255, 255, 255, 0.9);
  --text-secondary: rgba(255, 255, 255, 0.5);
  --text-muted: rgba(255, 255, 255, 0.25);

  /* Accent colors (city lights) */
  --amber: #f59e0b;      /* Today */
  --orange: #fb923c;     /* Countdown */
  --red: #ef4444;        /* Deadline */
  --purple: #a855f7;     /* Milestone */
  --teal: #14b8a6;       /* Frame start */
  --blue: #3b82f6;       /* Frame end */

  /* Borders */
  --border: rgba(255, 255, 255, 0.06);
}
```

---

## Data Models

### TrackedDate

```typescript
interface TrackedDate {
  id: string
  title: string
  type: 'deadline' | 'countdown' | 'milestone' | 'frame' | 'countup'
  date: Date           // For single dates
  endDate?: Date       // For time frames
  originDate?: Date    // For count-ups (the date being counted from)
  googleEventId?: string  // If synced to GCal
}
```

### CalendarEvent

```typescript
interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  allDay: boolean
  location?: string
  description?: string
}
```

---

## MVP Milestones

1. **Project setup** - Next.js, Tailwind, basic structure
2. **Year view** - Static grid with visual states
3. **Today view** - Basic day view with navigation
4. **View switching** - Click day → Today, back to Year
5. **Google auth** - NextAuth with Google OAuth
6. **Event fetching** - Load events, show dots on year view
7. **Tracking system** - Add/display tracked dates
8. **Add modal** - Basic event creation
9. **Groq integration** - Natural language parsing
10. **Polish** - Animations, hover states, responsiveness

---

## Future (Post-MVP)

- "Leave by" times with travel calculation
- Drag & drop events
- Week view
- Multiple calendars
- Tasks integration
- Mobile responsive
- Keyboard navigation
- Undo/redo
- Recurring tracked dates (annual birthdays)
