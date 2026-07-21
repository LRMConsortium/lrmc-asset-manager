import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Landmark, ArrowLeft, TrendingUp, Users, Calendar, Info } from "lucide-react"
import { Link } from "wouter"

// Ususu is a rotational savings scheme. The actual Ususu table will be added
// in a later spec iteration; this page shows the member's structural view
// and provides static educational context in the meantime.

const STEPS = [
  { step: 1, title: "Join a Ususu Group", desc: "Select a savings cycle and contribution amount that fits your finances." },
  { step: 2, title: "Make Monthly Contributions", desc: "Contribute your fixed amount each month into the group pool." },
  { step: 3, title: "Receive Your Payout", desc: "On your designated rotation, receive the full pooled amount." },
  { step: 4, title: "Continue Contributing", desc: "Continue contributions until all members have received their payout." },
]

const DEMO_GROUPS = [
  { id: "USU-001", name: "Property Owners Circle", members: 12, monthly: 5000, pool: 60000, yourTurn: "Sep 2026", status: "active" },
  { id: "USU-002", name: "Entrepreneur Savings", members: 8, monthly: 10000, pool: 80000, yourTurn: "—", status: "open" },
]

function fmtCents(cents: number) {
  return (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

export default function MemberUsusu() {
  return (
    <AppLayout>
      <div className="mb-6">
        <Link href="/members/finance">
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="h-4 w-4" /> Back to Finances
          </button>
        </Link>
        <h1 className="text-3xl font-serif font-bold">Ususu Savings</h1>
        <p className="text-muted-foreground mt-1">LRMC's rotational savings scheme — community-powered financial growth.</p>
      </div>

      {/* Info banner */}
      <div className="flex gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800 mb-8">
        <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Ususu is coming soon</p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
            Your Ususu membership and contribution history will appear here once groups are activated for your account.
            The groups below are illustrative.
          </p>
        </div>
      </div>

      {/* How it works */}
      <div className="mb-8">
        <h2 className="text-xl font-serif font-bold mb-4">How Ususu Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((s) => (
            <Card key={s.step} className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="text-4xl font-serif font-bold text-primary/10 absolute right-4 top-3">{s.step}</div>
                <p className="font-semibold mb-2 relative z-10">{s.title}</p>
                <p className="text-sm text-muted-foreground relative z-10">{s.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Demo groups */}
      <div className="mb-8">
        <h2 className="text-xl font-serif font-bold mb-4">Available Groups</h2>
        <div className="space-y-4">
          {DEMO_GROUPS.map((g) => (
            <Card key={g.id} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{g.name}</h3>
                      <Badge variant={g.status === "active" ? "default" : "secondary"} className="text-[10px]">
                        {g.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono">{g.id}</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{g.members}</p>
                        <p className="text-xs text-muted-foreground">Members</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">D {g.monthly.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Monthly</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Landmark className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">D {g.pool.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Pool</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{g.yourTurn}</p>
                        <p className="text-xs text-muted-foreground">Your turn</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA */}
      <Card className="bg-primary text-primary-foreground">
        <CardContent className="p-8 text-center">
          <Landmark className="h-10 w-10 mx-auto mb-4 opacity-80" />
          <h3 className="text-xl font-serif font-bold mb-2">Interested in joining a Ususu group?</h3>
          <p className="text-primary-foreground/80 text-sm max-w-md mx-auto">
            Contact your LRMC admin or send a message through the portal to be added to a group when it opens.
          </p>
        </CardContent>
      </Card>
    </AppLayout>
  )
}
