import { Link, useLocation, Redirect } from "wouter"
import { 
  Building2, 
  Home, 
  Map, 
  Car, 
  Store, 
  GraduationCap, 
  Users, 
  Landmark, 
  AlertTriangle, 
  FileText, 
  MessageSquare, 
  Ticket, 
  Settings,
  LogOut,
  Menu,
  ShieldCheck,
  Hourglass,
  Package,
  ClipboardList,
} from "lucide-react"
import { useLogout, useGetCurrentUser, useGetMyMembership, getGetMyMembershipQueryKey } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useQueryClient } from "@tanstack/react-query"
import { useState, useRef, useEffect } from "react"
import { ChevronUp } from "lucide-react"

export type AppLayoutMode = "member" | "admin" | "hq" | "founder" | "public"

/* ── Per-mode design tokens ─────────────────────────────────────────────── */
const THEMES: Record<AppLayoutMode, {
  sidebarBg: string; sidebarBorder: string; headerBg: string;
  brandColor: string; brandMuted: string;
  navActive: string; navActiveText: string; navHover: string; navHoverText: string;
  navText: string; sectionLabel: string; userBg: string;
}> = {
  member: {
    sidebarBg: "bg-card", sidebarBorder: "border-r", headerBg: "bg-card",
    brandColor: "text-primary", brandMuted: "text-muted-foreground",
    navActive: "bg-primary text-primary-foreground shadow-sm",
    navActiveText: "text-primary-foreground",
    navHover: "hover:bg-muted hover:text-foreground",
    navHoverText: "group-hover:text-foreground",
    navText: "text-muted-foreground", sectionLabel: "text-muted-foreground/60",
    userBg: "bg-muted/20",
  },
  admin: {
    sidebarBg: "bg-slate-950", sidebarBorder: "border-r border-slate-800",
    headerBg: "bg-slate-950 border-b border-slate-800",
    brandColor: "text-amber-400", brandMuted: "text-slate-400",
    navActive: "bg-amber-500/15 text-amber-300",
    navActiveText: "text-amber-300",
    navHover: "hover:bg-slate-800 hover:text-slate-100",
    navHoverText: "group-hover:text-slate-100",
    navText: "text-slate-400", sectionLabel: "text-slate-600",
    userBg: "bg-slate-900/60",
  },
  /** HQ mode — institutional tier between admin and sovereign. Deep navy with
   *  gold accents; slightly more formal than the operational "admin" shell. */
  hq: {
    sidebarBg: "bg-[#080c14]", sidebarBorder: "border-r border-[#1a2035]",
    headerBg: "bg-[#080c14] border-b border-[#1a2035]",
    brandColor: "text-[#D4AF37]", brandMuted: "text-slate-500",
    navActive: "bg-[#D4AF37]/10 text-[#D4AF37]",
    navActiveText: "text-[#D4AF37]",
    navHover: "hover:bg-[#1a2035] hover:text-slate-200",
    navHoverText: "group-hover:text-slate-200",
    navText: "text-slate-500", sectionLabel: "text-slate-700",
    userBg: "bg-[#0d1220]/60",
  },
  /** Founder / sovereign mode — obsidian (#0A0A0A) background, true gold
   *  (#D4AF37) accents. Applied to the FCC and any sovereign-apex content. */
  founder: {
    sidebarBg: "bg-[#0A0A0A]", sidebarBorder: "border-r border-[#1F1F1F]",
    headerBg: "bg-[#0A0A0A] border-b border-[#1F1F1F]",
    brandColor: "text-[#D4AF37]", brandMuted: "text-[#888]",
    navActive: "bg-[#D4AF37]/12 text-[#D4AF37]",
    navActiveText: "text-[#D4AF37]",
    navHover: "hover:bg-[#1F1F1F] hover:text-[#F5F5F5]",
    navHoverText: "group-hover:text-[#F5F5F5]",
    navText: "text-[#666]", sectionLabel: "text-[#444]",
    userBg: "bg-[#111]/60",
  },
  public: {
    sidebarBg: "", sidebarBorder: "", headerBg: "bg-card border-b",
    brandColor: "text-primary", brandMuted: "text-muted-foreground",
    navActive: "", navActiveText: "", navHover: "", navHoverText: "",
    navText: "", sectionLabel: "", userBg: "",
  },
}

