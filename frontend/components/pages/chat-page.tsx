"use client"

import { ChatArea } from "@/components/chat-area"
import { AgentRuntimeProvider } from "@/lib/agent-runtime"
import { ChatProvider } from "@/lib/chat-store"

/** Live agent chat wired to HRAgents via /api/chat + WebSocket. */
export function ChatPage() {
  return (
    <AgentRuntimeProvider>
      <ChatProvider>
        <div className="flex min-h-0 flex-1 flex-col">
          {/* HR Copilot shell already owns nav; keep ChatArea's sidebar toggle hidden. */}
          <ChatArea sidebarOpen onOpenSidebar={() => {}} />
        </div>
      </ChatProvider>
    </AgentRuntimeProvider>
  )
}
