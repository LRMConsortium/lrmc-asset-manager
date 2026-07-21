import { AppLayout } from "@/components/layout/AppLayout"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useToast } from "@/hooks/use-toast"
import { useState, useMemo } from "react"
import {
  Home, FileText, UserCheck, Building2, MapPin, Briefcase,
  ShieldCheck, Heart, BookOpen, Search, CheckCircle2, Clock,
  XCircle, FilePlus, ClipboardList,
} from "lucide-react"

// ── Types ─────────────────────────────────────────────────────────────────────

type FieldCfg = {
  name: string
  label: string
  placeholder?: string
  type?: "text" | "select" | "number"
  options?: { value: string; label: string }[]
  optional?: boolean
}

type DocTypeCfg = {
  key: string
  slug: string
  title: string
  description: string
  icon: React.ElementType
  fields: FieldCfg[]
}

// ── Schema builder ────────────────────────────────────────────────────────────

function buildSchema(fields: FieldCfg[]) {
  const shape: Record<string, z.ZodTypeAny> = {}
  for (const f of fields) {
    shape[f.name] = f.optional ? z.string().optional() : z.string().min(1, `${f.label} is required`)
  }
  return z.object(shape)
}

// ── Document type registry ────────────────────────────────────────────────────

const DOC_TYPES: DocTypeCfg[] = [
  {
    key: "hostConfirmation",
    slug: "host-confirmation",
    title: "Host Confirmation",
    description: "Confirm your accommodation arrangement with a host.",
    icon: Home,
    fields: [
      { name: "hostFullName", label: "Host Full Name", placeholder: "John Doe" },
      { name: "hostPhone", label: "Host Phone", placeholder: "+220 000 0000" },
      { name: "hostEmail", label: "Host Email", placeholder: "host@example.com" },
      { name: "propertyAddress", label: "Property Address", placeholder: "123 Main St, Banjul" },
      { name: "hostedSince", label: "Hosted Since", placeholder: "2023-01-01" },
      {
        name: "hostRelationship", label: "Relationship to Host", type: "select",
        options: [
          { value: "landlord", label: "Landlord" },
          { value: "family", label: "Family" },
          { value: "friend", label: "Friend" },
          { value: "colleague", label: "Colleague" },
          { value: "other", label: "Other" },
        ],
      },
    ],
  },
  {
    key: "rentalAgreement",
    slug: "rental-agreement",
    title: "Rental Agreement",
    description: "Register a formal rental agreement with your landlord.",
    icon: FileText,
    fields: [
      { name: "propertyAddress", label: "Property Address", placeholder: "123 Main St, Banjul" },
      { name: "landlordName", label: "Landlord Name", placeholder: "Jane Smith" },
      { name: "landlordPhone", label: "Landlord Phone", placeholder: "+220 000 0000" },
      { name: "landlordEmail", label: "Landlord Email", placeholder: "landlord@example.com" },
      { name: "leaseStartDate", label: "Lease Start Date", placeholder: "2024-01-01" },
      { name: "leaseEndDate", label: "Lease End Date", placeholder: "2025-01-01" },
      { name: "monthlyRent", label: "Monthly Rent (GMD)", placeholder: "5000", type: "number" },
    ],
  },
  {
    key: "tenantIntake",
    slug: "tenant-intake",
    title: "Tenant Intake",
    description: "Submit your tenancy details for official registration.",
    icon: UserCheck,
    fields: [
      { name: "tenantFullName", label: "Tenant Full Name", placeholder: "John Doe" },
      { name: "tenantPhone", label: "Tenant Phone", placeholder: "+220 000 0000" },
      { name: "tenantEmail", label: "Tenant Email", placeholder: "tenant@example.com" },
      { name: "propertyAddress", label: "Property Address", placeholder: "123 Main St, Banjul" },
      { name: "moveInDate", label: "Move-In Date", placeholder: "2024-01-01" },
      {
        name: "leaseType", label: "Lease Type", type: "select",
        options: [
          { value: "month-to-month", label: "Month-to-Month" },
          { value: "fixed-term", label: "Fixed Term" },
        ],
      },
    ],
  },
  {
    key: "propertyOwnerVerification",
    slug: "property-owner-verification",
    title: "Property Owner Verification",
    description: "Verify your legal ownership of a property.",
    icon: Building2,
    fields: [
      { name: "ownerFullName", label: "Owner Full Name", placeholder: "John Doe" },
      { name: "ownerPhone", label: "Owner Phone", placeholder: "+220 000 0000" },
      { name: "ownerEmail", label: "Owner Email", placeholder: "owner@example.com" },
      { name: "propertyAddress", label: "Property Address", placeholder: "123 Main St, Banjul" },
      {
        name: "proofOfOwnershipType", label: "Proof of Ownership", type: "select",
        options: [
          { value: "deed", label: "Title Deed" },
          { value: "lease", label: "Lease Agreement" },
          { value: "certificate", label: "Certificate" },
          { value: "other", label: "Other" },
        ],
      },
      { name: "proofOfOwnershipRef", label: "Reference Number", placeholder: "DOC-2024-0001" },
    ],
  },
  {
    key: "residencyConfirmation",
    slug: "residency-confirmation",
    title: "Residency Confirmation",
    description: "Confirm your current place of residence.",
    icon: MapPin,
    fields: [
      { name: "residenceAddress", label: "Residence Address", placeholder: "123 Main St, Banjul" },
      { name: "residenceStartDate", label: "Residence Start Date", placeholder: "2023-01-01" },
      {
        name: "residenceType", label: "Residence Type", type: "select",
        options: [
          { value: "owned", label: "Owned" },
          { value: "rented", label: "Rented" },
          { value: "hosted", label: "Hosted" },
          { value: "other", label: "Other" },
        ],
      },
      { name: "confirmingPartyName", label: "Confirming Party Name", placeholder: "Jane Smith" },
      {
        name: "confirmingPartyRole", label: "Confirming Party Role", type: "select",
        options: [
          { value: "landlord", label: "Landlord" },
          { value: "host", label: "Host" },
          { value: "employer", label: "Employer" },
          { value: "owner", label: "Owner" },
          { value: "other", label: "Other" },
        ],
      },
      { name: "confirmingPartyPhone", label: "Confirming Party Phone", placeholder: "+220 000 0000" },
      { name: "confirmingPartyEmail", label: "Confirming Party Email", placeholder: "confirmer@example.com" },
    ],
  },
  {
    key: "employmentVerification",
    slug: "employment-verification",
    title: "Employment Verification",
    description: "Verify your employment status and employer details.",
    icon: Briefcase,
    fields: [
      { name: "employerName", label: "Employer Name", placeholder: "LRMC Ltd" },
      { name: "employerPhone", label: "Employer Phone", placeholder: "+220 000 0000" },
      { name: "employerEmail", label: "Employer Email", placeholder: "hr@employer.com" },
      { name: "employerAddress", label: "Employer Address", placeholder: "Business District, Banjul" },
      { name: "jobTitle", label: "Job Title", placeholder: "Software Engineer" },
      { name: "employmentStartDate", label: "Employment Start Date", placeholder: "2022-06-01" },
      {
        name: "employmentStatus", label: "Employment Status", type: "select",
        options: [
          { value: "full-time", label: "Full-Time" },
          { value: "part-time", label: "Part-Time" },
          { value: "contract", label: "Contract" },
          { value: "self-employed", label: "Self-Employed" },
        ],
      },
    ],
  },
  {
    key: "identityConfirmation",
    slug: "identity-confirmation",
    title: "Identity Confirmation",
    description: "Submit your national identity documents for verification.",
    icon: ShieldCheck,
    fields: [
      { name: "legalFullName", label: "Legal Full Name", placeholder: "John Doe" },
      { name: "dateOfBirth", label: "Date of Birth", placeholder: "1990-01-01" },
      { name: "nationality", label: "Nationality", placeholder: "Gambian" },
      {
        name: "idType", label: "ID Type", type: "select",
        options: [
          { value: "passport", label: "Passport" },
          { value: "national-id", label: "National ID" },
          { value: "driver's-license", label: "Driver's License" },
          { value: "other", label: "Other" },
        ],
      },
      { name: "idNumber", label: "ID Number", placeholder: "GA-000-000000" },
      { name: "idIssuingAuthority", label: "Issuing Authority", placeholder: "Department of Immigration" },
    ],
  },
  {
    key: "maritalStatusVerification",
    slug: "marital-status-verification",
    title: "Marital Status Verification",
    description: "Verify your current marital status on record.",
    icon: Heart,
    fields: [
      {
        name: "maritalStatus", label: "Marital Status", type: "select",
        options: [
          { value: "single", label: "Single" },
          { value: "married", label: "Married" },
          { value: "divorced", label: "Divorced" },
          { value: "widowed", label: "Widowed" },
        ],
      },
      { name: "spouseFullName", label: "Spouse Full Name", placeholder: "Jane Doe", optional: true },
      { name: "spouseNationality", label: "Spouse Nationality", placeholder: "Gambian", optional: true },
      { name: "marriageCertificateRef", label: "Marriage Certificate Ref", placeholder: "MC-2020-0001", optional: true },
      { name: "marriageIssuingAuthority", label: "Marriage Issuing Authority", placeholder: "Registrar of Marriages", optional: true },
    ],
  },
  {
    key: "birthRecordConfirmation",
    slug: "birth-record-confirmation",
    title: "Birth Record Confirmation",
    description: "Confirm your birth record and certificate details.",
    icon: BookOpen,
    fields: [
      { name: "legalFullNameAtBirth", label: "Legal Name at Birth", placeholder: "John Doe" },
      { name: "dateOfBirth", label: "Date of Birth", placeholder: "1990-01-01" },
      { name: "placeOfBirth", label: "Place of Birth", placeholder: "Banjul, The Gambia" },
      { name: "birthCertificateRef", label: "Birth Certificate Ref", placeholder: "BC-1990-0001" },
      { name: "birthIssuingAuthority", label: "Issuing Authority", placeholder: "Civil Registration Dept" },
    ],
  },
  {
    key: "criminalBackgroundCheck",
    slug: "criminal-background-check",
    title: "Background Check",
    description: "Submit your criminal background clearance certificate.",
    icon: Search,
    fields: [
      { name: "certificateRef", label: "Certificate Reference", placeholder: "CBC-2024-0001" },
      { name: "issuingAuthority", label: "Issuing Authority", placeholder: "Gambia Police Force" },
      { name: "issueDate", label: "Issue Date", placeholder: "2024-01-01" },
      {
        name: "result", label: "Result", type: "select",
        options: [
          { value: "clear", label: "Clear" },
          { value: "record-found", label: "Record Found" },
          { value: "pending-verification", label: "Pending Verification" },
        ],
      },
      { name: "notes", label: "Additional Notes", placeholder: "Optional notes…", optional: true },
    ],
  },
]

// ── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status?: string }) {
  if (status === "approved")
    return (
      <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-300 gap-1">
        <CheckCircle2 className="h-3 w-3" /> Approved
      </Badge>
    )
  if (status === "pending")
    return (
      <Badge className="bg-amber-500/15 text-amber-700 border-amber-300 gap-1">
        <Clock className="h-3 w-3" /> Under Review
      </Badge>
    )
  if (status === "rejected")
    return (
      <Badge className="bg-red-500/15 text-red-700 border-red-300 gap-1">
        <XCircle className="h-3 w-3" /> Rejected
      </Badge>
    )
  return <Badge variant="outline" className="text-muted-foreground">Not Submitted</Badge>
}

// ── Main HQ page ──────────────────────────────────────────────────────────────

export default function MembersDocumentsPage() {
  const [activeType, setActiveType] = useState<DocTypeCfg | null>(null)
  const base = import.meta.env.BASE_URL

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["member-documents-summary"],
    queryFn: async () => {
      const res = await fetch(`${base}api/documents/member/summary`, { credentials: "include" })
      if (!res.ok) throw new Error("Failed to fetch summary")
      return res.json() as Promise<{ summary: Record<string, any[]> }>
    },
  })

  const summary = data?.summary ?? {}
  const allDocs = Object.values(summary).flat()
  const stats = [
    { label: "Total Submitted", value: allDocs.length, color: "text-foreground" },
    { label: "Under Review", value: allDocs.filter((d) => d.status === "pending").length, color: "text-amber-600" },
    { label: "Approved", value: allDocs.filter((d) => d.status === "approved").length, color: "text-emerald-600" },
    { label: "Rejected", value: allDocs.filter((d) => d.status === "rejected").length, color: "text-red-600" },
  ]

  return (
    <AppLayout>
      {/* Header */}
      <div className="relative overflow-hidden bg-primary text-primary-foreground p-6 rounded-xl shadow-lg mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute -right-6 -top-6 text-primary-foreground/10 pointer-events-none">
          <ClipboardList className="w-48 h-48" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-serif font-bold">Members' Document Center</h1>
          <p className="text-primary-foreground/80 mt-1 text-sm">
            Submit, track, and manage all your official LRMC documents.
          </p>
        </div>
        <div className="relative z-10 text-sm text-primary-foreground/70 font-medium">
          {DOC_TYPES.length} document types available
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-4 pb-4 text-center">
              <div className={`text-3xl font-bold font-serif ${s.color}`}>
                {isLoading ? "—" : s.value}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Document grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {DOC_TYPES.map((dt) => {
          const submissions: any[] = summary[dt.key] ?? []
          const latest = [...submissions].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )[0]
          return (
            <DocTypeCard
              key={dt.key}
              docType={dt}
              submissions={submissions}
              latest={latest}
              onSubmit={() => setActiveType(dt)}
            />
          )
        })}
      </div>

      {/* Submission dialog */}
      <Dialog open={!!activeType} onOpenChange={(open) => { if (!open) setActiveType(null) }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">{activeType?.title}</DialogTitle>
          </DialogHeader>
          {activeType && (
            <DocForm
              docType={activeType}
              onSuccess={() => {
                setActiveType(null)
                refetch()
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}

// ── DocTypeCard ───────────────────────────────────────────────────────────────

function DocTypeCard({
  docType,
  submissions,
  latest,
  onSubmit,
}: {
  docType: DocTypeCfg
  submissions: any[]
  latest?: any
  onSubmit: () => void
}) {
  const Icon = docType.icon
  return (
    <Card className="flex flex-col hover:border-primary/50 transition-colors group">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary/15 transition-colors">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <StatusBadge status={latest?.status} />
        </div>
        <CardTitle className="text-sm font-semibold mt-3 leading-snug">{docType.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <p className="text-xs text-muted-foreground">{docType.description}</p>
        {submissions.length > 0 && (
          <p className="text-xs text-muted-foreground mt-2">
            {submissions.length} submission{submissions.length !== 1 ? "s" : ""}
            {latest && ` · last ${new Date(latest.createdAt).toLocaleDateString()}`}
          </p>
        )}
      </CardContent>
      <CardFooter className="pt-4">
        <Button size="sm" className="w-full gap-1.5" onClick={onSubmit}>
          <FilePlus className="h-3.5 w-3.5" />
          New Submission
        </Button>
      </CardFooter>
    </Card>
  )
}

// ── Generic DocForm ───────────────────────────────────────────────────────────

function DocForm({ docType, onSuccess }: { docType: DocTypeCfg; onSuccess: () => void }) {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const base = import.meta.env.BASE_URL

  const schema = useMemo(() => buildSchema(docType.fields), [docType])
  const defaultValues = useMemo(
    () => Object.fromEntries(docType.fields.map((f) => [f.name, ""])),
    [docType]
  )

  const form = useForm<any>({ resolver: zodResolver(schema), defaultValues })

  const submit = useMutation({
    mutationFn: async (values: any) => {
      const body: any = { ...values }
      // Coerce number fields
      for (const f of docType.fields) {
        if (f.type === "number" && body[f.name] !== "") {
          body[f.name] = Number(body[f.name])
        }
        // Strip empty optional fields
        if (f.optional && body[f.name] === "") {
          delete body[f.name]
        }
      }
      const res = await fetch(`${base}api/documents/${docType.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Submission failed" }))
        throw new Error(err.error ?? "Submission failed")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["member-documents-summary"] })
      toast({ title: "Document submitted", description: `${docType.title} is now under review.` })
      form.reset()
      onSuccess()
    },
    onError: (err: any) => {
      toast({ title: "Submission failed", description: err.message, variant: "destructive" })
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => submit.mutate(v))} className="space-y-3 mt-2">
        {docType.fields.map((field) => {
          if (field.type === "select") {
            return (
              <FormField
                key={field.name}
                control={form.control}
                name={field.name as any}
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel>{field.label}</FormLabel>
                    <Select onValueChange={f.onChange} value={f.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {field.options?.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )
          }
          return (
            <FormField
              key={field.name}
              control={form.control}
              name={field.name as any}
              render={({ field: f }) => (
                <FormItem>
                  <FormLabel>
                    {field.label}
                    {field.optional && (
                      <span className="ml-1 text-xs text-muted-foreground font-normal">(optional)</span>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type={field.type === "number" ? "number" : "text"}
                      placeholder={field.placeholder}
                      {...f}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )
        })}
        <Button type="submit" className="w-full mt-1" disabled={submit.isPending}>
          {submit.isPending ? "Submitting…" : "Submit Document"}
        </Button>
      </form>
    </Form>
  )
}
