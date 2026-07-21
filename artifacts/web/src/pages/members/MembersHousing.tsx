import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PropertyCard, type PropertyCardData } from "@/components/members/PropertyCard"
import { Building2, Plus } from "lucide-react"
import { Link } from "wouter"
import { useState } from "react"

const MY_PROPERTIES: PropertyCardData[] = [
  {
    id: 1,
    title: "2-Bedroom Apartment, Fajara",
    location: "Fajara, Banjul",
    price: "D 12,000",
    priceLabel: "per month",
    type: "rental",
    status: "available",
    bedrooms: 2,
    bathrooms: 1,
    href: "/properties",
  },
]

const MY_RENTALS: PropertyCardData[] = [
  {
    id: 2,
    title: "Studio Flat, Bakau",
    location: "Bakau, Banjul",
    price: "D 7,500",
    priceLabel: "per month",
    type: "rental",
    status: "occupied",
    bedrooms: 1,
    bathrooms: 1,
    href: "/properties",
  },
]

const TABS = ["My Properties", "My Rentals"] as const
type Tab = typeof TABS[number]

export default function MembersHousing() {
  const [tab, setTab] = useState<Tab>("My Properties")

  const items = tab === "My Properties" ? MY_PROPERTIES : MY_RENTALS

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold">Housing</h1>
            <p className="text-muted-foreground mt-1">Manage your property listings and active rentals.</p>
          </div>
          <Link href="/properties">
            <Button className="gap-2 shrink-0">
              <Plus className="h-4 w-4" /> Add Property
            </Button>
          </Link>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "My Listings",  value: MY_PROPERTIES.length.toString() },
            { label: "Active",        value: MY_PROPERTIES.filter(p => p.status === "available").length.toString() },
            { label: "My Rentals",    value: MY_RENTALS.length.toString() },
            { label: "Occupied",      value: MY_RENTALS.filter(p => p.status === "occupied").length.toString() },
          ].map(s => (
            <Card key={s.label} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </CardContent>
            </Card>
          ))}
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

        {/* Content */}
        {items.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
            {/* Add new card */}
            <Link href="/properties">
              <div className="rounded-xl border-2 border-dashed border-border hover:border-primary/40 transition-colors h-full min-h-[220px] flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer">
                <Building2 className="h-8 w-8 opacity-40" />
                <p className="text-sm font-medium">Add new listing</p>
              </div>
            </Link>
          </div>
        ) : (
          <Card className="py-16">
            <CardContent className="text-center">
              <Building2 className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="font-semibold">No {tab.toLowerCase()} yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                {tab === "My Properties"
                  ? "List a property to start earning rental income."
                  : "You haven't rented a property through LRMC yet."}
              </p>
              {tab === "My Properties" && (
                <Link href="/properties">
                  <Button className="mt-4 gap-2">
                    <Plus className="h-4 w-4" /> Add Property
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  )
}
