import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DocumentUploadPanel, type UploadedDoc } from "@/components/members/DocumentUploadPanel"
import { FileText, CheckCircle2, Clock, AlertCircle } from "lucide-react"
import { useState } from "react"

const PLACEHOLDER_DOCS: UploadedDoc[] = [
  { id: 1, name: "national_id_front.jpg",       type: "National ID Card",   status: "approved",     uploadedAt: "12 Jul 2026" },
  { id: 2, name: "proof_of_address_jun26.pdf",  type: "Proof of Address",   status: "under_review", uploadedAt: "14 Jul 2026" },
]

const TABS = ["My Documents", "Upload New"] as const
type Tab = typeof TABS[number]

export default function MembersDocuments() {
  const [tab, setTab] = useState<Tab>("My Documents")
  const [docs, setDocs] = useState<UploadedDoc[]>(PLACEHOLDER_DOCS)

  const handleDelete = (id: string | number) => {
    setDocs((prev) => prev.filter((d) => d.id !== id))
  }

  const approved = docs.filter((d) => d.status === "approved").length
  const pending  = docs.filter((d) => d.status === "under_review" || d.status === "uploaded").length
  const rejected = docs.filter((d) => d.status === "rejected").length

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-serif font-bold">My Documents</h1>
          <p className="text-muted-foreground mt-1">Submit, track, and manage your LRMC documents.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="hover:border-emerald-500/40 transition-colors">
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              <div>
                <p className="text-2xl font-bold">{approved}</p>
                <p className="text-xs text-muted-foreground">Approved</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:border-amber-500/40 transition-colors">
            <CardContent className="p-4 flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <p className="text-2xl font-bold">{pending}</p>
                <p className="text-xs text-muted-foreground">Under Review</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:border-destructive/40 transition-colors">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
              <div>
                <p className="text-2xl font-bold">{rejected}</p>
                <p className="text-xs text-muted-foreground">Rejected</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="border-b border-border flex gap-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                tab === t
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "My Documents" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Submitted Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {docs.length === 0 ? (
                <div className="text-center py-10">
                  <FileText className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No documents submitted yet.</p>
                </div>
              ) : (
                <DocumentUploadPanel
                  existingDocs={docs}
                  onDelete={handleDelete}
                />
              )}
            </CardContent>
          </Card>
        )}

        {tab === "Upload New" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Upload a Document</CardTitle>
            </CardHeader>
            <CardContent>
              <DocumentUploadPanel
                existingDocs={[]}
                onUpload={async (type, file) => {
                  // Placeholder — would call API in real implementation
                  await new Promise(r => setTimeout(r, 800))
                  setDocs((prev) => [
                    ...prev,
                    {
                      id: Date.now(),
                      name: file.name,
                      type: type.replace(/_/g, " "),
                      status: "uploaded",
                      uploadedAt: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
                    },
                  ])
                  setTab("My Documents")
                }}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  )
}
