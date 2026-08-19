"use client"

import {
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  Download,
  Eye,
  FileCheck,
  FileCode,
  FileEdit,
  FileSearch,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Shield,
  Sparkles,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { useCanvas, type CanvasArtifact } from "@/lib/canvas-store"
import { HR_ACTION_KIND, type HrActionKind } from "@/lib/hr-actions"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// ---------------------------------------------------------------------------
// Shared presentational helpers
// ---------------------------------------------------------------------------

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/[0.07] bg-white/[0.02] p-4",
        className,
      )}
    >
      {children}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Module renderers (keyed by tool result shape)
// ---------------------------------------------------------------------------

const ACTION_ICON: Record<HrActionKind, React.ComponentType<{ className?: string }>> = {
  email: Mail,
  slack: MessageSquare,
  teams: MessageSquare,
}

function ActionApproval({ artifact }: { artifact: CanvasArtifact }) {
  const resolveApproval = useCanvas((s) => s.resolveApproval)
  const action = artifact.action
  if (!action) return null

  const kind = HR_ACTION_KIND[action.toolName] ?? "email"
  const Icon = ACTION_ICON[kind]
  const p = action.params ?? {}
  const pending = action.status === "pending"

  // Recipient/subject rows differ per channel; the body is common.
  const rows: Array<{ label: string; value?: string }> =
    kind === "email"
      ? [
          { label: "To", value: p.to },
          { label: "Cc", value: p.cc },
          { label: "Subject", value: p.subject },
        ]
      : kind === "slack"
        ? [{ label: "Channel", value: p.channel }]
        : [{ label: "Recipient", value: p.recipient }]

  const body: string = kind === "email" ? p.body : p.message

  const approve = () => {
    resolveApproval(artifact.id, "approved")
    toast.success("Approved & sent", { description: artifact.title })
  }
  const reject = () => {
    resolveApproval(artifact.id, "rejected")
    toast("Discarded", { description: "Nothing was sent." })
  }

  return (
    <div className="flex flex-col gap-3">
      <Panel className="border-white/12 bg-white/[0.04]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06]">
            <Icon className="h-4 w-4 text-neutral-200" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-neutral-50">{artifact.title}</p>
            <p className="text-[11.5px] text-neutral-400">Awaiting your approval before sending</p>
          </div>
        </div>
      </Panel>

      <Panel>
        <div className="flex flex-col gap-3">
          {rows.map(
            (r) =>
              r.value && (
                <div key={r.label} className="flex flex-col gap-0.5">
                  <span className="text-[10.5px] font-medium uppercase tracking-wide text-neutral-500">
                    {r.label}
                  </span>
                  <span className="text-[13px] text-neutral-100">{r.value}</span>
                </div>
              ),
          )}
          {body && (
            <div className="flex flex-col gap-1">
              <span className="text-[10.5px] font-medium uppercase tracking-wide text-neutral-500">
                Message
              </span>
              <div className="whitespace-pre-wrap rounded-lg border border-white/[0.06] bg-black/30 p-3 text-[13px] leading-relaxed text-neutral-200">
                {body}
              </div>
            </div>
          )}
        </div>
      </Panel>

      {pending ? (
        <div className="flex items-center gap-2">
          <button
            onClick={approve}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.1] px-3 py-2.5 text-[13px] font-semibold text-neutral-50 transition-colors hover:bg-white/[0.16]"
          >
            <Send className="h-4 w-4" />
            Approve &amp; Send
          </button>
          <button
            onClick={reject}
            className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-[13px] font-medium text-neutral-300 transition-colors hover:bg-white/[0.06]"
          >
            <X className="h-4 w-4" />
            Reject
          </button>
        </div>
      ) : (
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[12.5px]",
            action.status === "approved"
              ? "border-white/15 bg-white/[0.06] text-neutral-100"
              : "border-white/10 bg-white/[0.02] text-neutral-400",
          )}
        >
          {action.status === "approved" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{action.result}</span>
        </div>
      )}
    </div>
  )
}

