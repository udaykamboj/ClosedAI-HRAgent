import { Suspense } from "react"
import type { Metadata } from "next"
import { IntakePage } from "@/components/pages/intake-page"

export const metadata: Metadata = {
  title: "Intake",
  description:
    "Everything arriving for HR — tickets, hiring events, attendance exceptions, leave, and requests that fit no category — triaged by decision instead of stacked in an inbox.",
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading intake…</div>}>
      <IntakePage />
    </Suspense>
  )
}
