import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useGetCurrentUser } from "@workspace/api-client-react"
import { MemberCard } from "@/components/members/MemberCard"
import { MembershipStatusBadge } from "@/components/members/MembershipStatusBadge"
import { Link } from "wouter"
import { Settings, ShieldCheck, Bell, Lock } from "lucide-react"

export default function MembersProfile() {
  const { data: user } = useGetCurrentUser()

  if (!user) return null

  const memberSince = new Date().getFullYear().toString()

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-serif font-bold">My Profile</h1>
          <p className="text-muted-foreground mt-1">View and update your member information.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left: identity card + membership */}
          <div className="space-y-4">
            <MemberCard
              fullName={user.fullName ?? "LRMC Member"}
              email={user.email}
              memberId={user.id}
              role={user.role}
              membershipStatus="active"
              membershipTier="basic"
              memberSince={memberSince}
            />

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" /> Membership
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Status</p>
                  <MembershipStatusBadge status="active" tier="basic" size="sm" />
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Tier</p>
                  <p className="text-sm font-semibold capitalize">Basic</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Member Since</p>
                  <p className="text-sm font-semibold">{memberSince}</p>
                </div>
                <Link href="/memberships">
                  <Button variant="outline" size="sm" className="w-full mt-1">
                    Manage Membership
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Quick Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { href: "/settings",  label: "Account Settings", icon: Settings },
                  { href: "/tickets",   label: "Support Tickets",  icon: Bell },
                  { href: "/settings",  label: "Change Password",  icon: Lock },
                ].map((l) => (
                  <Link key={l.href + l.label} href={l.href}>
                    <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground">
                      <l.icon className="h-3.5 w-3.5" /> {l.label}
                    </Button>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right: edit form */}
          <Card className="md:col-span-2">
            <CardHeader className="pb-4">
              <CardTitle className="font-serif">Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                className="space-y-5"
                onSubmit={(e) => e.preventDefault()}
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input defaultValue={user.fullName ?? ""} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Email Address</label>
                    <Input defaultValue={user.email} type="email" disabled className="bg-muted/40" />
                    <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Phone</label>
                    <Input defaultValue={user.phone ?? ""} placeholder="+220 000 0000" type="tel" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Role</label>
                    <Input value={user.role ?? "member"} disabled className="bg-muted/40 capitalize" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Bio / Notes</label>
                  <textarea
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-[80px] resize-y"
                    placeholder="Tell LRMC a little about yourself…"
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <Button type="submit">Save Changes</Button>
                  <Button type="button" variant="ghost" className="text-muted-foreground">Cancel</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
