import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ResidencyTimeline, DEFAULT_RESIDENCY_STEPS } from "@/components/members/ResidencyTimeline"
import { Home, MapPin, User, Phone, MessageSquare, RefreshCcw } from "lucide-react"
import { Link } from "wouter"

export default function MembersResidency() {
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">My Residency</h1>
          <p className="text-muted-foreground mt-1">Track your residency application, host details, and agreement status.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Timeline */}
          <Card className="md:col-span-2">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Residency Progress</CardTitle>
                <Badge variant="secondary" className="text-xs">Step 3 of 6</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ResidencyTimeline steps={DEFAULT_RESIDENCY_STEPS} />
            </CardContent>
          </Card>

          {/* Host details */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" /> Matched Host
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Host Name</p>
                  <p className="font-semibold mt-0.5">Amadou Jallow</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Contact</p>
                  <p className="flex items-center gap-1.5 text-sm mt-0.5">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground" /> +220 777 1234
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Status</p>
                  <Badge variant="default" className="mt-1">Verified Host</Badge>
                </div>
                <Link href="/messages">
                  <Button size="sm" variant="outline" className="w-full gap-2">
                    <MessageSquare className="h-3.5 w-3.5" /> Message Host
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Home className="h-4 w-4 text-primary" /> Property
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Address</p>
                  <p className="text-sm mt-0.5 flex items-start gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                    Kairaba Avenue, Fajara, The Gambia
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Type</p>
                  <p className="text-sm mt-0.5">2-bedroom apartment</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Monthly Rent</p>
                  <p className="font-semibold mt-0.5">D 12,000 / month</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Actions */}
        <Card className="bg-muted/30">
          <CardContent className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm">Rental agreement ready to sign</p>
              <p className="text-xs text-muted-foreground mt-0.5">Review and execute your LRMC-managed rental agreement to proceed.</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link href="/members/documents">
                <Button size="sm" className="gap-1.5">
                  <Home className="h-3.5 w-3.5" /> Review Agreement
                </Button>
              </Link>
              <Link href="/tickets">
                <Button size="sm" variant="outline" className="gap-1.5">
                  <RefreshCcw className="h-3.5 w-3.5" /> Request Change
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
