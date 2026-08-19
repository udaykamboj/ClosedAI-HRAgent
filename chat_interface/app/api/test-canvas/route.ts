import { NextRequest, NextResponse } from 'next/server'
import { generateCanvas, preFilterTurn } from '@/lib/canvas-generator'

export async function POST(request: NextRequest) {
  try {
    const { pose, events } = await request.json()
    const isCandidate = preFilterTurn(events)
    if (!isCandidate) {
      return NextResponse.json({ preFilter: 'skipped', blocks: [] })
    }
    const blocks = await generateCanvas(pose, events)
    return NextResponse.json({ preFilter: 'passed', blocks })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
