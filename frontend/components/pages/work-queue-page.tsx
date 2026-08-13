"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Filter, Inbox } from "lucide-react"
import { WorkRow } from "@/components/work-bits"
import { statusMeta, workItems, type WorkStatus } from "@/lib/hr-data"
import { cn } from "@/lib/utils"

type StatusFilter = WorkStatus | "all"

const filters: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All work" },
  { key: "needs_approval", label: statusMeta.needs_approval.label },
  { key: "running", label: statusMeta.running.label },
  { key: "queued", label: statusMeta.queued.label },
  { key: "blocked", label: statusMeta.blocked.label },
  { key: "completed", label: statusMeta.completed.label },
]

const validStatuses = ["needs_approval", "running", "queued", "blocked", "completed"] as const

export function WorkQueuePage() {
  const searchParams = useSearchParams()
  const raw = searchParams.get("status")
  const status: StatusFilter =
    typeof raw === "string" && (validStatuses as readonly string[]).includes(raw)
      ? (raw as WorkStatus)
      : "all"
  const items = status === "all" ? workItems : workItems.filter((w) => w.status === status)

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <Inbox className="size-5 text-primary" />
            Work queue
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Work created by other HR systems, plus ad hoc requests, executed by the Copilot.
          </p>
        </div>
        <Link
          href="/chat"
          className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          New task
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Filter className="size-3.5 text-muted-foreground" />
        {filters.map((f) => {
          const count =
            f.key === "all" ? workItems.length : workItems.filter((w) => w.status === f.key).length
          return (
            <Link
              key={f.key}
              href={f.key === "all" ? "/work?status=all" : `/work?status=${f.key}`}
              className={cn(
                "rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-border-strong",
                status === f.key && "border-primary/40 bg-primary/10 text-primary",
              )}
            >
              {f.label}
              <span className="ml-1.5 opacity-70">{count}</span>
            </Link>
          )
        })}
      </div>

      <div className="panel mt-4 overflow-hidden">
        {items.length ? (
          items.map((item) => <WorkRow key={item.id} item={item} />)
        ) : (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            Nothing in this state right now.
          </p>
        )}
      </div>
    </div>
  )
}
