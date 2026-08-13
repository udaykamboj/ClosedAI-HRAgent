import { Suspense } from "react"
import type { Metadata } from "next"
import { WorkQueuePage } from "@/components/pages/work-queue-page"

export const metadata: Metadata = {
  title: "Work queue",
  description:
    "Every ticket, hiring event, attendance exception and ad hoc HR request the Copilot is handling, in one queue.",
  openGraph: {
    title: "Work queue — HR Copilot",
    description: "Filter HR work by state: approvals, running, queued, blocked, completed.",
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading work…</div>}>
      <WorkQueuePage />
    </Suspense>
  )
}
