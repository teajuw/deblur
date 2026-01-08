'use client'

import { useMemo } from 'react'
import { useCalendarStore } from '@/store/calendar'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function TodayView() {
  const {
    selectedDate,
    events,
    setViewMode,
    goToPreviousDay,
    goToNextDay,
  } = useCalendarStore()

  const date = selectedDate || new Date()

  const dayOfYear = useMemo(() => {
    const start = new Date(date.getFullYear(), 0, 0)
    const diff = date.getTime() - start.getTime()
    return Math.floor(diff / (1000 * 60 * 60 * 24))
  }, [date])

  const totalDays = date.getFullYear() % 4 === 0 ? 366 : 365

  const dayEvents = useMemo(() => {
    const dateStr = date.toISOString().split('T')[0]
    return events
      .filter((e) => {
        const eventDate = new Date(e.start).toISOString().split('T')[0]
        return eventDate === dateStr
      })
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
  }, [date, events])

  const formatTime = (d: Date) => {
    return new Date(d).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).toLowerCase()
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 flex-shrink-0">
        <button
          onClick={() => setViewMode('year')}
          className="text-sm text-white/30 hover:text-white/60 transition-colors"
        >
          ← Year
        </button>

        <div className="flex items-center gap-5">
          <button
            onClick={goToPreviousDay}
            className="px-3 py-1 text-white/25 hover:text-white/60 transition-colors"
          >
            ←
          </button>
          <div className="text-center">
            <div className="text-2xl font-medium text-white/90">
              {WEEKDAYS[date.getDay()]}, {MONTHS[date.getMonth()]} {date.getDate()}
            </div>
            <div className="text-xs text-white/30 mt-1">
              day {dayOfYear} of {totalDays}
            </div>
          </div>
          <button
            onClick={goToNextDay}
            className="px-3 py-1 text-white/25 hover:text-white/60 transition-colors"
          >
            →
          </button>
        </div>

        <div className="w-16" /> {/* Spacer for alignment */}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {dayEvents.length === 0 ? (
          <div className="text-white/20 text-sm">No events</div>
        ) : (
          <div className="w-full max-w-md space-y-2">
            {dayEvents.map((event) => (
              <div
                key={event.id}
                className="
                  flex items-center gap-4 px-4 py-3
                  rounded-lg bg-white/[0.02] hover:bg-white/[0.04]
                  transition-colors
                "
              >
                <span className="text-xs mono text-white/30 w-16">
                  {event.allDay ? 'all day' : formatTime(event.start)}
                </span>
                <div
                  className="
                    w-1.5 h-1.5 rounded-full bg-white/60
                    shadow-[0_0_8px_rgba(255,255,255,0.4)]
                  "
                />
                <span className="text-sm text-white/70 flex-1">{event.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
