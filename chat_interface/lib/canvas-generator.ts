import fs from 'fs'
import path from 'path'
import { invokeLLM } from './llm-client'

export interface EvaluationDecision {
  workflow_detected: boolean
  canvas_worthy: boolean
  workflow_type: string | null
  reason: string
}

export function preFilterTurn(activitySteps: any[]): boolean {
  if (!activitySteps || activitySteps.length === 0) return false
  
  const systems = new Set(activitySteps.map(s => s.toolName?.split('_')[0]).filter(Boolean))
  
  // 1. Multiple systems touched
  if (systems.size > 1) return true
  
  // 2. Known workflow-capable operation
  const WORKFLOW_OPS = ['compile_onboarding_packet', 'process_payroll', 'resolve_ticket']
  if (activitySteps.some(s => WORKFLOW_OPS.includes(s.toolName))) return true
  
  // 3. Batch operation (e.g. multiple tool calls of the same type or large inputs)
  if (activitySteps.length >= 3) return true
  
  return false
}

const EVALUATOR_PROMPT = `You are the Canvas Evaluator for an HR automation agent.
Your job is to determine whether the completed interaction contains a meaningful workflow or result that benefits from a side-panel visualization.

INPUTS:
1. POSE: What is this task/result supposed to represent? (e.g. the user's intent or the agent's stated goal)
2. EXECUTION EVENTS: What actually happened?

RULES:
- Prefer NO CANVAS for simple lookups, single tool calls, isolated modifications, or one-off communications.
- Prefer NO CANVAS for multiple unrelated lookups (e.g. looking up 3 different people's balances or charts). These belong in chat, not on a canvas.
- Prefer CANVAS when the agent has completed a meaningful HR workflow (e.g. employee onboarding), complex case resolution, or a multi-step operation that produces a cohesive singular result.
- Tool execution alone is never sufficient reason. An operation MUST be a cohesive workflow to be Canvas-worthy.

Output JSON only in this exact format:
{
  "workflow_detected": boolean,
  "canvas_worthy": boolean,
  "workflow_type": string | null,
  "reason": string
}`

const GENERATOR_PROMPT = `You are the Canvas Generator.
The Evaluator has determined this turn is canvas-worthy. Your job is to represent the outcome visually using the provided UI blocks.

INPUTS:
1. POSE: What is this task supposed to represent?
2. EXECUTION EVENTS: What actually happened?
3. BLOCK CATALOG: The UI components available to you.

RULES:
- Turn raw execution into an outcome summary.
- Output a JSON array of UI blocks. Do NOT use markdown fences. Output raw JSON only.

Example good output:
[
  {
    "type": "summary-card",
    "version": 1,
    "props": { ... }
  }
]`

export async function generateCanvas(pose: string, events: any[]): Promise<any[]> {
  if (!preFilterTurn(events)) {
    console.log("[Canvas Pipeline] Pre-filter rejected the turn.")
    return []
  }

  const evalPayload = JSON.stringify({ pose, events }, null, 2)
  
  try {
    const evalResult = await invokeLLM(EVALUATOR_PROMPT, evalPayload, true)
    const decision = JSON.parse(evalResult) as EvaluationDecision
    
    if (!decision.canvas_worthy) {
      console.log(`[Canvas Pipeline] Evaluator rejected: ${decision.reason}`)
      return []
    }
    
    console.log(`[Canvas Pipeline] Evaluator approved: ${decision.reason}`)
    
    // Read Block Catalog
    const catalogPath = path.join(process.cwd(), '..', 'agent-ui-blocks-extracted', 'agent-ui-blocks', 'references', 'block-catalog.md')
    let catalog = ""
    try {
      catalog = fs.readFileSync(catalogPath, 'utf8')
    } catch (e) {
      console.warn("Could not read block-catalog.md. Assuming default catalog.")
    }
    
    const genPayload = JSON.stringify({ pose, events, catalog }, null, 2)
    const genResult = await invokeLLM(GENERATOR_PROMPT, genPayload, true)
    const blocks = JSON.parse(genResult)
    return Array.isArray(blocks) ? blocks : [blocks]
  } catch (error) {
    console.error("[Canvas Pipeline] Error during generation:", error)
    return []
  }
}
