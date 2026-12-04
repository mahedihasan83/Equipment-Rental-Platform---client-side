"use client"

import * as React from "react"
import { CalendarCheck, CircleDollarSign, Clock3, Truck } from "lucide-react"
import { toast } from "sonner"

import { BookingsTable } from "@/components/dashboard/bookings-table"
import { AccessDenied } from "@/components/dashboard/access-denied"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import {
  DashboardCard,
  PageHeader,
  StatCard,
} from "@/components/dashboard/page-header"
import { EmptyState } from "@/components/empty-state"
import { Pagination } from "@/components/pagination"
import { ActionLink } from "@/components/ui/action"
import { Skeleton } from "@/components/ui/skeleton"
import { api, ApiError } from "@/lib/api"
import { useRequireAuth } from "@/lib/auth-provider"
import { formatCurrency } from "@/lib/format"
import type { Booking } from "@/lib/types"
import { cn } from "@/lib/utils"

const tabs = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const

type Tab = (typeof tabs)[number]["value"]

export default function RentalsPage() {
  const { authorized, status } = useRequireAuth(["customer"])
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [loading, setLoading] = React.useState(true)
  const [tab, setTab] = React.useState<Tab>("all")
  const [page, setPage] = React.useState(1)
  const [cancelling, setCancelling] = React.useState<Booking | null>(null)
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    if (!authorized) return
    let cancelled = false
    api.bookings
      .my()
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
  if (!authorized) return <AccessDenied role="customer" />

  async function cancelBooking() {
    if (!cancelling) return
    setBusy(true)
    try {
      const { data } = await api.bookings.setStatus(cancelling._id, "cancelled")
      setBookings((current) =>
        current.map((booking) => (booking._id === data._id ? data : booking))
      )
      toast.success("Booking cancelled", {
        description: "The owner has been notified and the dates were released.",
      })
      setCancelling(null)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not cancel"
      )
    } finally {
      setBusy(false)
    }
  }

  const filtered = bookings.filter((booking) => {
    if (tab === "all") return true
    if (tab === "active") {
      return ["pending", "confirmed", "ongoing"].includes(booking.bookingStatus)
    }
    return booking.bookingStatus === tab
  })

  const pageSize = 10
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pages)
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const activeCount = bookings.filter((booking) =>
    ["pending", "confirmed", "ongoing"].includes(booking.bookingStatus)
  ).length
  const spent = bookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce((total, booking) => total + booking.totalAmount, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My rentals"
        title="Every booking, receipt and handover."
        description="Track the status of each rental, settle unpaid invoices and cancel dates you no longer need."
        action={
          <ActionLink href="/equipment" size="sm">
            Book more equipment
          </ActionLink>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Bookings"
          value={bookings.length}
          icon={CalendarCheck}
        />
        <StatCard
          label="Active"
          value={activeCount}
          icon={Clock3}
          tone="signal"
        />
        <StatCard
          label="Completed"
          value={
            bookings.filter((item) => item.bookingStatus === "completed").length
          }
          icon={Truck}
          tone="emerald"
        />
        <StatCard
          label="Spent"
          value={formatCurrency(spent)}
          icon={CircleDollarSign}
          tone="sky"
        />
      </div>

      <DashboardCard
        title="Rental history"
        description="Newest first. Unpaid bookings can be settled from the action column."
        action={
          <div className="flex flex-wrap gap-1">
            {tabs.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setTab(item.value)
                  setPage(1)
                }}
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
            <BookingsTable bookings={visible} perspective="customer" />
          </div>
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title={tab === "all" ? "No rentals yet" : `No ${tab} rentals`}
            description={
              tab === "all"
                ? "Browse the marketplace and book your first piece of equipment."
                : "Try another tab or book something new."
            }
            action={{ label: "Browse equipment", href: "/equipment" }}
          />
        )}
      </DashboardCard>

      {filtered.length > pageSize && (
        <Pagination
          page={currentPage}
          pages={pages}
          onChange={setPage}
          className="pb-2"
        />
      )}

      <ConfirmDialog
        open={Boolean(cancelling)}
        onOpenChange={(open) => !open && setCancelling(null)}
        title="Cancel this booking?"
        description={
          cancelling
            ? `${cancelling.equipment.name} from ${cancelling.startDate} to ${cancelling.endDate}. The dates will be released to other renters.`
            : ""
        }
        confirmLabel="Cancel booking"
        onConfirm={cancelBooking}
        busy={busy}
      />
    </div>
  )
}
