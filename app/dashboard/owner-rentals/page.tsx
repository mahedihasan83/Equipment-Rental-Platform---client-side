"use client"

import * as React from "react"
import { CalendarCheck, CircleDollarSign, Clock3, Truck } from "lucide-react"
import { toast } from "sonner"

import { BookingsTable } from "@/components/dashboard/bookings-table"
import { AccessDenied } from "@/components/dashboard/access-denied"
import {
  DashboardCard,
  PageHeader,
  StatCard,
} from "@/components/dashboard/page-header"
import { EmptyState } from "@/components/empty-state"
import { Skeleton } from "@/components/ui/skeleton"
import { api, ApiError } from "@/lib/api"
import { useRequireAuth } from "@/lib/auth-provider"
import { formatCurrency } from "@/lib/format"
import type { Booking, BookingStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const tabs = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const

type Tab = (typeof tabs)[number]["value"]

export default function OwnerRentalsPage() {
  const { authorized, status } = useRequireAuth(["owner"])
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [loading, setLoading] = React.useState(true)
  const [tab, setTab] = React.useState<Tab>("all")
  const [busyId, setBusyId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!authorized) return
    let cancelled = false
    api.bookings
      .owner()
      .then((response) => {
        if (!cancelled) setBookings(response.data)
      })
      .catch((error: ApiError) => {
        if (!cancelled) toast.error(error.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [authorized])

  if (status === "loading") return <Skeleton className="h-96 rounded-2xl" />
  if (!authorized) return <AccessDenied role="owner" />

  async function changeStatus(id: string, bookingStatus: BookingStatus) {
    setBusyId(id)
    try {
      const { data } = await api.bookings.setStatus(id, bookingStatus)
      setBookings((current) =>
        current.map((booking) => (booking._id === data._id ? data : booking))
      )
      toast.success(`Booking marked ${bookingStatus}`)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not update booking"
      )
    } finally {
      setBusyId(null)
    }
  }

  const filtered =
    tab === "all"
      ? bookings
      : bookings.filter((booking) => booking.bookingStatus === tab)

  const pending = bookings.filter(
    (booking) => booking.bookingStatus === "pending"
  )
  const active = bookings.filter((booking) =>
    ["confirmed", "ongoing"].includes(booking.bookingStatus)
  )
  const earnings = bookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce((total, booking) => total + booking.subtotal, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Equipment rentals"
        title="Approve requests and track handovers."
        description="Confirm dates, mark rentals as ongoing when they leave your yard, and close them out on return."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Bookings"
          value={bookings.length}
          icon={CalendarCheck}
        />
        <StatCard
          label="Awaiting approval"
          value={pending.length}
          icon={Clock3}
          tone="signal"
        />
        <StatCard
          label="Active rentals"
          value={active.length}
          icon={Truck}
          tone="sky"
        />
        <StatCard
          label="Rental income"
          value={formatCurrency(earnings)}
          icon={CircleDollarSign}
          tone="emerald"
        />
      </div>

      {pending.length > 0 && (
        <div className="rounded-2xl border border-signal/35 bg-signal/10 p-4">
          <p className="text-[0.8rem] font-semibold">
            {pending.length} booking{pending.length > 1 ? "s" : ""} waiting on
            you
          </p>
          <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
            Renters are more likely to complete payment when you respond within
            a few hours.
          </p>
        </div>
      )}

      <DashboardCard
        title="Rental requests"
        description="Change a booking status from the action column."
        action={
          <div className="flex flex-wrap gap-1">
            {tabs.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setTab(item.value)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[0.68rem] font-medium transition",
                  tab === item.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
        className="min-w-0"
      >
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="-mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
            <BookingsTable
              bookings={filtered}
              perspective="owner"
              onStatusChange={changeStatus}
              busyId={busyId}
            />
          </div>
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title={tab === "all" ? "No bookings yet" : `No ${tab} bookings`}
            description="When someone books your equipment the request lands here."
            action={{
              label: "Manage listings",
              href: "/dashboard/my-equipment",
            }}
          />
        )}
      </DashboardCard>
    </div>
  )
}
