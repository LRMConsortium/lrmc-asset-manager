import { PublicLayout } from "@/components/layout/PublicLayout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Link } from "wouter"
import { CheckCircle2, ArrowRight, ShieldCheck, Users, Star } from "lucide-react"

const TIERS = [
  {
    id: "basic",
    label: "Basic",
    price: "Free",
    sub: "No annual fee",
    icon: Users,
    highlight: false,
    benefits: [
      "LRMC member ID & verified profile",
      "Access to the member portal",
      "Property marketplace browsing",
      "Ususu ride booking",
      "Support ticket system",
      "Basic document submission",
    ],
    cta: "Join for Free",
    href: "/register",
  },
  {
    id: "premium",
    label: "Premium",
    price: "D 5,000",
    sub: "per year",
    icon: Star,
    highlight: true,
    benefits: [
      "Everything in Basic",
      "Priority residency matching",
      "Faster KYC review (48 hrs)",
      "Marketplace listing (up to 10 items)",
      "Direct messaging with LRMC staff",
      "Property listing (up to 3 units)",
      "Priority support queue",
    ],
    cta: "Join Premium",
    href: "/register",
  },
  {
    id: "corporate",
    label: "Corporate",
    price: "D 20,000",
    sub: "per year",
    icon: ShieldCheck,
    highlight: false,
    benefits: [
      "Everything in Premium",
      "Unlimited property & marketplace listings",
      "Dedicated account manager",
      "Custom rental agreements",
      "Treasury & settlement access",
      "Youth employment placement tier",
      "Executive consortium representation",
    ],
    cta: "Apply Corporate",
    href: "/register",
  },
]

const HOW_IT_WORKS = [
  { step: "01", title: "Create an account",         body: "Register with your email. Verification is instant." },
  { step: "02", title: "Apply for membership",      body: "Choose your tier and submit a short application." },
  { step: "03", title: "Pay your membership fee",  body: "Pay via mobile money or card. Free tier requires no payment." },
  { step: "04", title: "Complete KYC",              body: "Submit a government-issued ID for identity verification." },
  { step: "05", title: "Access the member portal", body: "Once approved, the full members area is unlocked." },
]

export default function PublicMembership() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-14 text-center">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 rounded-full px-3 py-1 mb-5">
            LRMC Membership
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-4 max-w-2xl mx-auto">
            Join the consortium that has your back.
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-7 leading-relaxed">
            From a free basic account to full corporate membership, LRMC gives you
            a trusted institution behind every property transaction, residency, and
            marketplace listing.
          </p>
          <Link href="/register">
            <Button size="lg" className="gap-2">
              Get Started <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Tier cards */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-12">
        <h2 className="font-serif text-2xl font-bold text-center mb-8">Choose your membership tier</h2>
        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {TIERS.map((tier) => {
            const Icon = tier.icon
            return (
              <Card
                key={tier.id}
                className={`flex flex-col relative ${tier.highlight ? "border-primary shadow-md" : ""}`}
              >
                {tier.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-0.5 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardHeader className="pb-4 pt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`p-2 rounded-lg ${tier.highlight ? "bg-primary/15" : "bg-muted"}`}>
                      <Icon className={`h-5 w-5 ${tier.highlight ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <CardTitle className="font-serif text-xl">{tier.label}</CardTitle>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-foreground">{tier.price}</p>
                    <p className="text-sm text-muted-foreground">{tier.sub}</p>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col flex-1 gap-4">
                  <ul className="space-y-2 flex-1">
                    {tier.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={tier.href}>
                    <Button
                      className="w-full"
                      variant={tier.highlight ? "default" : "outline"}
                    >
                      {tier.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border/60 bg-muted/20">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
          <h2 className="font-serif text-2xl font-bold mb-8 text-center">How it works</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {HOW_IT_WORKS.map((s) => (
              <div key={s.step} className="flex flex-col gap-2">
                <p className="text-3xl font-serif font-bold text-primary/30">{s.step}</p>
                <h3 className="font-semibold text-sm">{s.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ strip */}
      <section className="max-w-4xl mx-auto px-4 md:px-8 py-12 space-y-4">
        <h2 className="font-serif text-2xl font-bold mb-6 text-center">Common questions</h2>
        {[
          { q: "Can I upgrade my tier later?",          a: "Yes — you can upgrade from Basic to Premium or Corporate at any time from the Memberships page inside the portal." },
          { q: "Is my identity information secure?",     a: "All KYC documents are reviewed only by LRMC staff and stored with encryption. They are never shared with third parties." },
          { q: "What payment methods are accepted?",    a: "We accept mobile money (Afrimoney, Wave) and card payments via our payment processor." },
          { q: "How long does KYC approval take?",      a: "Basic: up to 5 business days. Premium: 48 hours. Corporate: 24 hours with a dedicated reviewer." },
        ].map(({ q, a }) => (
          <details key={q} className="rounded-lg border bg-card p-4 group">
            <summary className="font-semibold text-sm cursor-pointer list-none flex items-center justify-between">
              {q}
              <span className="text-muted-foreground text-xs group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{a}</p>
          </details>
        ))}
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 text-center">
          <ShieldCheck className="h-9 w-9 mx-auto mb-4 opacity-90" />
          <h2 className="font-serif text-3xl font-bold mb-3">Ready to get started?</h2>
          <p className="opacity-90 max-w-lg mx-auto mb-6">
            Register in under two minutes. Choose Basic to start free, or go Premium for priority matching and faster KYC.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/register">
              <Button size="lg" variant="secondary" className="gap-2">
                Create Account <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
