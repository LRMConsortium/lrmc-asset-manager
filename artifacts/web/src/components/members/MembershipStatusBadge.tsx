import { cn } from "@/lib/utils"
import { ShieldCheck, ShieldAlert, Clock, ShieldOff } from "lucide-react"

type Status = "active" | "pending" | "suspended" | "none" | string
type Tier = "basic" | "premium" | "corporate" | string

interface MembershipStatusBadgeProps {
  status: Status
  tier?: Tier
  size?: "sm" | "md" | "lg"
  className?: string
}

const STATUS_CONFIG: Record<string, { label: string; icon: typeof ShieldCheck; colors: string }> = {
  active:    { label: "Active",    icon: ShieldCheck, colors: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" },
  pending:   { label: "Pending",   icon: Clock,       colors: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30" },
  suspended: { label: "Suspended", icon: ShieldAlert, colors: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30" },
  none:      { label: "No Membership", icon: ShieldOff, colors: "bg-muted text-muted-foreground border-border" },
}

const TIER_LABELS: Record<string, string> = {
  basic: "Basic",
  premium: "Premium",
  corporate: "Corporate",
}

const SIZE_CLASSES = {
  sm: "px-2 py-0.5 text-xs gap-1",
  md: "px-3 py-1 text-sm gap-1.5",
  lg: "px-4 py-1.5 text-base gap-2",
}

const ICON_SIZES = { sm: "h-3 w-3", md: "h-3.5 w-3.5", lg: "h-4 w-4" }

export function MembershipStatusBadge({ status, tier, size = "md", className }: MembershipStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.none
  const Icon = config.icon

  return (
    <span className={cn(
      "inline-flex items-center font-semibold rounded-full border",
      SIZE_CLASSES[size],
      config.colors,
      className,
    )}>
      <Icon className={ICON_SIZES[size]} />
      {config.label}
      {tier && TIER_LABELS[tier] && (
        <span className="opacity-60 font-normal">· {TIER_LABELS[tier]}</span>
      )}
    </span>
  )
}
