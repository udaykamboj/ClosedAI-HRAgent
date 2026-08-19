import { extractSegments } from "./extract-segments"

/**
 * Chat consumer: Strips all ui-block fences out entirely,
 * returning only the concatenated prose. Structurally isolated from blocks.
 */
export function stripUiBlocks(markdown: string): string {
  if (!markdown) return ""
  console.log(`[${new Date().toISOString()}] stripUiBlocks received input (length: ${markdown.length})`, { text: markdown.slice(0, 50) + "..." })
  return extractSegments(markdown)
    .filter((seg) => seg.kind === "prose")
    .map((seg) => seg.content)
    .join("\n\n")
}
