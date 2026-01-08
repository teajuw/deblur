'use client'

import { useMemo } from 'react'
import { useCalendarStore } from '@/store/calendar'

export function Sidebar() {
  const { trackedDates, viewMode, selectedDate } = useCalendarStore()

  const today = new Date()

  // Calculate days until tracked dates
  const trackedWithDays = useMemo(() => {
    return trackedDates
      .map((td) => {
        const targetDate = new Date(td.date)
        const diffTime = targetDate.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        return {
          ...td,
          daysUntil: diffDays,
          displayCount:
            td.type === 'countup'
              ? `${Math.abs(diffDays)}d`
              : td.type === 'frame' && td.endDate
              ? `${new Date(td.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}-${new Date(td.endDate).toLocaleDateString('en-US', { day: 'numeric' })}`
              : `${diffDays}d`,
        }
      })
      .sort((a, b) => {
        // Deadlines first, then by proximity
        if (a.type === 'deadline' && b.type !== 'deadline') return -1
        if (b.type === 'deadline' && a.type !== 'deadline') return 1
        return Math.abs(a.daysUntil) - Math.abs(b.daysUntil)
      })
  }, [trackedDates, today])

  // Dynamic calculations
  const daysUntilEndOfMonth = useMemo(() => {
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    return Math.ceil((lastDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  }, [today])

  const daysUntilEndOfYear = useMemo(() => {
    const lastDay = new Date(today.getFullYear(), 11, 31)
    return Math.ceil((lastDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  }, [today])

  const getTypeClass = (type: string): string => {
    switch (type) {
      case 'deadline':
        return 'deadline'
      case 'countdown':
        return 'countdown'
      case 'milestone':
        return 'milestone'
      case 'frame':
        return 'frame'
      case 'countup':
        return 'countup'
      default:
        return ''
    }
  }

  return (
    <aside className="w-[300px] flex flex-col gap-4 flex-shrink-0">
      {/* Add button */}
      <button
        className="
          flex items-center gap-3 px-4 py-3
          rounded-xl border border-[var(--border)]
          bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)]
          transition-colors cursor-pointer
        "
      >
        <span className="text-[var(--text-muted)] text-lg">+</span>
        <span className="text-[var(--text-muted)] text-sm flex-1 text-left">Add...</span>
        <span className="text-[10px] text-white/15 mono px-1.5 py-0.5 bg-white/5 rounded">⌘K</span>
      </button>

      {/* Tracking card */}
      <div className="flex-1 flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
            Tracking
          </span>
        </div>

        <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto">
          {trackedWithDays.length === 0 ? (
            <div className="text-center text-[var(--text-muted)] text-sm py-8">
              No tracked dates yet
            </div>
          ) : (
            trackedWithDays.map((td) => (
              <div
                key={td.id}
                className="
                  flex items-center justify-between
                  px-3 py-2.5 rounded-lg
                  bg-white/[0.02] hover:bg-white/[0.04]
                  transition-colors cursor-pointer
                "
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`
                      w-2 h-2 rounded-full
                      ${td.type === 'deadline' ? 'bg-[var(--neon-red)] shadow-[0_0_8px_var(--neon-red)]' : ''}
                      ${td.type === 'countdown' ? 'bg-[var(--neon-pink)] shadow-[0_0_8px_var(--neon-pink)]' : ''}
                      ${td.type === 'milestone' ? 'bg-[var(--neon-purple)] shadow-[0_0_8px_var(--neon-purple)]' : ''}
                      ${td.type === 'frame' ? 'bg-[var(--neon-teal)] shadow-[0_0_8px_var(--neon-teal)]' : ''}
                      ${td.type === 'countup' ? 'bg-white/30 shadow-[0_0_8px_rgba(255,255,255,0.3)]' : ''}
                    `}
                  />
                  <span className="text-sm text-white/70">{td.title}</span>
                </div>
                <span
                  className={`
                    text-xs mono
                    ${td.type === 'deadline' ? 'text-[var(--neon-red)]' : ''}
                    ${td.type === 'countdown' ? 'text-[var(--neon-pink)]' : ''}
                    ${td.type === 'milestone' ? 'text-[var(--neon-purple)]' : ''}
                    ${td.type === 'frame' ? 'text-[var(--neon-teal)]' : ''}
                    ${td.type === 'countup' ? 'text-white/30' : ''}
                  `}
                >
                  {td.displayCount}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Auto section */}
        <div className="mt-4 pt-4 border-t border-white/[0.04]">
          <div className="text-[9px] uppercase tracking-wider text-white/15 mb-2">Auto</div>
          <div className="flex flex-col gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-white/40">End of month</span>
              <span className="text-white/60 mono">{daysUntilEndOfMonth}d</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40">End of year</span>
              <span className="text-white/60 mono">{daysUntilEndOfYear}d</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
