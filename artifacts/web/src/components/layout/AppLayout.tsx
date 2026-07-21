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

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: user } = useGetCurrentUser()
  const logout = useLogout()
  const [location, setLocation] = useLocation()
  const queryClient = useQueryClient()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: membership, isLoading: membershipLoading } = useGetMyMembership({
    query: { queryKey: getGetMyMembershipQueryKey(), retry: false },
  })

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

  const isAdmin = user.role === "admin"

  // Members must pay the membership fee and pass KYC review before getting
  // full access to the member's area. The /memberships page itself is
  // always exempt so members can complete those steps.
  const onMembershipsPage = location === "/memberships"
  const needsPayment = !isAdmin && !membershipLoading && (!membership || membership.paymentStatus === "unpaid")
  const needsReview = !isAdmin && !membershipLoading && !!membership && membership.paymentStatus === "paid" && membership.kycStatus !== "approved"

  if (needsPayment && !onMembershipsPage) {
    return <Redirect href="/memberships" />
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
      <header className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <span className="font-serif font-bold text-lg tracking-tight text-primary">LRMC</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <Menu className="h-5 w-5" />
        </Button>
      </header>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r flex flex-col transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-border/50">
          <div className="bg-primary/10 p-2 rounded-lg">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-xl tracking-tight text-primary leading-none">LRMC</h1>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mt-1">Consortium</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-none">
          {navItems.map((item) => (
            <div key={item.href}>
              {'section' in item && item.section && (
                <p className="px-3 pt-4 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 select-none">
                  {item.section}
                </p>
              )}
              <NavItem {...item} onClick={() => setSidebarOpen(false)} />
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-border/50 bg-muted/20">
          <div className="flex items-center justify-between mb-4">
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate text-foreground">{user.fullName}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="shrink-0 text-muted-foreground hover:text-destructive">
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

function NavItem({ href, label, icon: Icon, onClick }: { href: string, label: string, icon: any, onClick: () => void }) {
  const [location] = useLocation()
  const isActive = location === href || location.startsWith(href + '/')

  return (
    <Link href={href} className={cn(
      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 group",
      isActive 
        ? "bg-primary text-primary-foreground shadow-sm" 
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )} onClick={onClick}>
      <Icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
      {label}
    </Link>
  )
}
