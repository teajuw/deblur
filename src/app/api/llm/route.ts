import { NextRequest, NextResponse } from 'next/server'
import { parseNaturalInput } from '@/lib/llm'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, apiKey, model } = body

    if (!text || !apiKey) {
      return NextResponse.json(
        { error: 'Missing text or apiKey' },
        { status: 400 }
      )
    }

    const result = await parseNaturalInput(apiKey, text, model)

    if (!result) {
      return NextResponse.json({ result: null, message: 'No date information found' })
    }

    return NextResponse.json({ result })
  } catch (error) {
    console.error('LLM parse error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'LLM parsing failed' },
      { status: 500 }
    )
  }
}
