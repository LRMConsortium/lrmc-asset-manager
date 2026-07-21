import { AppLayout } from "@/components/layout/AppLayout"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Landmark, CreditCard, CheckCircle2, Clock, AlertCircle, Link } from "lucide-react"
import { Link as WouterLink } from "wouter"

function statusBadge(status: string) {
  const map: Record<string, string> = {
    paid:   "bg-emerald-500/15 text-emerald-700 border-emerald-300",
    unpaid: "bg-amber-500/15 text-amber-700 border-amber-300",
  }
  return map[status] ?? "bg-muted text-muted-foreground"
}

function membershipStatusBadge(status: string) {
  const map: Record<string, string> = {
    active:    "bg-emerald-500/15 text-emerald-700 border-emerald-300",
    pending:   "bg-amber-500/15 text-amber-700 border-amber-300",
    rejected:  "bg-red-500/15 text-red-700 border-red-300",
    suspended: "bg-slate-500/15 text-slate-700 border-slate-300",
    none:      "bg-muted text-muted-foreground",
  }
  return map[status] ?? "bg-muted text-muted-foreground"
}

function kycBadge(status: string) {
  const map: Record<string, { cls: string; icon: React.ElementType }> = {
    approved:      { cls: "text-emerald-600", icon: CheckCircle2 },
    pending:       { cls: "text-amber-600",   icon: Clock },
    not_submitted: { cls: "text-muted-foreground", icon: AlertCircle },
    rejected:      { cls: "text-red-600",     icon: AlertCircle },
  }
  return map[status] ?? map["not_submitted"]
}

function fmtCents(cents: number) {
  return (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function MemberFinance() {
  const base = import.meta.env.BASE_URL

  const { data, isLoading, error } = useQuery({
    queryKey: ["member-finance-summary"],
    queryFn: async () => {
      const res = await fetch(`${base}api/treasury/member/summary`, { credentials: "include" })
      if (!res.ok) throw new Error("Failed to fetch finance summary")
      return res.json() as Promise<{
        membership: any
        totalPaidCents: number
        paymentStatus: string
        membershipStatus: string
        membershipType: string | null
        kycStatus: string
      }>
    },
  })

  const kyc = kycBadge(data?.kycStatus ?? "not_submitted")
  const KycIcon = kyc.icon

  return (
    <AppLayout>
      {/* Header */}
      <div className="relative overflow-hidden bg-primary text-primary-foreground p-6 rounded-xl shadow-lg mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute -right-6 -top-6 text-primary-foreground/10 pointer-events-none">
          <Landmark className="w-40 h-40" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-serif font-bold">My Finances</h1>
          <p className="text-primary-foreground/80 mt-1 text-sm">
            Your membership payments, contribution history, and financial status.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[0,1,2].map(i => <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />)}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive text-sm mb-6">
          Unable to load financial data. Please try again.
        </div>
      )}

      {data && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <Badge className={`text-[10px] border ${statusBadge(data.paymentStatus)}`}>
                    {data.paymentStatus}
                  </Badge>
                </div>
                <p className="text-2xl font-serif font-bold">D {fmtCents(data.totalPaidCents)}</p>
                <p className="text-sm text-muted-foreground mt-1">Total Paid to LRMC</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <Badge className={`text-[10px] border ${membershipStatusBadge(data.membershipStatus)}`}>
                    {data.membershipStatus}
                  </Badge>
                </div>
                <p className="text-2xl font-serif font-bold capitalize">
                  {data.membershipType?.replace(/_/g, " ") ?? "No Membership"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Membership Type</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <KycIcon className={`h-5 w-5 ${kyc.cls}`} />
                  </div>
                </div>
                <p className={`text-2xl font-serif font-bold capitalize ${kyc.cls}`}>
                  {(data.kycStatus ?? "not_submitted").replace(/_/g, " ")}
                </p>
                <p className="text-sm text-muted-foreground mt-1">KYC Status</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: "Transaction History", desc: "View all your payment and fee records", href: "/members/finance/transactions", icon: CreditCard },
              { label: "Ususu Contributions", desc: "Track your rotational savings and disbursements", href: "/members/finance/ususu", icon: Landmark },
              { label: "Documents",           desc: "View finance-related documents and receipts",   href: "/members/documents", icon: Link },
            ].map((item) => {
              const Icon = item.icon
              return (
                <WouterLink key={item.href} href={item.href}>
                  <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer h-full">
                    <CardContent className="p-6 flex flex-col gap-3">
                      <div className="bg-primary/10 w-10 h-10 rounded-lg flex items-center justify-center">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{item.label}</h3>
                        <p className="text-sm text-muted-foreground mt-0.5">{item.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                </WouterLink>
              )
            })}
          </div>
        </>
      )}
    </AppLayout>
  )
}
