'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useCalendarStore } from '@/store/calendar'
import { Header } from '@/components/Header'
import { YearView } from '@/components/YearView'
import { TodayView } from '@/components/TodayView'
import { Sidebar } from '@/components/Sidebar'

export default function Home() {
  const { data: session } = useSession()
  const { viewMode, setEvents, setIsLoading } = useCalendarStore()

  // Fetch events when session is available
  useEffect(() => {
    if (!session?.accessToken) return

    const fetchEvents = async () => {
      setIsLoading(true)
      try {
        const now = new Date()
        const timeMin = new Date(now.getFullYear(), 0, 1).toISOString()
        const timeMax = new Date(now.getFullYear(), 11, 31).toISOString()

        const response = await fetch(
          `/api/calendar/events?timeMin=${timeMin}&timeMax=${timeMax}`
        )

        if (response.ok) {
          const data = await response.json()
          const events = data.events.map((e: { start: string; end: string }) => ({
            ...e,
            start: new Date(e.start),
            end: new Date(e.end),
          }))
          setEvents(events)
        }
      } catch (error) {
        console.error('Error fetching events:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchEvents()
  }, [session?.accessToken, setEvents, setIsLoading])

  return (
    <>
      {/* Ambient neon background */}
      <div className="rain-overlay" />

      <div className="relative z-10 h-screen flex flex-col p-5 gap-5">
        <Header />

        <main className="flex-1 flex gap-8 min-h-0">
          {viewMode === 'year' ? <YearView /> : <TodayView />}
          <Sidebar />
        </main>
      </div>
    </>
  )
}
