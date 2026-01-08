// LLM Integration - Groq with Llama

import type { ExtractedEventData, TrackedDate } from '@/types'

const EXTRACTION_PROMPT = `You are a calendar assistant that extracts event or tracked date details from natural language.

Current date: {{currentDate}}

Text to analyze:
"""
{{text}}
"""

Determine if this is:
1. A regular EVENT (meeting, appointment, etc.) - return type: "event"
2. A DEADLINE (due date, must complete by) - return type: "deadline"
3. A COUNTDOWN (birthday, anniversary coming up) - return type: "countdown"
4. A MILESTONE (achievement, anniversary to track) - return type: "milestone"
5. A TIME FRAME (trip, conference, date range) - return type: "frame"

Return JSON:
{
  "type": "event" | "deadline" | "countdown" | "milestone" | "frame",
  "title": string,
  "description": string (optional),
  "location": string (optional),
  "startDate": string (ISO 8601),
  "endDate": string (ISO 8601, required for frames, optional otherwise),
  "allDay": boolean,
  "attendees": string[] (optional, for events),
  "confidence": number (0-1)
}

Keywords that suggest tracked dates (not regular events):
- "deadline", "due", "must finish by" → deadline
- "birthday", "anniversary coming up", "countdown to" → countdown
- "started", "since", "it's been X days" → milestone (countup)
- "trip", "conference", "vacation" with date range → frame

Return {"confidence": 0} only if no date-related info found.
Respond with ONLY the JSON object.`

async function callGroq(
  apiKey: string,
  prompt: string,
  model: string = 'llama-3.3-70b-versatile'
): Promise<string> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 1024,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Groq API error (${response.status}): ${errorText}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('No content in Groq response')
  }

  return content
}

export interface ParsedInput {
  type: 'event' | 'deadline' | 'countdown' | 'milestone' | 'frame'
  title: string
  description?: string
  location?: string
  startDate: string
  endDate?: string
  allDay?: boolean
  attendees?: string[]
  confidence: number
}

export async function parseNaturalInput(
  apiKey: string,
  text: string,
  model?: string
): Promise<ParsedInput | null> {
  const currentDate = new Date().toISOString().split('T')[0]
  const prompt = EXTRACTION_PROMPT
    .replace('{{currentDate}}', currentDate)
    .replace('{{text}}', text)

  try {
    const response = await callGroq(apiKey, prompt, model || 'llama-3.3-70b-versatile')

    let jsonStr = response.trim()
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim()
    }

    const data = JSON.parse(jsonStr) as ParsedInput

    if (data.confidence === 0) {
      return null
    }

    return data
  } catch (error) {
    console.error('[LLM] Error parsing input:', error)
    throw error
  }
}

// Legacy export for compatibility
export async function extractEventFromText(
  _provider: string,
  apiKey: string,
  text: string,
  model?: string
): Promise<ExtractedEventData | null> {
  const result = await parseNaturalInput(apiKey, text, model)

  if (!result || result.type !== 'event') {
    return null
  }

  return {
    title: result.title,
    description: result.description,
    location: result.location,
    startDate: result.startDate,
    endDate: result.endDate,
    allDay: result.allDay,
    attendees: result.attendees,
    confidence: result.confidence,
  }
}