function DocumentResult({ artifact }: { artifact: CanvasArtifact }) {
  const data = artifact.data || {}
  const toolName = artifact.toolName || ""

  // Extract file paths from various tool output schemas
  const inputPath: string =
    data.input_path ||
    data.source_path ||
    data.original_path ||
    data.pdf_path ||
    data.docx_path ||
    data.path ||
    (typeof data.file === "string" ? data.file : "") ||
    ""
  const outputPath: string =
    data.output_path ||
    data.target_path ||
    data.destination_path ||
    data.saved_to ||
    data.file_path ||
    (typeof data.result_file === "string" ? data.result_file : "") ||
    ""

  const originalFilename = inputPath ? inputPath.split(/[\\/]/).pop() : ""
  const editedFilename = outputPath ? outputPath.split(/[\\/]/).pop() : ""

  const primaryPath = outputPath || inputPath || ""
  const primaryFilename = editedFilename || originalFilename || "document"
  const isPdf = primaryFilename.toLowerCase().endsWith(".pdf")

  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState<string | null>(null)

  const openPreview = (filePath: string) => {
    setPreviewFile(filePath)
    setPreviewOpen(true)
  }

  const downloadUrl = (filePath: string) =>
    `/api/workspace/files?path=${encodeURIComponent(filePath)}&download=1`
  const previewUrl = (filePath: string) =>
    `/api/workspace/files?path=${encodeURIComponent(filePath)}&preview=1`

  // Field listings from office_list_pdf_fields (often an array)
  const fields = Array.isArray(data)
    ? data
    : Array.isArray(data.fields)
      ? data.fields
      : null

  // Layout blocks from office_analyze_pdf_layout
  const layout = data.layout || (data.blocks ? data : null)

  // Validation results
  const checksPassed = data.checks_passed ?? data.passed ?? data.valid
  const totalChecks = data.total_checks ?? data.checks_total

  let actionTitle = "Document Operation"
  let ActionIcon = FileText
  if (toolName === "office_fill_pdf_form") {
    actionTitle = "PDF Form Filled"
    ActionIcon = FileEdit
  } else if (toolName === "office_overlay_pdf_text") {
    actionTitle = "PDF Text Overlay"
    ActionIcon = FileEdit
  } else if (toolName === "office_validate") {
    actionTitle = "Document Validation"
    ActionIcon = FileCheck
  } else if (toolName === "office_list_pdf_fields") {
    actionTitle = `PDF Form Fields (${fields?.length ?? 0})`
    ActionIcon = FileSearch
  } else if (toolName === "office_read" || toolName === "get_document_info") {
    actionTitle = "Document Content"
    ActionIcon = FileText
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Action Header Card */}
      <Panel className="border-white/15 bg-white/[0.04]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-blue-500/10 text-blue-400">
              <ActionIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-neutral-100">{actionTitle}</p>
              <p className="truncate text-[11.5px] text-neutral-400 font-mono">
                {primaryFilename}
              </p>
            </div>
          </div>
          {primaryPath && (
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => openPreview(primaryPath)}
                className="h-8 gap-1.5 text-xs bg-white/[0.08] hover:bg-white/[0.14]"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </Button>
              <a
                href={downloadUrl(primaryPath)}
                download
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-2.5 text-xs font-medium text-white shadow hover:bg-blue-500 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>
          )}
        </div>
      </Panel>

      {/* Comparison: Original vs Edited Document */}
      {(originalFilename || editedFilename) && (
        <Panel>
          <p className="mb-2 text-[10.5px] font-medium uppercase tracking-wide text-neutral-500">
            Document Files
          </p>
          <div className="space-y-2">
            {originalFilename && (
              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                    Original Template
                  </span>
                  <p className="truncate text-[13px] font-mono text-neutral-200">
                    {originalFilename}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openPreview(inputPath)}
                    className="h-7 px-2 text-[11px] text-neutral-400 hover:text-neutral-100"
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>
                  <a
                    href={downloadUrl(inputPath)}
                    download
                    className="inline-flex h-7 items-center justify-center rounded px-2 text-[11px] text-neutral-400 hover:text-neutral-100 hover:bg-white/[0.06]"
                  >
                    <Download className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}

            {editedFilename && (
              <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/[0.04] p-2.5">
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                    <Sparkles className="h-3 w-3" />
                    Edited / Completed Result
                  </span>
                  <p className="truncate text-[13px] font-mono font-medium text-neutral-100">
                    {editedFilename}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openPreview(outputPath)}
                    className="h-7 px-2 text-[11px] text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/10"
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Preview
                  </Button>
                  <a
                    href={downloadUrl(outputPath)}
                    download
                    className="inline-flex h-7 items-center justify-center gap-1 rounded bg-emerald-600/30 border border-emerald-500/30 px-2 text-[11px] font-medium text-emerald-200 hover:bg-emerald-600/50"
                  >
                    <Download className="h-3 w-3" />
                    Download
                  </a>
                </div>
              </div>
            )}
          </div>
        </Panel>
      )}

      {/* Validation Checks */}
      {checksPassed !== undefined && (
        <Panel className="border-emerald-500/20 bg-emerald-500/[0.03]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-emerald-300">
                {totalChecks
                  ? `${checksPassed}/${totalChecks} Integrity Checks Passed`
                  : "Validation Succeeded"}
              </p>
              {data.summary && (
                <p className="text-[11.5px] text-neutral-400 mt-0.5">{data.summary}</p>
              )}
            </div>
          </div>
        </Panel>
      )}

      {/* Detected Form Fields (for office_list_pdf_fields) */}
      {fields && fields.length > 0 && (
        <Panel>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10.5px] font-medium uppercase tracking-wide text-neutral-500">
              Detected Fields ({fields.length})
            </p>
          </div>
          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
            {fields.map((f: any, i: number) => {
              const name = typeof f === "string" ? f : f.name || f.field_name || `Field ${i + 1}`
              const type = typeof f === "object" ? f.type || f.field_type : undefined
              const value = typeof f === "object" ? f.value : undefined
              return (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-md border border-white/[0.04] bg-black/30 px-2.5 py-1.5 text-xs font-mono"
                >
                  <span className="truncate text-neutral-300">{name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {type && (
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-neutral-400">
                        {type}
                      </span>
                    )}
                    {value !== undefined && value !== "" && (
                      <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] text-blue-300">
                        {String(value)}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Panel>
      )}

      {/* Raw Payload / Text Preview */}
      {data && !fields && (
        <Panel className="p-3">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-neutral-500">
            Operation Output
          </p>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-neutral-300 max-h-52 overflow-y-auto">
            {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
          </pre>
        </Panel>
      )}

      {/* Fullscreen Document Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 overflow-hidden border-white/10 bg-[#121212] text-neutral-100">
          <DialogHeader className="px-6 py-4 border-b border-white/10 flex flex-row items-center justify-between">
            <DialogTitle className="text-base font-semibold font-mono flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-400" />
              {previewFile?.split(/[\\/]/).pop() || "Document Preview"}
            </DialogTitle>
            {previewFile && (
              <a
                href={downloadUrl(previewFile)}
                download
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-500 transition-colors mr-6"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            )}
          </DialogHeader>
          <div className="flex-1 bg-[#1a1a1a] p-2 overflow-hidden flex items-center justify-center">
            {previewFile ? (
              <iframe
                src={previewUrl(previewFile)}
                className="w-full h-full rounded border-0 bg-white"
                title="Document Preview"
              />
            ) : (
              <p className="text-neutral-500 text-sm">No preview available</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function CanvasModuleRenderer({ artifact }: { artifact: CanvasArtifact }) {
  switch (artifact.module) {
    case "document_result":
      return <DocumentResult artifact={artifact} />
    case "action_approval":
      return <ActionApproval artifact={artifact} />
    default:
      return null
  }
}

export const MODULE_LABEL: Record<CanvasArtifact["module"], string> = {
  employee_profile: "Employee",
  pto: "PTO",
  org_chart: "Org Chart",
  benefits: "Benefits",
  policy: "Policy",
  document_result: "Document",
  action_approval: "Action",
  json: "Code & Data"
}
