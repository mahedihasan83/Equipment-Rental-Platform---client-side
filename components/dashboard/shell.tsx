"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUpRight,
  CalendarCheck,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  ShieldCheck,
  Store,
  Truck,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { ActionButton } from "@/components/ui/action"
import { Avatar } from "@/components/ui/avatar"
import { PageLoader } from "@/components/ui/spinner"
import { useAuth, useRequireAuth } from "@/lib/auth-provider"
import { dashboardNav, roleLabel, type DashboardLink } from "@/lib/nav"
import { cn } from "@/lib/utils"

const icons: Record<DashboardLink["icon"], LucideIcon> = {
  dashboard: LayoutDashboard,
  bookings: CalendarCheck,
  heart: Heart,
  user: User,
  plus: Plus,
  package: Package,
  rentals: Truck,
  users: Users,
  shield: ShieldCheck,
  wallet: Wallet,
}

const overview: DashboardLink = {
  label: "Overview",
  href: "/dashboard",
  icon: "dashboard",
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { status } = useRequireAuth()
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setMobileOpen(false)
    setMenuOpen(false)
  }, [pathname])

  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileOpen])

  React.useEffect(() => {
    function onClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  if (status === "loading") {
    return <PageLoader label="Loading your dashboard" />
  }

  if (!user) {
    return <PageLoader label="Redirecting to sign in" />
  }

  const links = [overview, ...dashboardNav[user.role]]
  const current = links
    .slice()
    .sort((a, b) => b.href.length - a.href.length)
    .find((link) =>
      link.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(link.href),
    )

  function handleLogout() {
    logout()
    toast.success("You have been signed out")
    router.push("/")
  }

  return (
    <div className="flex min-h-svh bg-muted/30">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r border-border bg-background lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Link href="/" aria-label="RigRent home">
            <Logo />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-3" aria-label="Dashboard">
          <p className="px-3 pt-3 pb-2 font-mono text-[0.55rem] tracking-[0.18em] text-muted-foreground uppercase">
            {roleLabel[user.role]} workspace
          </p>
          {links.map((link) => (
            <SidebarLink
              key={link.href}
              link={link}
              active={
                link.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(link.href)
              }
            />
          ))}

          <div className="mt-6 border-t border-border pt-4">
            <p className="px-3 pb-2 font-mono text-[0.55rem] tracking-[0.18em] text-muted-foreground uppercase">
              Marketplace
            </p>
            <SidebarLink
              link={{ label: "Browse equipment", href: "/equipment", icon: "rentals" }}
              active={false}
            />
            <SidebarLink
              link={{ label: "Back to site", href: "/", icon: "dashboard" }}
              active={false}
            />
          </div>
        </nav>

        <div className="m-3 rounded-2xl border border-border bg-card p-4">
          <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="size-4" />
          </span>
          <p className="mt-3 text-[0.78rem] font-semibold">JWT secured</p>
          <p className="mt-1 text-[0.66rem] leading-relaxed text-muted-foreground">
            Every dashboard request carries your access token.
          </p>
          <Link
            href="/equipment"
            className="mt-3 inline-flex items-center gap-1 text-[0.68rem] font-semibold text-primary hover:underline"
          >
            Rent something
            <ArrowUpRight className="size-3" />
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="grid size-9 place-items-center rounded-full border border-border bg-card lg:hidden"
            >
              <Menu className="size-4.5" />
            </button>
            <div className="min-w-0">
              <p className="font-mono text-[0.54rem] tracking-[0.16em] text-muted-foreground uppercase">
                Dashboard
              </p>
              <p className="truncate font-display text-[0.95rem] font-semibold">
                {current?.label ?? "Overview"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-2.5 pl-1 transition hover:border-foreground/20"
              >
                <Avatar
                  src={user.photoURL}
                  name={user.name}
                  className="size-8 text-[0.6rem]"
                />
                <span className="hidden max-w-28 truncate text-[0.8rem] font-semibold sm:block">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-muted-foreground transition-transform",
                    menuOpen && "rotate-180",
                  )}
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-[calc(100%+0.6rem)] right-0 w-60 overflow-hidden rounded-2xl border border-border bg-popover p-2 shadow-2xl"
                  >
                    <div className="rounded-xl bg-muted/60 p-3">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-[0.68rem] text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition hover:bg-muted"
                    >
                      <User className="size-4 text-muted-foreground" />
                      My profile
                    </Link>
                    <Link
                      href="/"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition hover:bg-muted"
                    >
                      <Store className="size-4 text-muted-foreground" />
                      Marketplace
                    </Link>
                    <div className="my-1.5 h-px bg-border" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10"
                    >
                      <LogOut className="size-4" />
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[82%] max-w-xs flex-col bg-background lg:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-5">
                <Logo />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="grid size-9 place-items-center rounded-full border border-border"
                >
                  <X className="size-4.5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3">
                {links.map((link) => (
                  <SidebarLink
                    key={link.href}
                    link={link}
                    active={
                      link.href === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname.startsWith(link.href)
                    }
                  />
                ))}
                <div className="mt-4 border-t border-border pt-3">
                  <SidebarLink
                    link={{ label: "Browse equipment", href: "/equipment", icon: "rentals" }}
                    active={false}
                  />
                </div>
              </nav>
              <div className="border-t border-border p-4">
                <ActionButton
                  variant="danger"
                  className="w-full"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                  Sign out
                </ActionButton>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function SidebarLink({
  link,
  active,
}: {
  link: Pick<DashboardLink, "label" | "href" | "icon">
  active: boolean
}) {
  const Icon = icons[link.icon]
  return (
    <Link
      href={link.href}
      className={cn(
        "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.82rem] font-medium transition",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-4" />
      {link.label}
    </Link>
  )
}
