"use client"

import { create } from 'zustand'

// Which module renderer the Side Canvas uses for an artifact. Driven by the
// hr-mcp tool's "_canvas.module" hint, with a tool-name fallback.
export type CanvasModule =
  | 'employee_profile'
  | 'pto'
  | 'org_chart'
  | 'benefits'
  | 'policy'
  | 'document_result'
  | 'action_approval'
  | 'json'
  | 'markdown'

export type ApprovalStatus = 'pending' | 'approved' | 'rejected'

// Human-in-the-loop action awaiting the HR user's decision. Attached to an
// 'action_approval' artifact.
export interface CanvasAction {
  toolName: string
  params: Record<string, any>
  status: ApprovalStatus
  resolvedAt?: number
  result?: string
  conversationId?: string
}

// A single result surfaced to the right-hand Side Canvas for review. Built from
// a tool ObservationEvent; `data` is the parsed tool payload. For approval
// cards, `action` carries the pending decision.
export interface CanvasArtifact {
  id: string
  module: CanvasModule
  toolName: string
  title: string
  data: any
  createdAt: number
  action?: CanvasAction
}

interface CanvasState {
  open: boolean
  artifacts: CanvasArtifact[]
  activeId: string | null
  // Tracks the id of the current turn's markdown artifact so streaming
  // updates replace it in-place rather than creating a new entry per token.
  markdownArtifactId: string | null

  openArtifact: (a: {
    module: CanvasModule
    toolName: string
    title: string
    data: any
  }) => void
  openApproval: (a: {
    toolName: string
    title: string
    params: Record<string, any>
    conversationId?: string
  }) => void
  resolveApproval: (id: string, decision: Exclude<ApprovalStatus, 'pending'>) => void
  /**
   * Open or update the current-turn markdown canvas artifact.
   * If called multiple times in the same turn (e.g. streaming + finalize)
   * it replaces the existing markdown artifact rather than creating a new one.
   * @param markdown - The full markdown string from the agent reply
   * @param title - Display title for the canvas tab
   */
  openMarkdown: (markdown: string, title?: string) => void
  /** Reset the markdown artifact id — call at the start of each new turn */
  resetMarkdown: () => void
  setOpen: (open: boolean) => void
  toggle: () => void
  select: (id: string) => void
  clear: () => void
}

// Keep a short rolling history so the user can flip back to a prior module
// (e.g. the org chart they viewed two questions ago).
const MAX_ARTIFACTS = 24

function newId(): string {
  return `canvas-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export const useCanvas = create<CanvasState>((set, get) => ({
  open: false,
  artifacts: [],
  activeId: null,
  markdownArtifactId: null,

  openMarkdown: (markdown: string, title = 'HR Agent') =>
    set((state) => {
      const existingId = state.markdownArtifactId
      if (existingId) {
        // Update the existing markdown artifact in-place
        return {
          artifacts: state.artifacts.map((a) =>
            a.id === existingId
              ? { ...a, title, data: { markdown } }
              : a,
          ),
          activeId: existingId,
          open: true,
        }
      }
      // Create a new markdown artifact for this turn
      const artifact: CanvasArtifact = {
        id: newId(),
        module: 'markdown',
        toolName: 'agent',
        title,
        data: { markdown },
        createdAt: Date.now(),
      }
      const artifacts = [artifact, ...state.artifacts].slice(0, MAX_ARTIFACTS)
      return { artifacts, activeId: artifact.id, markdownArtifactId: artifact.id, open: true }
    }),

  resetMarkdown: () => set({ markdownArtifactId: null }),

  openArtifact: ({ module, toolName, title, data }) =>
    set((state) => {
      const artifact: CanvasArtifact = {
        id: newId(),
        module,
        toolName,
        title,
        data,
        createdAt: Date.now(),
      }
      const artifacts = [artifact, ...state.artifacts].slice(0, MAX_ARTIFACTS)
      return { artifacts, activeId: artifact.id, open: true }
    }),

  openApproval: ({ toolName, title, params, conversationId }) =>
    set((state) => {
      const artifact: CanvasArtifact = {
        id: newId(),
        module: 'action_approval',
        toolName,
        title,
        data: params,
        createdAt: Date.now(),
        action: { toolName, params, status: 'pending', conversationId },
      }
      const artifacts = [artifact, ...state.artifacts].slice(0, MAX_ARTIFACTS)
      return { artifacts, activeId: artifact.id, open: true }
    }),

  resolveApproval: (id, decision) =>
    set((state) => {
      const artifact = state.artifacts.find(a => a.id === id)
      // decision is always 'approved' | 'rejected' here (resolveApproval is
      // only called with a real decision), so no pending check is needed.
      if (artifact?.action?.conversationId) {
        const accept = decision === 'approved'
        fetch('/api/chat/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            conversationId: artifact.action.conversationId, 
            accept,
            reason: accept ? undefined : 'User rejected the action.'
          }),
        }).catch(err => console.error('Failed to confirm action:', err))
      }

      return {
        artifacts: state.artifacts.map((a) =>
          a.id === id && a.action && a.action.status === 'pending'
            ? {
                ...a,
                action: {
                  ...a.action,
                  status: decision,
                  resolvedAt: Date.now(),
                  result:
                    decision === 'approved'
                      ? 'Approved. Execution resumed on the backend.'
                      : 'Discarded. Action was rejected on the backend.',
                },
              }
            : a,
        ),
      }
    }),

  setOpen: (open) => set({ open }),
  toggle: () => set((state) => ({ open: !state.open })),
  select: (activeId) => set({ activeId, open: true }),
  clear: () => set({ artifacts: [], activeId: null, markdownArtifactId: null, open: false }),
}))
