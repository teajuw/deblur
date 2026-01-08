'use client'

import { useMemo } from 'react'
import { useCalendarStore } from '@/store/calendar'
import type { CalendarEvent, TrackedDate } from '@/types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

function getWeekday(year: number, month: number, day: number): string {
  return WEEKDAYS[new Date(year, month, day).getDay()]
}

interface DayCell {
  day: number
  isEmpty: boolean
  isPast: boolean
  isToday: boolean
  events: CalendarEvent[]
  trackedDate?: TrackedDate
  weekday: string
}

export function YearView() {
  const {
    currentDate,
    events,
    trackedDates,
    setViewMode,
    setSelectedDate,
  } = useCalendarStore()

  const year = currentDate.getFullYear()
  const today = new Date()
  const isCurrentYear = today.getFullYear() === year
  const todayMonth = today.getMonth()
  const todayDay = today.getDate()

  // Calculate day of year for progress
  const dayOfYear = useMemo(() => {
    const start = new Date(year, 0, 0)
    const diff = today.getTime() - start.getTime()
    return Math.floor(diff / (1000 * 60 * 60 * 24))
  }, [year, today])

  const totalDays = year % 4 === 0 ? 366 : 365

  // Build grid data
  const gridData = useMemo(() => {
    const data: DayCell[][] = []

    for (let month = 0; month < 12; month++) {
      const daysInMonth = getDaysInMonth(year, month)
      const monthData: DayCell[] = []

      for (let day = 1; day <= 31; day++) {
        if (day > daysInMonth) {
          monthData.push({ day, isEmpty: true, isPast: false, isToday: false, events: [], weekday: '' })
        } else {
          const date = new Date(year, month, day)
          const dateStr = date.toISOString().split('T')[0]

          // Check if past
          const isPast = isCurrentYear && (month < todayMonth || (month === todayMonth && day < todayDay))
          const isToday = isCurrentYear && month === todayMonth && day === todayDay

          // Find events for this day
          const dayEvents = events.filter((e) => {
            const eventDate = new Date(e.start).toISOString().split('T')[0]
            return eventDate === dateStr
          })

          // Find tracked date for this day
          const tracked = trackedDates.find((t) => {
            const trackedDateStr = new Date(t.date).toISOString().split('T')[0]
            if (trackedDateStr === dateStr) return true
            // Also check endDate for frames
            if (t.endDate) {
              const endDateStr = new Date(t.endDate).toISOString().split('T')[0]
              if (endDateStr === dateStr) return true
            }
            return false
          })

          monthData.push({
            day,
            isEmpty: false,
            isPast,
            isToday,
            events: dayEvents,
            trackedDate: tracked,
            weekday: getWeekday(year, month, day),
          })
        }
      }

      data.push(monthData)
    }

    return data
  }, [year, events, trackedDates, isCurrentYear, todayMonth, todayDay])

  const handleDayClick = (month: number, day: number, isEmpty: boolean) => {
    if (isEmpty) return
    const date = new Date(year, month, day)
    setSelectedDate(date)
    setViewMode('today')
  }

  const getGlowClass = (cell: DayCell): string => {
    if (cell.isToday) return 'glow-today'
    if (cell.trackedDate) {
      const type = cell.trackedDate.type
      if (type === 'deadline') return 'glow-deadline'
      if (type === 'countdown') return 'glow-countdown'
      if (type === 'milestone') return 'glow-milestone'
      if (type === 'frame') {
        // Check if this is start or end
        const dateStr = new Date(year, gridData.indexOf(gridData.find(m => m.includes(cell))!), cell.day).toISOString().split('T')[0]
        const trackedDateStr = new Date(cell.trackedDate.date).toISOString().split('T')[0]
        return dateStr === trackedDateStr ? 'glow-frame-start' : 'glow-frame-end'
      }
    }
    return ''
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => useCalendarStore.getState().goToPreviousYear()}
            className="px-3 py-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
          >
            ←
          </button>
          <h1 className="text-2xl font-medium text-[var(--text-primary)]">{year}</h1>
          <button
            onClick={() => useCalendarStore.getState().goToNextYear()}
            className="px-3 py-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
          >
            →
          </button>
        </div>
        <span className="text-xs mono text-[var(--text-muted)]">
          day {dayOfYear} of {totalDays}
        </span>
      </div>

      {/* Grid */}
      <div className="flex-1 flex flex-col gap-1 min-h-0">
        {gridData.map((monthData, monthIndex) => (
          <div key={monthIndex} className="flex items-center gap-2 flex-1 min-h-0">
            {/* Month label */}
            <div className="w-9 text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wide flex-shrink-0">
              {MONTHS[monthIndex]}
            </div>

            {/* Days */}
            <div className="flex-1 flex gap-[2px]">
              {monthData.map((cell, dayIndex) => {
                const glowClass = getGlowClass(cell)
                const hasEvents = cell.events.length > 0 && !glowClass

                return (
                  <div
                    key={dayIndex}
                    onClick={() => handleDayClick(monthIndex, cell.day, cell.isEmpty)}
                    className={`
                      flex-1 rounded-[3px] relative flex items-center justify-center
                      transition-all duration-200 cursor-pointer group
                      ${cell.isEmpty ? 'bg-transparent cursor-default' : 'bg-[var(--bg-elevated)]'}
                      ${cell.isPast && !cell.isToday && !glowClass ? 'frosted' : ''}
                      ${glowClass}
                      ${!cell.isEmpty && !glowClass ? 'hover:bg-[var(--bg-hover)] hover:scale-110 hover:z-10' : ''}
                      ${hasEvents ? 'has-event' : ''}
                      ${cell.events.length > 1 ? 'busy' : ''}
                    `}
                  >
                    {/* Tooltip */}
                    {!cell.isEmpty && (
                      <div className="
                        absolute bottom-full left-1/2 -translate-x-1/2 mb-2
                        px-3 py-1.5 rounded-md
                        bg-black/90 border border-white/10
                        text-xs whitespace-nowrap
                        opacity-0 group-hover:opacity-100 pointer-events-none
                        transition-opacity duration-150 z-50
                      ">
                        <span className="font-medium text-white/90">{cell.day}</span>
                        <span className="text-white/40 ml-2">{cell.weekday}</span>
                        {cell.trackedDate && (
                          <span className="block text-white/60 mt-0.5">{cell.trackedDate.title}</span>
                        )}
                        {cell.events.length > 0 && (
                          <span className="block text-white/40 mt-0.5">
                            {cell.events.length} event{cell.events.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
