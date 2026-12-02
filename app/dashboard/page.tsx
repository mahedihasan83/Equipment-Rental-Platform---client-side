"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  CalendarCheck,
  CircleDollarSign,
  Clock3,
  Heart,
  Package,
  PackagePlus,
  ShieldCheck,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react"

import {
  BookingsRevenueChart,
  CategoryBarChart,
  StatusPieChart,
  TopEquipmentChart,
  TrendAreaChart,
} from "@/components/dashboard/charts"
import { DashboardCard, PageHeader, StatCard } from "@/components/dashboard/page-header"
import { BookingsTable } from "@/components/dashboard/bookings-table"
import { EmptyState } from "@/components/empty-state"
import { ActionLink } from "@/components/ui/action"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import { formatCurrency, formatDate } from "@/lib/format"
import type {
  AdminAnalytics,
  Booking,
  Equipment,
  OwnerAnalytics,
} from "@/lib/types"

export default function DashboardPage() {
  const { user } = useAuth()
  if (!user) return <OverviewSkeleton />

  if (user.role === "admin") return <AdminOverview name={user.name} />
  if (user.role === "owner") return <OwnerOverview name={user.name} />
  return <CustomerOverview name={user.name} />
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function CustomerOverview({ name }: { name: string }) {
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [favorites, setFavorites] = React.useState<Equipment[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    Promise.allSettled([api.bookings.my(), api.favorites.list()]).then(
      ([bookingResult, favoriteResult]) => {
        if (cancelled) return
        if (bookingResult.status === "fulfilled") {
          setBookings(bookingResult.value.data)
        }
        if (favoriteResult.status === "fulfilled") {
          setFavorites(favoriteResult.value.data)
        }
        setLoading(false)
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <OverviewSkeleton />

  const active = bookings.filter((booking) =>
    ["pending", "confirmed", "ongoing"].includes(booking.bookingStatus),
  )
  const completed = bookings.filter(
    (booking) => booking.bookingStatus === "completed",
  )
  const spent = bookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce((total, booking) => total + booking.totalAmount, 0)
  const recent = bookings.slice(0, 5)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${greeting()}, ${name.split(" ")[0]}`}
        title="Here’s what’s happening with your rentals."
        description="Track active bookings, settle unpaid invoices and keep your favourite gear within reach."
        action={
          <ActionLink href="/equipment" size="sm">
            Browse equipment
            <ArrowUpRight />
          </ActionLink>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total rentals"
          value={bookings.length}
          hint={`${active.length} currently active`}
          icon={CalendarCheck}
        />
        <StatCard
          label="Active bookings"
          value={active.length}
          hint="Pending, confirmed or ongoing"
          icon={Clock3}
          tone="signal"
        />
        <StatCard
          label="Completed"
          value={completed.length}
          hint="Returned and closed"
          icon={Truck}
          tone="emerald"
        />
        <StatCard
          label="Total spent"
          value={formatCurrency(spent)}
          hint="Paid through Stripe"
          icon={Wallet}
          tone="sky"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <DashboardCard
          title="Recent rentals"
          description="Your five most recent booking requests."
          action={
            <Link
              href="/dashboard/rentals"
              className="text-[0.7rem] font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          }
          className="min-w-0"
        >
          {recent.length > 0 ? (
            <div className="-mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
              <BookingsTable bookings={recent} perspective="customer" />
            </div>
          ) : (
            <EmptyState
              icon={CalendarCheck}
              title="No rentals yet"
              description="When you book equipment it will show up here with pickup details and receipts."
              action={{ label: "Find equipment", href: "/equipment" }}
            />
          )}
        </DashboardCard>

        <div className="space-y-4">
          <DashboardCard title="Quick actions">
            <div className="grid gap-2">
              <QuickAction
                href="/equipment"
                icon={Package}
                title="Browse new listings"
                description="240 machines added this week"
              />
              <QuickAction
                href="/dashboard/favorites"
                icon={Heart}
                title={`${favorites.length} saved favourites`}
                description="Pick up where you left off"
              />
              <QuickAction
                href="/dashboard/profile"
                icon={ShieldCheck}
                title="Complete your profile"
                description="Phone and address speed up checkout"
              />
            </div>
          </DashboardCard>

          <DashboardCard
            title="Upcoming handover"
            description="Next confirmed booking"
          >
            {active[0] ? (
              <div>
                <p className="text-[0.82rem] font-semibold">
                  {active[0].equipment.name}
                </p>
                <p className="mt-1 text-[0.68rem] text-muted-foreground">
                  {formatDate(active[0].startDate)} · {active[0].owner.name}
                </p>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2">
                  <span className="text-[0.66rem] text-muted-foreground">
                    Booking status
                  </span>
                  <span className="text-[0.7rem] font-semibold capitalize">
                    {active[0].bookingStatus}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[0.75rem] text-muted-foreground">
                Nothing scheduled. Book something and your next handover appears
                here.
              </p>
            )}
          </DashboardCard>
        </div>
      </div>
    </div>
  )
}

function OwnerOverview({ name }: { name: string }) {
  const [analytics, setAnalytics] = React.useState<OwnerAnalytics | null>(null)
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    Promise.allSettled([api.analytics.owner(), api.bookings.owner()]).then(
      ([analyticsResult, bookingResult]) => {
        if (cancelled) return
        if (analyticsResult.status === "fulfilled") {
          setAnalytics(analyticsResult.value)
        }
        if (bookingResult.status === "fulfilled") {
          setBookings(bookingResult.value.data)
        }
        setLoading(false)
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  if (loading || !analytics) return <OverviewSkeleton />

  const pending = bookings.filter(
    (booking) => booking.bookingStatus === "pending",
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${greeting()}, ${name.split(" ")[0]}`}
        title="Your fleet, bookings and earnings at a glance."
        description="Approve requests quickly, keep inventory accurate and watch your rental income grow."
        action={
          <ActionLink href="/dashboard/add-equipment" size="sm">
            <PackagePlus className="size-4" />
            Add equipment
          </ActionLink>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Listings"
          value={analytics.totals.equipment}
          hint={`${analytics.totals.approvedEquipment} approved · ${analytics.totals.pendingEquipment} pending`}
          icon={Package}
        />
        <StatCard
          label="Bookings"
          value={analytics.totals.bookings}
          hint={`${pending.length} awaiting your approval`}
          icon={CalendarCheck}
          tone="signal"
        />
        <StatCard
          label="Active rentals"
          value={analytics.totals.activeRentals}
          hint={`${analytics.totals.completedRentals} completed all time`}
          icon={Truck}
          tone="sky"
        />
        <StatCard
          label="Earnings"
          value={formatCurrency(analytics.totals.earnings)}
          hint="Paid rental revenue"
          icon={CircleDollarSign}
          tone="emerald"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <DashboardCard
          title="Earnings trend"
          description="Monthly earnings from paid bookings."
        >
          <TrendAreaChart
            data={analytics.monthly.map((row) => ({
              month: row.month,
              earnings: row.earnings,
            }))}
            dataKey="earnings"
            label="Earnings"
            prefix="$"
          />
        </DashboardCard>

        <DashboardCard title="Booking status" description="All-time split.">
          <StatusPieChart data={analytics.bookingStatus} />
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {analytics.bookingStatus.map((row) => (
              <span
                key={row.name}
                className="flex items-center justify-between rounded-lg bg-muted/50 px-2 py-1 text-[0.62rem] capitalize"
              >
                {row.name}
                <strong>{row.value}</strong>
              </span>
            ))}
          </div>
        </DashboardCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.3fr]">
        <DashboardCard
          title="Top equipment"
          description="Most rented listings."
        >
          {analytics.topEquipment.length > 0 ? (
            <>
              <TopEquipmentChart data={analytics.topEquipment} />
              <ul className="mt-3 space-y-1.5">
                {analytics.topEquipment.slice(0, 3).map((row, index) => (
                  <li
                    key={row.name}
                    className="flex items-center justify-between gap-2 text-[0.68rem]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="grid size-4 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-[0.55rem] text-primary">
                        {index + 1}
                      </span>
                      <span className="truncate">{row.name}</span>
                    </span>
                    <span className="shrink-0 font-semibold">
                      {formatCurrency(row.earnings)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-[0.75rem] text-muted-foreground">
              Add your first listing to see performance data.
            </p>
          )}
        </DashboardCard>

        <DashboardCard
          title="Pending requests"
          description="Approve or decline from Equipment Rentals."
          action={
            <Link
              href="/dashboard/owner-rentals"
              className="text-[0.7rem] font-semibold text-primary hover:underline"
            >
              Manage
            </Link>
          }
          className="min-w-0"
        >
          {pending.length > 0 ? (
            <div className="-mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
              <BookingsTable
                bookings={pending.slice(0, 3)}
                perspective="owner"
              />
            </div>
          ) : (
            <p className="text-[0.75rem] text-muted-foreground">
              No pending requests. New bookings will appear here for approval.
            </p>
          )}
        </DashboardCard>
      </div>
    </div>
  )
}

function AdminOverview({ name }: { name: string }) {
  const [analytics, setAnalytics] = React.useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    api.analytics
      .admin()
      .then((response) => {
        if (!cancelled) setAnalytics(response)
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading || !analytics) return <OverviewSkeleton />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${greeting()}, ${name.split(" ")[0]}`}
        title="Marketplace health, in one place."
        description="Moderate listings, manage roles and track platform revenue from a single control room."
        action={
          <ActionLink href="/dashboard/equipment" size="sm">
            Review listings
            <ArrowUpRight />
          </ActionLink>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Users"
          value={analytics.totals.users}
          hint={`${analytics.totals.customers} customers · ${analytics.totals.owners} owners`}
          icon={Users}
        />
        <StatCard
          label="Equipment"
          value={analytics.totals.equipment}
          hint={`${analytics.totals.pendingEquipment} awaiting approval`}
          icon={Package}
          tone="signal"
        />
        <StatCard
          label="Bookings"
          value={analytics.totals.bookings}
          hint={`${analytics.totals.activeRentals} active rentals`}
          icon={CalendarCheck}
          tone="sky"
        />
        <StatCard
          label="Platform revenue"
          value={formatCurrency(analytics.totals.revenue)}
          hint="Paid bookings incl. service fee"
          icon={TrendingUp}
          tone="emerald"
        />
      </div>

      {analytics.totals.pendingEquipment > 0 && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-signal/35 bg-signal/10 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[0.82rem] font-semibold">
              {analytics.totals.pendingEquipment} listings need a decision
            </p>
            <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
              Approve them to make them visible in the marketplace.
            </p>
          </div>
          <ActionLink href="/dashboard/equipment" size="sm">
            Open moderation queue
          </ActionLink>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <DashboardCard
          title="Bookings & revenue"
          description="Last six months across the platform."
        >
          <BookingsRevenueChart data={analytics.monthly} />
        </DashboardCard>

        <DashboardCard title="Booking status" description="All-time split.">
          <StatusPieChart data={analytics.bookingStatus} />
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {analytics.bookingStatus.map((row) => (
              <span
                key={row.name}
                className="flex items-center justify-between rounded-lg bg-muted/50 px-2 py-1 text-[0.62rem] capitalize"
              >
                {row.name}
                <strong>{row.value}</strong>
              </span>
            ))}
          </div>
        </DashboardCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.3fr]">
        <DashboardCard
          title="Listings by category"
          description="Supply distribution."
        >
          <CategoryBarChart data={analytics.categories} />
        </DashboardCard>

        <DashboardCard title="Admin shortcuts">
          <div className="grid gap-2 sm:grid-cols-2">
            <QuickAction
              href="/dashboard/users"
              icon={Users}
              title="Manage users"
              description="Promote owners, remove accounts"
            />
            <QuickAction
              href="/dashboard/equipment"
              icon={ShieldCheck}
              title="Moderate equipment"
              description="Approve or reject listings"
            />
            <QuickAction
              href="/dashboard/all-rentals"
              icon={CalendarCheck}
              title="All rentals"
              description="Every booking on the platform"
            />
            <QuickAction
              href="/dashboard/profile"
              icon={Wallet}
              title="Your profile"
              description="Update admin details"
            />
          </div>
        </DashboardCard>
      </div>
    </div>
  )
}

function QuickAction({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string
  icon: typeof Package
  title: string
  description: string
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-border bg-background p-3 transition hover:border-primary/30 hover:bg-muted/50"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/8 text-primary">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.78rem] font-semibold">
          {title}
        </span>
        <span className="block truncate text-[0.64rem] text-muted-foreground">
          {description}
        </span>
      </span>
      <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition group-hover:text-primary" />
    </Link>
  )
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-3 h-8 w-2/3 max-w-md" />
        <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  )
}
