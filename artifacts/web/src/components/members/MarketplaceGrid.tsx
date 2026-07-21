import { cn } from "@/lib/utils"
import { Store, Tag, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Link } from "wouter"

export interface MarketplaceItem {
  id: string | number
  title: string
  category: string
  price: string
  seller: string
  condition?: "new" | "used" | "refurbished"
  href?: string
}

const CONDITION_VARIANTS = {
  new:         { label: "New",         cls: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" },
  used:        { label: "Used",        cls: "bg-muted text-muted-foreground border-border" },
  refurbished: { label: "Refurbished", cls: "bg-blue-500/10 text-blue-700 border-blue-500/20" },
}

interface MarketplaceGridProps {
  items: MarketplaceItem[]
  emptyMessage?: string
  className?: string
}

function MarketplaceItemCard({ item }: { item: MarketplaceItem }) {
  const cond = item.condition ? CONDITION_VARIANTS[item.condition] : null

  return (
    <div className="rounded-xl border bg-card overflow-hidden hover:border-primary/40 transition-colors group">
      {/* Thumbnail placeholder */}
      <div className="h-28 bg-muted flex items-center justify-center">
        <Store className="h-8 w-8 text-muted-foreground/30" />
      </div>

      <div className="p-3 space-y-1.5">
        <div className="flex items-start gap-1.5 justify-between">
          <h4 className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors line-clamp-2 flex-1">{item.title}</h4>
          {cond && (
            <span className={cn("shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border", cond.cls)}>
              {cond.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Tag className="h-3 w-3 shrink-0" />
          <span className="truncate">{item.category}</span>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <div>
            <p className="font-bold text-sm">{item.price}</p>
            <p className="text-[10px] text-muted-foreground">{item.seller}</p>
          </div>
          {item.href && (
            <Link href={item.href}>
              <Button variant="ghost" size="sm" className="h-7 px-2 gap-1 text-xs">
                View <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export function MarketplaceGrid({ items, emptyMessage = "No items found.", className }: MarketplaceGridProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-12 text-center">
        <Store className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4", className)}>
      {items.map((item) => (
        <MarketplaceItemCard key={item.id} item={item} />
      ))}
    </div>
  )
}
