import { Suspense } from "react"
import type { Metadata } from "next"
import { ChatPage } from "@/components/pages/chat-page"

export const metadata: Metadata = {
  title: "New task",
  description:
    "Ask the HR Copilot to run an automation or handle an ad hoc HR task, with the run visible side by side.",
  openGraph: {
    title: "New task — HR Copilot",
    description: "Start an automation or an ad hoc HR task from one prompt.",
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading chat…</div>}>
      <ChatPage />
    </Suspense>
  )
}
