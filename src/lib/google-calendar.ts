import { google, calendar_v3 } from 'googleapis'
import type { CalendarEvent, EventAttendee, Task, TaskList } from '@/types'

export function getGoogleCalendarClient(accessToken: string) {
  const auth = new google.auth.OAuth2()
  auth.setCredentials({ access_token: accessToken })
  return google.calendar({ version: 'v3', auth })
}

export function getGoogleTasksClient(accessToken: string) {
  const auth = new google.auth.OAuth2()
  auth.setCredentials({ access_token: accessToken })
  return google.tasks({ version: 'v1', auth })
}

function transformEvent(event: calendar_v3.Schema$Event): CalendarEvent {
  return {
    id: event.id || '',
    title: event.summary || 'Untitled',
    description: event.description || undefined,
    start: new Date(event.start?.dateTime || event.start?.date || ''),
    end: new Date(event.end?.dateTime || event.end?.date || ''),
    allDay: !event.start?.dateTime,
    color: event.colorId || undefined,
    colorId: event.colorId || undefined,
    calendarId: 'primary',
    location: event.location || undefined,
    recurrence: event.recurrence || undefined,
    attendees: event.attendees?.map((a) => ({
      email: a.email || '',
      displayName: a.displayName || undefined,
      responseStatus: a.responseStatus as EventAttendee['responseStatus'],
      organizer: a.organizer || undefined,
      self: a.self || undefined,
    })),
    conferenceData: event.conferenceData
      ? {
          conferenceId: event.conferenceData.conferenceId || undefined,
          conferenceSolution: event.conferenceData.conferenceSolution
            ? {
                name: event.conferenceData.conferenceSolution.name || '',
                iconUri: event.conferenceData.conferenceSolution.iconUri || undefined,
              }
            : undefined,
          entryPoints: event.conferenceData.entryPoints?.map((ep) => ({
            entryPointType: ep.entryPointType as 'video' | 'phone' | 'sip' | 'more',
            uri: ep.uri || '',
            label: ep.label || undefined,
          })),
        }
      : undefined,
    reminders: event.reminders
      ? {
          useDefault: event.reminders.useDefault || false,
          overrides: event.reminders.overrides?.map((o) => ({
            method: o.method as 'email' | 'popup',
            minutes: o.minutes || 0,
          })),
        }
      : undefined,
    status: event.status as CalendarEvent['status'],
    visibility: event.visibility as CalendarEvent['visibility'],
    busy: event.transparency !== 'transparent',
  }
}

export async function fetchCalendarEvents(
  accessToken: string,
  timeMin?: Date,
  timeMax?: Date
): Promise<CalendarEvent[]> {
  const calendar = getGoogleCalendarClient(accessToken)

  const now = new Date()
  const defaultTimeMin = new Date(now.getFullYear(), 0, 1)
  const defaultTimeMax = new Date(now.getFullYear(), 11, 31)

  try {
    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: (timeMin || defaultTimeMin).toISOString(),
      timeMax: (timeMax || defaultTimeMax).toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 2500,
    })

    return (response.data.items || []).map(transformEvent)
  } catch (error) {
    console.error('Error fetching calendar events:', error)
    throw error
  }
}

export interface CreateEventParams {
  title: string
  description?: string
  location?: string
  start: Date
  end: Date
  allDay?: boolean
  colorId?: string
  recurrence?: string | null
  attendees?: string[]
  addMeet?: boolean
  reminders?: {
    useDefault: boolean
    overrides?: { method: 'email' | 'popup'; minutes: number }[]
  }
  visibility?: 'default' | 'public' | 'private'
}

export async function createCalendarEvent(
  accessToken: string,
  event: CreateEventParams
): Promise<CalendarEvent> {
  const calendar = getGoogleCalendarClient(accessToken)

  const requestBody: calendar_v3.Schema$Event = {
    summary: event.title,
    description: event.description,
    location: event.location,
    start: event.allDay
      ? { date: event.start.toISOString().split('T')[0] }
      : { dateTime: event.start.toISOString() },
    end: event.allDay
      ? { date: event.end.toISOString().split('T')[0] }
      : { dateTime: event.end.toISOString() },
    colorId: event.colorId || undefined,
    recurrence: event.recurrence ? [event.recurrence] : undefined,
    attendees: event.attendees?.map((email) => ({ email })),
    reminders: event.reminders,
    visibility: event.visibility,
  }

  if (event.addMeet) {
    requestBody.conferenceData = {
      createRequest: {
        requestId: crypto.randomUUID(),
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    }
  }

  try {
    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody,
      conferenceDataVersion: event.addMeet ? 1 : 0,
      sendUpdates: event.attendees?.length ? 'all' : 'none',
    })

    return transformEvent(response.data)
  } catch (error) {
    console.error('Error creating calendar event:', error)
    throw error
  }
}

export async function deleteCalendarEvent(
  accessToken: string,
  eventId: string,
  sendUpdates: boolean = false
): Promise<void> {
  const calendar = getGoogleCalendarClient(accessToken)

  try {
    await calendar.events.delete({
      calendarId: 'primary',
      eventId,
      sendUpdates: sendUpdates ? 'all' : 'none',
    })
  } catch (error) {
    console.error('Error deleting calendar event:', error)
    throw error
  }
}

export async function quickAddEvent(
  accessToken: string,
  text: string
): Promise<CalendarEvent> {
  const calendar = getGoogleCalendarClient(accessToken)

  try {
    const response = await calendar.events.quickAdd({
      calendarId: 'primary',
      text,
    })

    return transformEvent(response.data)
  } catch (error) {
    console.error('Error quick adding event:', error)
    throw error
  }
}

// Tasks API
export async function fetchTaskLists(accessToken: string): Promise<TaskList[]> {
  const tasks = getGoogleTasksClient(accessToken)

  try {
    const response = await tasks.tasklists.list()
    return (response.data.items || []).map((list) => ({
      id: list.id || '',
      title: list.title || 'Untitled',
    }))
  } catch (error) {
    console.error('Error fetching task lists:', error)
    throw error
  }
}

export async function fetchTasks(
  accessToken: string,
  taskListId: string = '@default',
  showCompleted: boolean = false
): Promise<Task[]> {
  const tasks = getGoogleTasksClient(accessToken)

  try {
    const response = await tasks.tasks.list({
      tasklist: taskListId,
      showCompleted,
      showHidden: false,
    })

    return (response.data.items || []).map((task) => ({
      id: task.id || '',
      title: task.title || 'Untitled',
      notes: task.notes || undefined,
      due: task.due ? new Date(task.due) : undefined,
      status: task.status as Task['status'],
      completed: task.completed ? new Date(task.completed) : undefined,
      taskListId,
    }))
  } catch (error) {
    console.error('Error fetching tasks:', error)
    throw error
  }
}

export async function createTask(
  accessToken: string,
  task: { title: string; notes?: string; due?: Date },
  taskListId: string = '@default'
): Promise<Task> {
  const tasks = getGoogleTasksClient(accessToken)

  try {
    const response = await tasks.tasks.insert({
      tasklist: taskListId,
      requestBody: {
        title: task.title,
        notes: task.notes,
        due: task.due?.toISOString(),
      },
    })

    return {
      id: response.data.id || '',
      title: response.data.title || '',
      notes: response.data.notes || undefined,
      due: response.data.due ? new Date(response.data.due) : undefined,
      status: response.data.status as Task['status'],
      taskListId,
    }
  } catch (error) {
    console.error('Error creating task:', error)
    throw error
  }
}
