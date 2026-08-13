import type { Metadata } from "next"
import { SystemsPage } from "@/components/pages/systems-page"

export const metadata: Metadata = {
  title: "Connected systems",
  description:
    "The HR platforms that feed work into the Copilot: ticketing, recruiting, attendance, leave, employee portal and payroll.",
  openGraph: {
    title: "Connected systems — HR Copilot",
    description: "Where HR work comes from and where the Copilot writes back.",
  },
}

export default function Page() {
  return <SystemsPage />
}
