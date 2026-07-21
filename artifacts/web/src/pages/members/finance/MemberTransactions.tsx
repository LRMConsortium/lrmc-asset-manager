import { AppLayout } from "@/components/layout/AppLayout"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreditCard, ArrowLeft, CheckCircle2, Clock, XCircle } from "lucide-react"
import { Link } from "wouter"

function fmtCents(cents: number) {
  return (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function statusIcon(status: string) {
  if (status === "paid") return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  if (status === "unpaid") return <Clock className="h-4 w-4 text-amber-500" />
  return <XCircle className="h-4 w-4 text-muted-foreground" />
}

export default function MemberTransactions() {
  const base = import.meta.env.BASE_URL

  const { data, isLoading, error } = useQuery({
    queryKey: ["member-finance-summary"],
    queryFn: async () => {
      const res = await fetch(`${base}api/treasury/member/summary`, { credentials: "include" })
      if (!res.ok) throw new Error("Failed to fetch")
      return res.json() as Promise<{
        membership: any
        totalPaidCents: number
        paymentStatus: string
        membershipStatus: string
        membershipType: string | null
      }>
    },
  })

  // Build synthetic transaction list from membership record
  const transactions = data?.membership ? [
    {
      id: 1,
      date: data.membership.createdAt,
      description: `Membership fee — ${(data.membership.type ?? "member").replace(/_/g, " ")}`,
      amountCents: data.membership.feePaidCents,
      status: data.membership.paymentStatus,
      ref: data.membership.stripeCheckoutSessionId ?? data.membership.flutterwaveRef ?? "—",
    },
  ] : []

  return (
    <AppLayout>
      <div className="mb-6">
        <Link href="/members/finance">
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="h-4 w-4" /> Back to Finances
          </button>
        </Link>
        <h1 className="text-3xl font-serif font-bold">Transaction History</h1>
        <p className="text-muted-foreground mt-1">Your complete payment and fee history with LRMC.</p>
      </div>

      {/* Summary */}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Paid</p>
              <p className="text-xl font-serif font-bold text-primary">D {fmtCents(data.totalPaidCents)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Payment Status</p>
              <p className="text-xl font-serif font-bold capitalize">{data.paymentStatus}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Transactions</p>
              <p className="text-xl font-serif font-bold">{transactions.length}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {isLoading && (
        <div className="space-y-3">
          {[0,1,2].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive text-sm">
          Unable to load transactions.
        </div>
      )}

      {/* Transaction list */}
      {!isLoading && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Payment Records</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm">
                <CreditCard className="h-8 w-8 mx-auto mb-3 opacity-30" />
                No transactions on record yet.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4 rounded-xl border bg-muted/20 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {statusIcon(tx.status)}
                      <div>
                        <p className="font-medium text-sm capitalize">{tx.description}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {tx.date ? new Date(tx.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—"}
                          {tx.ref !== "—" && <> · Ref: <span className="font-mono">{tx.ref.slice(0, 20)}…</span></>}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold text-sm">D {fmtCents(tx.amountCents)}</p>
                      <Badge variant="outline" className="text-[10px] mt-1 capitalize">{tx.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground text-center mt-8">
        Transaction records are updated in real time. Contact LRMC admin for disputes or corrections.
      </p>
    </AppLayout>
  )
}
