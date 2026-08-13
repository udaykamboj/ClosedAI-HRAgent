import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { WorkDetailPage } from "@/components/pages/work-detail-page"
import { getWorkItem } from "@/lib/hr-data"

type Props = { params: Promise<{ workId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { workId } = await params
  const item = getWorkItem(workId)
  if (!item) {
    return {
      title: "Unavailable",
      robots: { index: false },
    }
  }
  return {
    title: `${item.id} · ${item.title}`,
    description: item.summary.slice(0, 155),
    openGraph: {
      title: `${item.id} — HR Copilot`,
      description: item.summary.slice(0, 155),
    },
  }
}

export default async function Page({ params }: Props) {
  const { workId } = await params
  if (!getWorkItem(workId)) notFound()
  return <WorkDetailPage workId={workId} />
}
