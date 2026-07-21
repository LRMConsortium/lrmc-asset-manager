import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MarketplaceGrid, type MarketplaceItem } from "@/components/members/MarketplaceGrid"
import { Plus, Search } from "lucide-react"
import { Link } from "wouter"
import { useState } from "react"

const BROWSE_ITEMS: MarketplaceItem[] = [
  { id: 1, title: "Samsung Galaxy A54 — Excellent Condition",    category: "Electronics",    price: "D 14,500", seller: "Lamin Touray",   condition: "used",    href: "/marketplace" },
  { id: 2, title: "Office Chair — Ergonomic, Barely Used",       category: "Furniture",      price: "D 3,200",  seller: "Fatou Ceesay",  condition: "used",    href: "/marketplace" },
  { id: 3, title: "Brand New HP Laptop — 8GB RAM",               category: "Electronics",    price: "D 28,000", seller: "Omar Jobe",      condition: "new",     href: "/marketplace" },
  { id: 4, title: "Tailoring Services — Bespoke Clothing",       category: "Services",       price: "D 500+",   seller: "Adama Bah",     condition: undefined, href: "/marketplace" },
  { id: 5, title: "Refurbished Printer — Canon MG2500",          category: "Electronics",    price: "D 4,800",  seller: "Isatou Drammeh",condition: "refurbished", href: "/marketplace" },
  { id: 6, title: "Handmade Leather Bag — Local Craft",          category: "Fashion",        price: "D 1,200",  seller: "Bintou Sanyang", condition: "new",    href: "/marketplace" },
]

const MY_LISTINGS: MarketplaceItem[] = []

const CATEGORIES = ["All", "Electronics", "Furniture", "Services", "Fashion", "Other"]

const TABS = ["Browse", "My Listings"] as const
type Tab = typeof TABS[number]

export default function MembersMarketplace() {
  const [tab, setTab] = useState<Tab>("Browse")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")

  const filtered = BROWSE_ITEMS.filter((i) => {
    const matchSearch = i.title.toLowerCase().includes(search.toLowerCase()) || i.seller.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === "All" || i.category === category
    return matchSearch && matchCat
  })

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold">Marketplace</h1>
            <p className="text-muted-foreground mt-1">Browse goods and services from LRMC members.</p>
          </div>
          <Link href="/marketplace">
            <Button className="gap-2 shrink-0">
              <Plus className="h-4 w-4" /> List Item
            </Button>
          </Link>
        </div>

        {/* Tabs */}
        <div className="border-b border-border flex gap-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                tab === t
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "Browse" && (
          <>
            {/* Search + filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search items or sellers…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map((c) => (
                  <Button
                    key={c}
                    variant={category === c ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>

            <MarketplaceGrid
              items={filtered}
              emptyMessage="No items match your search. Try a different keyword or category."
            />
          </>
        )}

        {tab === "My Listings" && (
          MY_LISTINGS.length === 0 ? (
            <Card className="py-16">
              <CardContent className="text-center">
                <p className="font-semibold">No listings yet</p>
                <p className="text-sm text-muted-foreground mt-1">Create your first marketplace listing to reach LRMC members.</p>
                <Link href="/marketplace">
                  <Button className="mt-4 gap-2">
                    <Plus className="h-4 w-4" /> Create a Listing
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <MarketplaceGrid items={MY_LISTINGS} />
          )
        )}
      </div>
    </AppLayout>
  )
}
