import { AppLayout } from "@/components/layout/AppLayout"
import { useGetCurrentUser } from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "wouter"
import { MembershipStatusBadge } from "@/components/members/MembershipStatusBadge"
import {
  Home, FileText, Store, ShieldCheck, ArrowRight,
  Building2, Clock, CheckCircle2, Bell, Wallet, Users,
} from "lucide-react"

const QUICK_ACTIONS = [
  { href: "/members/residency",  label: "My Residency",  sub: "View status & timeline",  icon: Home },
  { href: "/members/housing",    label: "Housing",        sub: "Properties & rentals",    icon: Building2 },
  { href: "/members/marketplace",label: "Marketplace",   sub: "Browse & list items",     icon: Store },
  { href: "/members/documents",  label: "Documents",     sub: "Submit & track files",    icon: FileText },
]

const ACTIVITY = [
  { id: 1, text: "Residency application received",     time: "2 days ago",  icon: CheckCircle2, cls: "text-emerald-500" },
  { id: 2, text: "KYC document submitted for review",  time: "3 days ago",  icon: Clock,        cls: "text-amber-500" },
  { id: 3, text: "Membership fee payment confirmed",   time: "5 days ago",  icon: CheckCircle2, cls: "text-emerald-500" },
  { id: 4, text: "Account created & email verified",   time: "6 days ago",  icon: ShieldCheck,  cls: "text-primary" },
]

export default function MembersDashboard() {
  const { data: user } = useGetCurrentUser()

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
              Welcome{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
            </h1>
            <p className="text-primary-foreground/80 mt-1">Your LRMC Members Portal</p>
          </div>
          <div className="relative z-10 flex items-center gap-3">
            <MembershipStatusBadge
              status="active"
              tier="basic"
              size="md"
              className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground"
            />
          </div>
        </div>

        {/* Notice banner */}
        <div className="flex items-start gap-3 rounded-lg border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm">
          <Bell className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">Residency application in progress</p>
            <p className="text-amber-800/80 dark:text-amber-200/70">
              Your host has been matched. Please check the{" "}
              <Link href="/members/residency" className="underline underline-offset-2">Residency</Link>{" "}
              page to review and sign your rental agreement.
            </p>
          </div>
        </div>

        {/* Financial Overview */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Financial Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                <CardTitle className="text-xs font-medium text-muted-foreground">Finance Balance</CardTitle>
                <Wallet className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <p className="text-2xl font-bold text-primary">0.00 GMD</p>
                <p className="text-xs text-muted-foreground mt-1">
                  <Link href="/members/finance" className="underline underline-offset-2 hover:text-primary transition-colors">
                    View transactions →
                  </Link>
                </p>
              </CardContent>
            </Card>
            <Card className="border-emerald-500/20 bg-emerald-500/5">
              <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                <CardTitle className="text-xs font-medium text-muted-foreground">Ususu Balance</CardTitle>
                <Users className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">0.00 GMD</p>
                <p className="text-xs text-muted-foreground mt-1">
                  <Link href="/members/finance/ususu" className="underline underline-offset-2 hover:text-emerald-600 transition-colors">
                    View Ususu group →
                  </Link>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Residency",      value: "In Progress", sub: "Step 3 of 6",     icon: Home },
            { label: "Properties",     value: "0",           sub: "Active listings", icon: Building2 },
            { label: "Marketplace",    value: "0",           sub: "Your listings",   icon: Store },
            { label: "Documents",      value: "2",           sub: "Under review",    icon: FileText },
          ].map((s) => (
            <Card key={s.label} className="hover:border-primary/40 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                <CardTitle className="text-xs font-medium text-muted-foreground">{s.label}</CardTitle>
                <s.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick actions + Activity */}
        <div className="grid md:grid-cols-5 gap-6">
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {QUICK_ACTIONS.map((a) => (
                <Link key={a.href} href={a.href}>
                  <Button variant="outline" className="w-full h-auto py-4 justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-1.5 rounded-md">
                        <a.icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-sm">{a.label}</p>
                        <p className="text-xs text-muted-foreground font-normal">{a.sub}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </Button>
                </Link>
              ))}
            </div>
            <Link href="/members/profile">
              <Button variant="ghost" size="sm" className="w-full gap-2 mt-1 text-muted-foreground">
                <ShieldCheck className="h-4 w-4" /> View your profile
              </Button>
            </Link>
          </div>

          <div className="md:col-span-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {ACTIVITY.map((a) => (
                  <div key={a.id} className="flex items-start gap-2.5">
                    <a.icon className={`h-4 w-4 shrink-0 mt-0.5 ${a.cls}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground leading-snug">{a.text}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{a.time}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
