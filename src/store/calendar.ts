import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CalendarEvent, TrackedDate, ViewMode } from '@/types'

interface CalendarStore {
  // State
  currentDate: Date
  viewMode: ViewMode
  selectedDate: Date | null
  events: CalendarEvent[]
  trackedDates: TrackedDate[]
  groqApiKey: string | null
  isLoading: boolean

  // Actions
  setCurrentDate: (date: Date) => void
  setViewMode: (mode: ViewMode) => void
  setSelectedDate: (date: Date | null) => void
  setEvents: (events: CalendarEvent[]) => void
  setTrackedDates: (dates: TrackedDate[]) => void
  addTrackedDate: (date: TrackedDate) => void
  removeTrackedDate: (id: string) => void
  setGroqApiKey: (key: string | null) => void
  setIsLoading: (loading: boolean) => void

  // Navigation
  goToToday: () => void
  goToPreviousYear: () => void
  goToNextYear: () => void
  goToPreviousDay: () => void
  goToNextDay: () => void
}

export const useCalendarStore = create<CalendarStore>()(
  persist(
    (set, get) => ({
      // Initial state
      currentDate: new Date(),
      viewMode: 'year',
      selectedDate: null,
      events: [],
      trackedDates: [],
      groqApiKey: null,
      isLoading: false,

      // Actions
      setCurrentDate: (date) => set({ currentDate: date }),
      setViewMode: (mode) => set({ viewMode: mode }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      setEvents: (events) => set({ events }),
      setTrackedDates: (dates) => set({ trackedDates: dates }),

      addTrackedDate: (date) =>
        set((state) => ({
          trackedDates: [...state.trackedDates, date],
        })),

      removeTrackedDate: (id) =>
        set((state) => ({
          trackedDates: state.trackedDates.filter((d) => d.id !== id),
        })),

      setGroqApiKey: (key) => set({ groqApiKey: key }),
      setIsLoading: (loading) => set({ isLoading: loading }),

      // Navigation
      goToToday: () => {
        const today = new Date()
        set({
          currentDate: today,
          selectedDate: today,
          viewMode: 'today',
        })
      },

      goToPreviousYear: () => {
        const current = get().currentDate
        set({
          currentDate: new Date(current.getFullYear() - 1, current.getMonth(), 1),
        })
      },

      goToNextYear: () => {
        const current = get().currentDate
        set({
          currentDate: new Date(current.getFullYear() + 1, current.getMonth(), 1),
        })
      },

      goToPreviousDay: () => {
        const selected = get().selectedDate || new Date()
        const prev = new Date(selected)
        prev.setDate(prev.getDate() - 1)
        set({ selectedDate: prev })
      },

      goToNextDay: () => {
        const selected = get().selectedDate || new Date()
        const next = new Date(selected)
        next.setDate(next.getDate() + 1)
        set({ selectedDate: next })
      },
    }),
    {
      name: 'deblur-calendar',
      partialize: (state) => ({
        groqApiKey: state.groqApiKey,
        trackedDates: state.trackedDates,
      }),
    }
  )
)
