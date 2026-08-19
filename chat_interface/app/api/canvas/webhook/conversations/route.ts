import { NextRequest, NextResponse } from 'next/server'
import { canvasEventsStore, canvasStateStore } from '@/lib/canvas-state-store'
import { generateCanvas } from '@/lib/canvas-generator' // We will implement this next

export async function POST(request: NextRequest) {
  try {
    const info = await request.json()
    const conversationId = info.id

    const status = info.state?.execution_status
    
    // We only trigger generation when the agent finishes its turn
    const isTerminal = ['idle', 'finished', 'waiting_for_confirmation', 'error', 'stuck'].includes(status)
    
    if (isTerminal) {
      // Get the buffered events for this conversation
      const events = canvasEventsStore.get(conversationId) || []
      
      // Clear the events so the next turn starts fresh!
      canvasEventsStore.set(conversationId, [])
      
      // Determine the pose (what the user asked)
      // Usually, the first message in a turn or the last USER_INPUT event.
      // Or we can just pass the recent messages.
      // For now, let's extract all messages to pass as context.
      const messages = info.state?.messages || []
      const pose = messages.length > 0 ? messages[messages.length - 1].content : "No pose available"

      // Trigger the Canvas pipeline asynchronously so we don't block the webhook
      runCanvasPipeline(conversationId, pose, events)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Webhook conversation error:", error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

const generationLocks = new Set<string>()

async function runCanvasPipeline(conversationId: string, pose: string, events: any[]) {
  if (generationLocks.has(conversationId)) {
    console.log(`[Canvas Pipeline] Already generating for ${conversationId}, skipping.`)
    return
  }
  
  try {
    generationLocks.add(conversationId)
    console.log(`[Canvas Pipeline] Triggered for conversation ${conversationId}`)
    const blocks = await generateCanvas(pose, events)
    if (blocks && blocks.length > 0) {
      console.log(`[Canvas Pipeline] Generated ${blocks.length} blocks for ${conversationId}`)
      canvasStateStore.set(conversationId, blocks)
    }
  } catch (error) {
    console.error(`[Canvas Pipeline] Failed for ${conversationId}:`, error)
  } finally {
    generationLocks.delete(conversationId)
  }
}
