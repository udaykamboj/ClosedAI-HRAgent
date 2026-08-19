import { extractSegments } from "./extract-segments"

export interface ProseSegment {
  kind: "prose"
  content: string
}

export interface BlockSegment {
  kind: "block"
  data?: { type: string; version: number; props: Record<string, any> }
  error?: string
  raw?: string
}

export type Segment = ProseSegment | BlockSegment

/**
 * Canvas consumer: Interprets the raw segments into valid BlockSegments,
 * catching malformed JSON or missing fields.
 */
export function parseCanvasBlocks(markdown: string): Segment[] {
  if (!markdown) return []
  
  console.log(`[${new Date().toISOString()}] parseCanvasBlocks received input (length: ${markdown.length})`, { text: markdown.slice(0, 50) + "..." })
  
  return extractSegments(markdown)
    .filter(seg => seg.kind === "fence") // Strip prose, canvas is blocks-only
    .map((seg) => {
    // It's a fence. Try to parse it.
    try {
      const data = JSON.parse(seg.content)
      if (!data.type || !data.version || !data.props) {
        return { kind: "block", error: "missing type/version/props", raw: seg.content } as BlockSegment
      }
      return { kind: "block", data } as BlockSegment
    } catch {
      return { kind: "block", error: "invalid JSON in fence", raw: seg.content } as BlockSegment
    }
  })
}

/** Returns true if markdown contains at least one valid or unclosed ui-block fence */
export function hasUiBlocks(markdown: string): boolean {
  if (!markdown) return false
  return /```ui-block\n[\s\S]*?(?:```|$)/.test(markdown)
}
