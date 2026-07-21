import { PublicLayout } from "@/components/layout/PublicLayout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Link } from "wouter"
import { Store, Tag, ArrowRight, ShieldCheck, Lock } from "lucide-react"

const PREVIEW_ITEMS = [
  { id: 1, title: "Samsung Galaxy A54",       category: "Electronics", price: "D 14,500", seller: "Lamin Touray",    condition: "Used" },
  { id: 2, title: "Ergonomic Office Chair",    category: "Furniture",   price: "D 3,200",  seller: "Fatou Ceesay",   condition: "Used" },
  { id: 3, title: "HP Laptop 8GB RAM",         category: "Electronics", price: "D 28,000", seller: "Omar Jobe",       condition: "New" },
  { id: 4, title: "Tailoring Services",        category: "Services",    price: "D 500+",   seller: "Adama Bah",       condition: null },
  { id: 5, title: "Canon Printer MG2500",      category: "Electronics", price: "D 4,800",  seller: "Isatou Drammeh",  condition: "Refurbished" },
  { id: 6, title: "Handmade Leather Bag",      category: "Fashion",     price: "D 1,200",  seller: "Bintou Sanyang",  condition: "New" },
]

const CATEGORIES = ["Electronics", "Furniture", "Services", "Fashion", "Land", "Construction"]

export default function PublicMarketplacePreview() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="max-w-xl">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 rounded-full px-3 py-1 mb-4">
                LRMC Marketplace
              </span>
              <h1 className="font-serif text-4xl font-bold leading-tight mb-3">
                Goods, services, and listings from LRMC members.
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                A trusted marketplace where every seller is a verified LRMC member.
                Browse publicly — or sign up to buy, list, and connect directly.
              </p>
            </div>
            <div className="flex gap-3 shrink-0 flex-wrap">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Join to List <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-border/60 bg-muted/20">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 flex gap-2 overflow-x-auto scrollbar-none">
          {CATEGORIES.map((c) => (
            <span key={c} className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border bg-background hover:bg-primary/5 hover:border-primary/30 transition-colors cursor-default">
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* Preview grid */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl font-bold">Recent Listings</h2>
          <p className="text-sm text-muted-foreground">Showing {PREVIEW_ITEMS.length} of 240+ items</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PREVIEW_ITEMS.map((item) => (
            <Card key={item.id} className="overflow-hidden hover:border-primary/40 transition-colors group">
              {/* Thumbnail */}
              <div className="h-32 bg-muted flex items-center justify-center relative">
                <Store className="h-8 w-8 text-muted-foreground/30" />
                {item.condition && (
                  <span className="absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-background/80 border">
                    {item.condition}
                  </span>
                )}
              </div>

              <CardContent className="p-4 space-y-2">
                <h3 className="text-sm font-semibold group-hover:text-primary transition-colors line-clamp-1">{item.title}</h3>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Tag className="h-3 w-3" /> {item.category}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm">{item.price}</p>
                    <p className="text-[10px] text-muted-foreground">{item.seller}</p>
                  </div>
                  {/* Blur the action for public viewers */}
                  <Link href="/register">
                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                      <Lock className="h-3 w-3" /> Members only
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Unlock CTA */}
        <div className="mt-10 rounded-xl border bg-primary/5 border-primary/20 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="bg-primary/10 p-3 rounded-full shrink-0">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="font-semibold text-lg">Unlock the full marketplace</h3>
            <p className="text-sm text-muted-foreground mt-1">
              LRMC members can contact sellers directly, list their own items, and access
              240+ listings across property, electronics, services, and more.
            </p>
          </div>
          <div className="flex gap-3 shrink-0 flex-wrap justify-center">
            <Link href="/register">
              <Button className="gap-2">Join LRMC <ArrowRight className="h-4 w-4" /></Button>
            </Link>
            <Link href="/login">
              <Button variant="outline">Sign In</Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
