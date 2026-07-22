import { useEffect, useState } from "react"
import { AppLayout } from "@/components/layout/AppLayout"
import { useGetCurrentUser } from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Link } from "wouter"
import {
  ShieldCheck, CreditCard, FileText, Users, Headphones,
  ArrowRight, Loader2, AlertCircle,
} from "lucide-react"

// ── types ────────────────────────────────────────────────────────────────────

interface MemberSummary {
  membership: {
    status: string
    paymentStatus: string
    memberId: string
    joinedAt: string
    type: string
  } | null
  payments: {
    lastPaymentAmount: number
    lastPaymentDate: string
    nextDueDate: string | null
  } | null
  kyc: {
    status: string
    submittedCount: number
    requiredCount: number
  } | null
  ususu: {
    cycleName: string
    contributionAmount: number
    nextContributionDate: string | null
    totalContributed: number
  } | null
  support: {
    region: string
    email: string
    phone: string
  }
}

// ── helpers ──────────────────────────────────────────────────────────────────

function fmt(date: string | null | undefined) {
  if (!date) return "—"
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

function fmtAmount(cents: number) {
  if (!cents) return "—"
  return `GMD ${cents.toLocaleString()}`
}

function membershipStatusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  if (status === "active") return "default"
  if (status === "pending") return "secondary"
  return "destructive"
}

function kycLabel(status: string) {
  const map: Record<string, string> = {
    approved: "Approved",
    pending: "Under Review",
    not_submitted: "Not Submitted",
    rejected: "Rejected",
  }
  return map[status] ?? status
}

function kycVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  if (status === "approved") return "default"
  if (status === "pending") return "secondary"
  if (status === "rejected") return "destructive"
  return "outline"
}

// ── skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="h-4 w-32 bg-muted rounded animate-pulse" />
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="h-5 w-24 bg-muted rounded animate-pulse" />
        <div className="h-4 w-40 bg-muted rounded animate-pulse" />
        <div className="h-4 w-28 bg-muted rounded animate-pulse" />
      </CardContent>
    </Card>
  )
}

// ── page ─────────────────────────────────────────────────────────────────────

export default function MembersDashboard() {
  const { data: user } = useGetCurrentUser()
  const [summary, setSummary] = useState<MemberSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/member/summary", { credentials: "include" })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status}`)
        return r.json()
      })
      .then((d) => setSummary(d))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout mode="member">
      <div className="space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-xl bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute -right-10 -top-10 opacity-10">
            <ShieldCheck className="h-48 w-48" />
          </div>
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-serif font-bold">
              Client Dashboard
            </h1>
            <p className="text-primary-foreground/80 mt-1">
              Welcome{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}. Your LRMC Member Portal.
            </p>
          </div>
          {summary?.membership && (
            <div className="relative z-10">
              <Badge
                variant={membershipStatusVariant(summary.membership.status)}
                className="text-sm px-3 py-1 capitalize bg-primary-foreground/15 border-primary-foreground/25 text-primary-foreground"
              >
                {summary.membership.status}
              </Badge>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Could not load your dashboard data. Please refresh the page.</span>
          </div>
        )}

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {/* 1 — Membership Status */}
          {loading ? <SkeletonCard /> : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold">Membership Status</CardTitle>
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                {summary?.membership ? (
                  <>
                    <Badge variant={membershipStatusVariant(summary.membership.status)} className="capitalize">
                      {summary.membership.status}
                    </Badge>
                    <div className="text-xs text-muted-foreground space-y-1 pt-1">
                      <p><span className="font-medium text-foreground">ID:</span> {summary.membership.memberId}</p>
                      <p><span className="font-medium text-foreground">Joined:</span> {fmt(summary.membership.joinedAt)}</p>
                      <p><span className="font-medium text-foreground">Type:</span> {summary.membership.type.replace(/_/g, " ")}</p>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No membership record found.</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* 2 — Payments & Dues */}
          {loading ? <SkeletonCard /> : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold">Payments & Dues</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                {summary?.payments ? (
                  <>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>
                        <span className="font-medium text-foreground">Last payment:</span>{" "}
                        {fmtAmount(summary.payments.lastPaymentAmount)} on {fmt(summary.payments.lastPaymentDate)}
                      </p>
                      <p>
                        <span className="font-medium text-foreground">Next due:</span>{" "}
                        {summary.payments.nextDueDate ? fmt(summary.payments.nextDueDate) : "—"}
                      </p>
                    </div>
                    <Link href="/members/finance">
                      <Button variant="outline" size="sm" className="mt-2 w-full gap-2">
                        View full payment history <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No payment records.</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* 3 — KYC & Documents */}
          {loading ? <SkeletonCard /> : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold">KYC & Documents</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                {summary?.kyc ? (
                  <>
                    <Badge variant={kycVariant(summary.kyc.status)}>
                      {kycLabel(summary.kyc.status)}
                    </Badge>
                    <p className="text-xs text-muted-foreground pt-1">
                      <span className="font-medium text-foreground">Documents:</span>{" "}
                      {summary.kyc.submittedCount} of {summary.kyc.requiredCount} submitted
                    </p>
                    <Link href="/members/documents">
                      <Button variant="outline" size="sm" className="mt-2 w-full gap-2">
                        Go to Documents HQ <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">KYC not started.</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* 4 — Ususu Participation */}
          {loading ? <SkeletonCard /> : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold">Ususu Participation</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                {summary?.ususu ? (
                  <>
                    <p className="text-sm font-medium">{summary.ususu.cycleName}</p>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>
                        <span className="font-medium text-foreground">Contribution:</span>{" "}
                        GMD {summary.ususu.contributionAmount.toLocaleString()}
                      </p>
                      <p>
                        <span className="font-medium text-foreground">Next date:</span>{" "}
                        {fmt(summary.ususu.nextContributionDate)}
                      </p>
                      <p>
                        <span className="font-medium text-foreground">Total contributed:</span>{" "}
                        GMD {summary.ususu.totalContributed.toLocaleString()}
                      </p>
                    </div>
                    <Link href="/members/finance/ususu">
                      <Button variant="outline" size="sm" className="mt-2 w-full gap-2">
                        View Ususu details <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Not enrolled in a cycle yet.</p>
                    <Link href="/members/finance/ususu">
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        View Ususu details <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* 5 — Contact & Support */}
          {loading ? <SkeletonCard /> : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold">Contact & Support</CardTitle>
                <Headphones className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                {summary?.support ? (
                  <>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p><span className="font-medium text-foreground">Region:</span> {summary.support.region}</p>
                      <p><span className="font-medium text-foreground">Email:</span> {summary.support.email}</p>
                      <p><span className="font-medium text-foreground">WhatsApp:</span> {summary.support.phone}</p>
                    </div>
                    <a href={`mailto:${summary.support.email}`}>
                      <Button variant="outline" size="sm" className="mt-2 w-full gap-2">
                        Contact Support <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Support info unavailable.</p>
                )}
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </AppLayout>
  )
}
