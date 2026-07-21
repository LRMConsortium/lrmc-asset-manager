import { cn } from "@/lib/utils"
import { MembershipStatusBadge } from "./MembershipStatusBadge"
import { ShieldCheck } from "lucide-react"

interface MemberCardProps {
  fullName: string
  email: string
  memberId?: string | number
  role?: string
  membershipStatus?: string
  membershipTier?: string
  memberSince?: string
  className?: string
}

export function MemberCard({
  fullName,
  email,
  memberId,
  role = "member",
  membershipStatus = "active",
  membershipTier,
  memberSince,
  className,
}: MemberCardProps) {
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className={cn(
      "rounded-xl border bg-card p-5 flex items-start gap-4",
      className,
    )}>
      {/* Avatar */}
      <div className="shrink-0 h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
        <span className="text-primary font-serif font-bold text-xl">{initials}</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-foreground text-base truncate">{fullName}</h3>
          <MembershipStatusBadge status={membershipStatus} tier={membershipTier} size="sm" />
        </div>
        <p className="text-sm text-muted-foreground truncate mt-0.5">{email}</p>
        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
          {memberId && (
            <span className="font-mono">ID: {memberId}</span>
          )}
          <span className="capitalize flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" /> {role}
          </span>
          {memberSince && (
            <span>Member since {memberSince}</span>
          )}
        </div>
      </div>
    </div>
  )
}
