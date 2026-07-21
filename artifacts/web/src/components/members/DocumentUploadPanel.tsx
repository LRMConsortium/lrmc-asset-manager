import { useState } from "react"
import { cn } from "@/lib/utils"
import { Upload, FileText, CheckCircle2, Clock, XCircle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

export type DocStatus = "uploaded" | "under_review" | "approved" | "rejected"

export interface UploadedDoc {
  id: string | number
  name: string
  type: string
  status: DocStatus
  uploadedAt: string
  notes?: string
}

const STATUS_CONFIG: Record<DocStatus, { icon: typeof CheckCircle2; label: string; cls: string }> = {
  uploaded:     { icon: Upload,       label: "Uploaded",      cls: "bg-muted text-muted-foreground border-border" },
  under_review: { icon: Clock,        label: "Under Review",  cls: "bg-amber-500/10 text-amber-700 border-amber-500/20" },
  approved:     { icon: CheckCircle2, label: "Approved",      cls: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" },
  rejected:     { icon: XCircle,      label: "Rejected",      cls: "bg-red-500/10 text-red-700 border-red-500/20" },
}

const DOC_TYPES = [
  { value: "national_id",         label: "National ID Card" },
  { value: "passport",            label: "Passport" },
  { value: "proof_of_address",    label: "Proof of Address" },
  { value: "rental_agreement",    label: "Rental Agreement" },
  { value: "host_confirmation",   label: "Host Confirmation" },
  { value: "employment_letter",   label: "Employment Letter" },
  { value: "bank_statement",      label: "Bank Statement" },
  { value: "other",               label: "Other" },
]

interface DocumentUploadPanelProps {
  existingDocs?: UploadedDoc[]
  onUpload?: (type: string, file: File) => Promise<void>
  onDelete?: (id: string | number) => void
  className?: string
}

export function DocumentUploadPanel({
  existingDocs = [],
  onUpload,
  onDelete,
  className,
}: DocumentUploadPanelProps) {
  const [docType, setDocType] = useState("national_id")
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (file: File) => {
    if (!onUpload) return
    setUploading(true)
    try {
      await onUpload(docType, file)
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className={cn("space-y-5", className)}>
      {/* Upload area */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Select value={docType} onValueChange={setDocType}>
            <SelectTrigger className="max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOC_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <label
          htmlFor="doc-upload"
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors",
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/40",
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Upload className="h-5 w-5 text-primary" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">Drop your file here or click to browse</p>
            <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG — max 10 MB</p>
          </div>
          {uploading && (
            <p className="text-xs text-primary animate-pulse">Uploading…</p>
          )}
          <input id="doc-upload" type="file" className="sr-only" accept=".pdf,.jpg,.jpeg,.png" onChange={handleInputChange} />
        </label>
      </div>

      {/* Existing documents */}
      {existingDocs.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Submitted Documents</p>
          <div className="rounded-xl border bg-card divide-y divide-border">
            {existingDocs.map((doc) => {
              const cfg = STATUS_CONFIG[doc.status]
              const StatusIcon = cfg.icon
              return (
                <div key={doc.id} className="flex items-center gap-3 px-4 py-3">
                  <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{doc.type} · {doc.uploadedAt}</p>
                    {doc.notes && doc.status === "rejected" && (
                      <p className="text-xs text-destructive mt-0.5">{doc.notes}</p>
                    )}
                  </div>
                  <span className={cn("flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border", cfg.cls)}>
                    <StatusIcon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={() => onDelete(doc.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
