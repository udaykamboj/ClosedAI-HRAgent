import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { IntakeClusterPage } from "@/components/pages/intake-cluster-page"
import { intakeClusters } from "@/lib/intake-data"

type Props = { params: Promise<{ clusterId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { clusterId } = await params
  const cluster = intakeClusters.find((c) => c.id === clusterId)
  if (!cluster) {
    return {
      title: "Unavailable",
      robots: { index: false },
    }
  }
  return {
    title: `${cluster.label} — Intake`,
    description: cluster.blurb,
    openGraph: {
      title: `${cluster.label} — HR intake cluster`,
      description: cluster.blurb,
      type: "website",
    },
    twitter: { card: "summary" },
  }
}

export default async function Page({ params }: Props) {
  const { clusterId } = await params
  if (!intakeClusters.some((c) => c.id === clusterId)) notFound()
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted-foreground">Loading cluster…</div>}
    >
      <IntakeClusterPage clusterId={clusterId} />
    </Suspense>
  )
}
