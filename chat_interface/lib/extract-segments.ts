export interface RawSegment {
  kind: "prose" | "fence"
  content: string
}

/**
 * The single source of truth for finding ui-block boundaries.
 * Extracts prose and raw fence content without interpreting the JSON.
 * It strictly supports finding unclosed fences (e.g. streaming mid-flight).
 */
export function extractSegments(markdown: string): RawSegment[] {
  // Matches ```ui-block ... ``` OR an unclosed ```ui-block ... to end of string
  const fenceRe = /```ui-block\n([\s\S]*?)(?:```|$)/g
  const segments: RawSegment[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = fenceRe.exec(markdown)) !== null) {
    const before = markdown.slice(lastIndex, match.index).trim()
    if (before) segments.push({ kind: "prose", content: before })
    
    // The raw text inside the ui-block fence
    const raw = match[1].trim()
    segments.push({ kind: "fence", content: raw })
    
    // If the regex matched the end of the string instead of a closing fence,
    // match[0] won't include a trailing ```, so we must not double-process
    // the end of the string. `lastIndex` behaves correctly.
    lastIndex = fenceRe.lastIndex
  }
  
  const rest = markdown.slice(lastIndex).trim()
  if (rest) segments.push({ kind: "prose", content: rest })
    
  return segments
}
