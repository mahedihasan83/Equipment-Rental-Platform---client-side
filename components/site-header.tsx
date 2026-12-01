"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { ActionButton, ActionLink } from "@/components/ui/action"
import { Avatar } from "@/components/ui/avatar"
import { NAV_LINKS } from "@/lib/constants"
import { dashboardNav, roleLabel } from "@/lib/nav"
import { useAuth } from "@/lib/auth-provider"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, status, logout } = useAuth()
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
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  function handleLogout() {
    logout()
    setMenuOpen(false)
    setMobileOpen(false)
    toast.success("You have been signed out")
    router.push("/")
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  const authReady = status !== "loading"

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-4 lg:h-[4.6rem]">
        <Link href="/" aria-label="RigRent home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[0.86rem] font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {!authReady ? (
            <span className="h-9 w-32 animate-pulse rounded-full bg-muted" />
          ) : user ? (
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
                <span className="max-w-28 truncate text-[0.82rem] font-semibold">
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
                    className="absolute top-[calc(100%+0.6rem)] right-0 w-64 overflow-hidden rounded-2xl border border-border bg-popover p-2 shadow-2xl"
                  >
                    <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                      <Avatar src={user.photoURL} name={user.name} className="size-9" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <p className="px-3 pt-3 pb-1 font-mono text-[0.58rem] tracking-[0.16em] text-muted-foreground uppercase">
                      {roleLabel[user.role]}
                    </p>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-muted"
                    >
                      <LayoutDashboard className="size-4 text-muted-foreground" />
                      Dashboard
                    </Link>
                    {dashboardNav[user.role].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 pl-9 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    ))}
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
          ) : (
            <>
              <ActionLink href="/login" variant="ghost" size="sm">
                Log in
              </ActionLink>
              <ActionLink href="/register" size="sm" className="px-5">
                Get started
                <ArrowUpRight />
              </ActionLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="grid size-9 place-items-center rounded-full border border-border bg-card"
          >
            <Menu className="size-4.5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-background p-5 lg:hidden"
            >
              <div className="flex items-center justify-between">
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

              <nav className="mt-8 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-xl px-3 py-3 font-display text-xl font-medium tracking-tight transition hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto space-y-3 border-t border-border pt-5">
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-3 rounded-xl bg-muted/70 p-3"
                    >
                      <Avatar src={user.photoURL} name={user.name} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {roleLabel[user.role]}
                        </p>
                      </div>
                    </Link>
                    <ActionLink href="/dashboard" className="w-full">
                      Go to dashboard
                    </ActionLink>
                    <ActionButton
                      variant="danger"
                      className="w-full"
                      onClick={handleLogout}
                    >
                      Sign out
                    </ActionButton>
                  </>
                ) : (
                  <>
                    <ActionLink href="/login" variant="outline" className="w-full">
                      Log in
                    </ActionLink>
                    <ActionLink href="/register" className="w-full">
                      Create free account
                    </ActionLink>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
