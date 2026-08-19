# Phase A: Server-Side Canvas Generation

I have completed the Phase A implementation of the revised server-side orchestration model! The Canvas Generation pipeline is now fully detached from the frontend and securely operates entirely via Webhook triggers within Next.js.

## What Was Implemented

### 1. Server-Side Webhook Trigger
Instead of relying on the frontend to monitor `status="received"`, Next.js now registers a webhook when it starts a conversation. 
- The Python backend automatically posts execution events and conversation updates to `http://127.0.0.1:3000/api/canvas/webhook/...`.
- I created the new API endpoints `/api/canvas/webhook/events/[id]/route.ts` and `/api/canvas/webhook/conversations/[id]/route.ts`.
- When the backend posts a terminal status (e.g., `idle` or `finished`), Next.js triggers the generation pipeline asynchronously on the backend.

### 2. Context-Aware Pipeline (Pose + Execution)
The `canvas-generator.ts` has been updated to evaluate and generate based on both **what happened** (events) and **what the task represents** (pose).
- **Pre-filter**: Uses strict deterministic heuristics (e.g. `multiple systems touched`, `known workflow op`, `batch op`) instead of just counting tool calls.
- **Evaluator & Generator**: Prompts have been updated to accept both `pose` and `events` as inputs, with strict instructions to generate outcome summaries, never execution transcripts.
- The Generator dynamically loads `block-catalog.md` from disk to format its JSON.

### 3. Decoupled Rendering View
- `UiBlockCanvas` now receives the `conversationId`. 
- It no longer parses the agent's markdown stream for fences. Instead, it periodically polls our new, stateless `Canvas State` endpoint (`/api/canvas/state`) to retrieve the generated structured JSON blocks directly.

## The State of Phase A

Right now, the agent **still emits `ui-block` JSON in its text** (because we deliberately avoided touching the agent prompt or skills in this phase). 

However, the side-panel Canvas is completely blind to those markdown blocks. If you see a Canvas block render, it is strictly because our new, isolated Next.js pipeline successfully evaluated the events and generated it!

> [!TIP]
> **To Verify:**
> 1. Ask a workflow question (e.g., *"What is Sarah's PTO balance and Priya's org chart?"*)
> 2. Watch the agent answer in the chat bubble.
> 3. Observe the side Canvas. When the turn concludes, the Next.js webhook will catch it, evaluate, and the visual block should seamlessly pop into the Side Canvas a moment later.

Once you confirm the architecture works as intended and you're happy with the generated Canvas quality, we can move to **Phase B** and permanently delete the old `UI_BLOCK_SKILL` path!
