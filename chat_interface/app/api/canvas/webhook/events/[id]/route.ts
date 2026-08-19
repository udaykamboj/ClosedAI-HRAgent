import { NextRequest, NextResponse } from 'next/server'
import { canvasEventsStore } from '@/lib/canvas-state-store'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: conversationId } = await params
    const events = await request.json()
    
    if (!Array.isArray(events) || events.length === 0) {
      return NextResponse.json({ success: true })
    }

    if (conversationId) {
      const existing = canvasEventsStore.get(conversationId) || []
      canvasEventsStore.set(conversationId, [...existing, ...events])
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Webhook events error:", error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
