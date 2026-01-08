// Core types for deblur

// Tracked date types - these light up on the calendar
export type TrackedDateType = 'deadline' | 'countdown' | 'milestone' | 'frame' | 'countup'

export interface TrackedDate {
  id: string
  title: string
  type: TrackedDateType
  date: Date
  endDate?: Date        // For time frames
  originDate?: Date     // For count-ups (the date being counted from)
  color: string         // CSS class suffix: 'deadline', 'countdown', etc.
  googleEventId?: string
  createdAt: Date
}

// Calendar event from Google
export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start: Date
  end: Date
  allDay: boolean
  color?: string
  colorId?: string
  calendarId: string
  location?: string
  recurrence?: string[]
  attendees?: EventAttendee[]
  conferenceData?: ConferenceData
  reminders?: EventReminders
  status?: 'confirmed' | 'tentative' | 'cancelled'
  visibility?: 'default' | 'public' | 'private' | 'confidential'
  busy?: boolean
}

export interface EventAttendee {
  email: string
  displayName?: string
  responseStatus?: 'needsAction' | 'declined' | 'tentative' | 'accepted'
  organizer?: boolean
  self?: boolean
}

export interface ConferenceData {
  conferenceId?: string
  conferenceSolution?: {
    name: string
    iconUri?: string
  }
  entryPoints?: {
    entryPointType: 'video' | 'phone' | 'sip' | 'more'
    uri: string
    label?: string
  }[]
}

export interface EventReminders {
  useDefault: boolean
  overrides?: {
    method: 'email' | 'popup'
    minutes: number
  }[]
}

// Task from Google Tasks
export interface Task {
  id: string
  title: string
  notes?: string
  due?: Date
  status: 'needsAction' | 'completed'
  completed?: Date
  taskListId: string
}

export interface TaskList {
  id: string
  title: string
}

// View modes
export type ViewMode = 'year' | 'today'

// Day cell state for year grid
export interface DayCellState {
  date: Date
  dayOfMonth: number
  isPast: boolean
  isToday: boolean
  isEmpty: boolean  // For non-existent days (Feb 30, etc.)
  events: CalendarEvent[]
  trackedDate?: TrackedDate
  glowClass?: string // 'glow-today', 'glow-deadline', etc.
}

// LLM extracted event data
export interface ExtractedEventData {
  title: string
  description?: string
  location?: string
  startDate: string
  endDate?: string
  allDay?: boolean
  attendees?: string[]
  confidence: number
}

// App state
export interface AppState {
  currentDate: Date
  viewMode: ViewMode
  selectedDate: Date | null
  events: CalendarEvent[]
  trackedDates: TrackedDate[]
  isLoading: boolean
}

// Neon color palette for tracked dates
export const NEON_COLORS = {
  deadline: { name: 'Red', class: 'glow-deadline', hex: '#ff3b5c' },
  countdown: { name: 'Pink', class: 'glow-countdown', hex: '#ff2d92' },
  milestone: { name: 'Purple', class: 'glow-milestone', hex: '#bf5af2' },
  'frame-start': { name: 'Teal', class: 'glow-frame-start', hex: '#00d4aa' },
  'frame-end': { name: 'Cyan', class: 'glow-frame-end', hex: '#00e5ff' },
} as const
