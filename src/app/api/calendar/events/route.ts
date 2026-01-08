import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { fetchCalendarEvents, createCalendarEvent, quickAddEvent } from '@/lib/google-calendar'

export async function GET(request: NextRequest) {
  const session = await auth()

  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const searchParams = request.nextUrl.searchParams
  const timeMin = searchParams.get('timeMin')
  const timeMax = searchParams.get('timeMax')

  try {
    const events = await fetchCalendarEvents(
      session.accessToken,
      timeMin ? new Date(timeMin) : undefined,
      timeMax ? new Date(timeMax) : undefined
    )

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Error fetching events:', error)
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await auth()

  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()

    // Quick add mode
    if (body.quickAdd && body.text) {
      const event = await quickAddEvent(session.accessToken, body.text)
      return NextResponse.json({ event })
    }

    // Standard create
    const event = await createCalendarEvent(session.accessToken, {
      title: body.title,
      description: body.description,
      location: body.location,
      start: new Date(body.start),
      end: new Date(body.end),
      allDay: body.allDay,
      colorId: body.colorId,
      recurrence: body.recurrence,
      attendees: body.attendees,
      addMeet: body.addMeet,
      reminders: body.reminders,
      visibility: body.visibility,
    })

    return NextResponse.json({ event })
  } catch (error) {
    console.error('Error creating event:', error)
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 })
  }
}
