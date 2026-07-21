import { PublicLayout } from "@/components/layout/PublicLayout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Link } from "wouter"
import {
  Building2, Store, Users, Info, Mail, ArrowRight, ShieldCheck, Home, Car,
} from "lucide-react"

const PORTAL_LINKS = [
  { href: "/public/marketplace", label: "Marketplace",   sub: "Browse member listings",          icon: Store },
  { href: "/public/membership",  label: "Join LRMC",    sub: "Membership tiers & benefits",     icon: Users },
  { href: "/public/about",       label: "About Us",     sub: "Who we are and what we stand for", icon: Info },
  { href: "/public/contact",     label: "Contact",      sub: "Get in touch with LRMC",           icon: Mail },
]

export default function PublicPortal() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 rounded-full px-3 py-1 mb-5">
              The LRMC Public Portal
            </span>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-foreground mb-5">
              Africa's consortium for property, mobility, and member services.
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-7">
              Everything you need to know about LRMC — and everything a new member
              needs to get started — is right here. Explore the portal or sign up to
              unlock the full members area.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Become a Member <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Portal hub */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-12">
        <h2 className="font-serif text-2xl font-bold mb-6">Explore the Portal</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PORTAL_LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              <Card className="hover:border-primary/40 transition-colors cursor-pointer h-full group">
                <CardContent className="p-5 flex flex-col gap-3 h-full">
                  <div className="bg-primary/10 p-2.5 rounded-lg w-fit group-hover:bg-primary/20 transition-colors">
                    <l.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{l.label}</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{l.sub}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors self-end" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* What LRMC is */}
      <section className="border-y border-border/60 bg-card">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 grid md:grid-cols-3 gap-8">
          {[
            { icon: Building2, title: "Property Management", body: "Verified listings, tenant matching, and professional rental management for property owners." },
            { icon: Car,        title: "Ususu Mobility",     body: "Fair-priced, LRMC-verified rides for travelers arriving at the airport or navigating the city." },
            { icon: Home,       title: "Residency Support",  body: "End-to-end residency workflows: host matching, agreement signing, and move-in coordination." },
          ].map((item) => (
            <div key={item.title} className="flex gap-4">
              <div className="bg-primary/10 p-2.5 rounded-lg h-fit shrink-0">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 text-center">
          <ShieldCheck className="h-9 w-9 mx-auto mb-4 opacity-90" />
          <h2 className="font-serif text-3xl font-bold mb-3">Ready to join?</h2>
          <p className="opacity-90 max-w-lg mx-auto mb-6 text-base leading-relaxed">
            Create your account, choose a membership tier, and unlock the full member portal
            — including residency workflows, the marketplace, and direct access to LRMC staff.
          </p>
          <Link href="/public/membership">
            <Button size="lg" variant="secondary" className="gap-2">
              View Membership Tiers <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </PublicLayout>
  )
}
