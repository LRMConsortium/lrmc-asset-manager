import { cn } from "@/lib/utils"
import { Building2, MapPin, BedDouble, Bath, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Link } from "wouter"

export type PropertyType = "rental" | "land" | "commercial" | "construction"
export type PropertyStatus = "available" | "occupied" | "pending" | "off_market"

export interface PropertyCardData {
  id: string | number
  title: string
  location: string
  price: string
  priceLabel?: string
  type: PropertyType
  status: PropertyStatus
  bedrooms?: number
  bathrooms?: number
  description?: string
  href?: string
}

const STATUS_VARIANTS: Record<PropertyStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  available:  { label: "Available",  variant: "default" },
  occupied:   { label: "Occupied",   variant: "secondary" },
  pending:    { label: "Pending",    variant: "outline" },
  off_market: { label: "Off Market", variant: "destructive" },
}

const TYPE_LABELS: Record<PropertyType, string> = {
  rental:       "Rental",
  land:         "Land",
  commercial:   "Commercial",
  construction: "Under Construction",
}

interface PropertyCardProps {
  property: PropertyCardData
  className?: string
}

export function PropertyCard({ property, className }: PropertyCardProps) {
  const status = STATUS_VARIANTS[property.status]

  return (
    <div className={cn("rounded-xl border bg-card overflow-hidden hover:border-primary/40 transition-colors group", className)}>
      {/* Image placeholder */}
      <div className="h-36 bg-muted flex items-center justify-center relative">
        <Building2 className="h-10 w-10 text-muted-foreground/30" />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Badge variant="secondary" className="text-[10px]">{TYPE_LABELS[property.type]}</Badge>
          <Badge variant={status.variant} className="text-[10px]">{status.label}</Badge>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-sm leading-snug group-hover:text-primary transition-colors">{property.title}</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{property.location}</span>
        </div>

        {(property.bedrooms !== undefined || property.bathrooms !== undefined) && (
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {property.bedrooms !== undefined && (
              <span className="flex items-center gap-1"><BedDouble className="h-3 w-3" /> {property.bedrooms} bed</span>
            )}
            {property.bathrooms !== undefined && (
              <span className="flex items-center gap-1"><Bath className="h-3 w-3" /> {property.bathrooms} bath</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <div>
            <p className="font-bold text-sm text-foreground">{property.price}</p>
            {property.priceLabel && (
              <p className="text-[10px] text-muted-foreground">{property.priceLabel}</p>
            )}
          </div>
          {property.href && (
            <Link href={property.href}>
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
