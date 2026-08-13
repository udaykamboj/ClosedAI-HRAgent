import type { Metadata } from "next"
import { AutomationsPage } from "@/components/pages/automations-page"

export const metadata: Metadata = {
  title: "Automations",
  description:
    "The library of HR automations the Copilot can execute: onboarding, verification letters, attendance reconciliation and more.",
  openGraph: {
    title: "Automations — HR Copilot",
    description: "Browse, run, pause and create the HR processes your Copilot executes.",
  },
}

export default function Page() {
  return <AutomationsPage />
}
