import { cn } from "@/lib/utils"
import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react"

export type TimelineStepStatus = "complete" | "current" | "pending" | "rejected"

export interface TimelineStep {
  id: string
  label: string
  description?: string
  status: TimelineStepStatus
  date?: string
}

interface ResidencyTimelineProps {
  steps: TimelineStep[]
  className?: string
}

const STEP_CONFIG: Record<TimelineStepStatus, { icon: typeof CheckCircle2; line: string; icon_cls: string; label_cls: string }> = {
  complete: { icon: CheckCircle2, line: "bg-primary",     icon_cls: "text-primary",              label_cls: "text-foreground" },
  current:  { icon: Clock,        line: "bg-border",      icon_cls: "text-amber-500",            label_cls: "text-foreground font-semibold" },
  pending:  { icon: Circle,       line: "bg-border",      icon_cls: "text-muted-foreground/40",  label_cls: "text-muted-foreground" },
  rejected: { icon: XCircle,      line: "bg-destructive", icon_cls: "text-destructive",          label_cls: "text-destructive" },
}

export function ResidencyTimeline({ steps, className }: ResidencyTimelineProps) {
  return (
    <ol className={cn("relative space-y-0", className)}>
      {steps.map((step, i) => {
        const cfg = STEP_CONFIG[step.status]
        const Icon = cfg.icon
        const isLast = i === steps.length - 1

        return (
          <li key={step.id} className="flex gap-3">
            {/* Spine */}
            <div className="flex flex-col items-center">
              <div className={cn("flex items-center justify-center h-7 w-7 rounded-full border-2 bg-background shrink-0", step.status === "complete" ? "border-primary" : step.status === "rejected" ? "border-destructive" : "border-border")}>
                <Icon className={cn("h-4 w-4", cfg.icon_cls)} />
              </div>
              {!isLast && (
                <div className={cn("w-0.5 flex-1 my-1 min-h-[1.5rem]", cfg.line)} />
              )}
            </div>

            {/* Content */}
            <div className="pb-6 pt-0.5 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={cn("text-sm", cfg.label_cls)}>{step.label}</p>
                {step.date && (
                  <span className="text-xs text-muted-foreground shrink-0">{step.date}</span>
                )}
              </div>
              {step.description && (
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.description}</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Default LRMC residency steps */
export const DEFAULT_RESIDENCY_STEPS: TimelineStep[] = [
  { id: "application",  label: "Application submitted",  description: "Initial membership and residency application received.", status: "complete" },
  { id: "host_match",   label: "Host matched",            description: "A verified host has been identified for your residency.", status: "complete" },
  { id: "agreement",    label: "Agreement signed",        description: "Rental agreement executed between tenant and host.", status: "current",  date: "In progress" },
  { id: "kyc",          label: "Identity verified",       description: "KYC review completed by LRMC staff.", status: "pending" },
  { id: "confirmed",    label: "Residency confirmed",     description: "Full residency status granted.", status: "pending" },
  { id: "active",       label: "Active residency",        description: "You are an active LRMC resident.", status: "pending" },
]