export function AppLayout({ children, mode = "member" }: { children: React.ReactNode; mode?: AppLayoutMode }) {
  const { data: user } = useGetCurrentUser()
  const logout = useLogout()
  const [location, setLocation] = useLocation()
  const queryClient = useQueryClient()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: membership, isLoading: membershipLoading } = useGetMyMembership({
    query: { queryKey: getGetMyMembershipQueryKey(), retry: false },
  })
  const theme = THEMES[mode]

  const [showScrollTop, setShowScrollTop] = useState(false)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const mainEl = mainRef.current
    if (!mainEl) return
    const handleScroll = () => {
      setShowScrollTop(mainEl.scrollTop > 300)
    }
    mainEl.addEventListener('scroll', handleScroll)
    return () => mainEl.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear()
        setLocation("/")
      }
    })
  }

  if (!user) return null

  const isAdmin = user.role === "admin" || user.role === "founder"

  // Members must pay the membership fee and pass KYC review before getting
  // full access to the member's area. The /memberships page itself is
  // always exempt so members can complete those steps.
  const onMembershipsPage = location === "/memberships"
  const needsPayment = !isAdmin && !membershipLoading && (!membership || membership.paymentStatus === "unpaid")
  const needsReview = !isAdmin && !membershipLoading && !!membership && membership.paymentStatus === "paid" && membership.kycStatus !== "approved"

  if (needsPayment && !onMembershipsPage) {
    return <Redirect href="/memberships" />
  }

  // Public mode: no sidebar, just a thin header wrapping children
  if (mode === "public") {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className={cn("flex items-center justify-between px-6 py-3", theme.headerBg)}>
          <div className="flex items-center gap-2">
            <ShieldCheck className={cn("h-5 w-5", theme.brandColor)} />
            <span className={cn("font-serif font-bold text-base tracking-tight", theme.brandColor)}>LRMC</span>
          </div>
        </header>
        <main className="flex-1 bg-background/50">
          <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </main>
      </div>
    )
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/memberships", label: "Memberships", icon: Users },
    // Members Portal
    { href: "/members", label: "Members Portal", icon: ShieldCheck, section: "Members Area" },
    { href: "/members/residency", label: "My Residency", icon: Home },
    { href: "/members/housing", label: "Housing", icon: Building2 },
    { href: "/members/marketplace", label: "Marketplace", icon: Store },
    { href: "/members/documents", label: "My Documents", icon: ClipboardList },
    { href: "/members/finance", label: "My Finances", icon: Landmark },
    { href: "/members/profile", label: "My Profile", icon: Settings },
    // Services
    { href: "/properties", label: "Properties", icon: Building2, section: "Services" },
    { href: "/land", label: "Land Registry", icon: Map },
    { href: "/construction", label: "Construction", icon: Home },
    { href: "/mobility", label: "Ususu Mobility", icon: Car },
    { href: "/assets", label: "Asset Manager", icon: Package },
    { href: "/youth-employment", label: "Youth Placement", icon: GraduationCap },
    ...(isAdmin ? [
      { href: "/prospecting", label: "Prospecting", icon: Users, section: "Admin" },
      { href: "/treasury", label: "Treasury", icon: Landmark },
      { href: "/risk", label: "Risk Management", icon: AlertTriangle },
      { href: "/settlements", label: "Settlements", icon: FileText },
    ] : []),
    { href: "/messages", label: "Messages", icon: MessageSquare, section: "Communication" },
    { href: "/tickets", label: "Tickets", icon: Ticket },
    { href: "/settings", label: "Account Settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className={cn("md:hidden flex items-center justify-between p-4", theme.headerBg)}>
        <div className="flex items-center gap-2">
          <ShieldCheck className={cn("h-6 w-6", theme.brandColor)} />
          <span className={cn("font-serif font-bold text-lg tracking-tight", theme.brandColor)}>LRMC</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <Menu className={cn("h-5 w-5", theme.navText)} />
        </Button>
      </header>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
        theme.sidebarBg, theme.sidebarBorder,
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className={cn("p-6 flex items-center gap-3", mode === "admin" ? "border-b border-slate-800" : "border-b border-border/50")}>
          <div className={cn("p-2 rounded-lg", mode === "admin" ? "bg-amber-500/10" : "bg-primary/10")}>
            <ShieldCheck className={cn("h-6 w-6", theme.brandColor)} />
          </div>
          <div>
            <h1 className={cn("font-serif font-bold text-xl tracking-tight leading-none", theme.brandColor)}>LRMC</h1>
            <p className={cn("text-[10px] uppercase tracking-wider font-semibold mt-1", theme.brandMuted)}>
              {mode === "admin" ? "Administration" : "Consortium"}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-none">
          {navItems.map((item) => (
            <div key={item.href}>
              {'section' in item && item.section && (
                <p className={cn("px-3 pt-4 pb-1 text-[10px] font-bold uppercase tracking-widest select-none", theme.sectionLabel)}>
                  {item.section}
                </p>
              )}
              <NavItem {...item} theme={theme} onClick={() => setSidebarOpen(false)} />
            </div>
          ))}
        </nav>

        <div className={cn("p-4", mode === "admin" ? "border-t border-slate-800 bg-slate-900/40" : "border-t border-border/50 bg-muted/20")}>
          <div className="flex items-center justify-between mb-4">
            <div className="overflow-hidden">
              <p className={cn("text-sm font-semibold truncate", mode === "admin" ? "text-slate-100" : "text-foreground")}>{user.fullName}</p>
              <p className={cn("text-xs capitalize", theme.brandMuted)}>{user.role}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className={cn("shrink-0 hover:text-destructive", theme.navText)}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden animate-in fade-in" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main ref={mainRef} className="flex-1 overflow-y-auto bg-background/50 relative">
        {showScrollTop && (
          <Button
            onClick={scrollToTop}
            size="icon"
            className="fixed bottom-6 right-6 z-50 h-10 w-10 rounded-full shadow-md bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <ChevronUp className="h-5 w-5" />
          </Button>
        )}
        <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {needsReview && !onMembershipsPage && (
            <div className="mb-6 flex items-center gap-3 rounded-lg border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-amber-900 dark:text-amber-200">
              <Hourglass className="h-5 w-5 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">Your account is under review</p>
                <p className="text-amber-800/80 dark:text-amber-200/80">
                  {membership?.kycStatus === "rejected"
                    ? "Your identity verification was rejected. Visit Memberships to resubmit."
                    : membership?.kycStatus === "pending"
                      ? "We're reviewing your identity verification. This area will unlock once it's approved."
                      : "Submit your identity verification on the Memberships page to unlock full access."}
                </p>
              </div>
            </div>
          )}
          <div className={needsReview && !onMembershipsPage ? "pointer-events-none opacity-40 select-none" : undefined}>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}

function NavItem({ href, label, icon: Icon, theme, onClick }: {
  href: string; label: string; icon: any;
  theme: (typeof THEMES)[AppLayoutMode]; onClick: () => void
}) {
  const [location] = useLocation()
  const isActive = location === href || location.startsWith(href + '/')

  return (
    <Link href={href} className={cn(
      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 group",
      isActive ? theme.navActive : cn(theme.navText, theme.navHover)
    )} onClick={onClick}>
      <Icon className={cn("h-4 w-4", isActive ? theme.navActiveText : cn(theme.navText, theme.navHoverText))} />
      {label}
    </Link>
  )
}
