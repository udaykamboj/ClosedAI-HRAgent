import { NextRequest, NextResponse } from 'next/server'
import { canvasStateStore } from '@/lib/canvas-state-store'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const conversationId = searchParams.get('conversationId')
  
  if (!conversationId) {
    return NextResponse.json({ error: 'Missing conversationId' }, { status: 400 })
  }

  const state = canvasStateStore.get(conversationId)
  
  if (!state) {
    return NextResponse.json({ blocks: [] })
  }

  return NextResponse.json({ blocks: state })
}
