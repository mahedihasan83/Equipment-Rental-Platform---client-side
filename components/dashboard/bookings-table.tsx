"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { CalendarDays, ExternalLink, Loader2 } from "lucide-react"

import { StatusBadge } from "@/components/status-badge"
import { Avatar } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Booking, BookingStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusOptions: BookingStatus[] = [
  "pending",
  "confirmed",
  "ongoing",
  "completed",
  "cancelled",
]

export function BookingsTable({
  bookings,
  perspective,
  onStatusChange,
  busyId,
}: {
  bookings: Booking[]
  perspective: "customer" | "owner" | "admin"
  onStatusChange?: (id: string, status: BookingStatus) => void
  busyId?: string | null
}) {
  function optionsFor(booking: Booking): BookingStatus[] {
    if (perspective === "admin") return statusOptions
    if (perspective === "owner") {
      if (booking.bookingStatus === "completed" || booking.bookingStatus === "cancelled") {
        return [booking.bookingStatus]
      }
      return ["pending", "confirmed", "ongoing", "completed", "cancelled"]
    }
    return ["pending", "confirmed", "cancelled"].includes(booking.bookingStatus)
      ? ["cancelled"]
      : []
  }

  function personCell(person: Booking["customer"]) {
    return (
      <div className="flex items-center gap-2">
        <Avatar
          name={person.name}
          src={person.photoURL}
          className="size-7 text-[0.55rem]"
        />
        <div className="min-w-0">
          <p className="max-w-36 truncate text-[0.75rem] font-medium">
            {person.name}
          </p>
          <p className="max-w-36 truncate text-[0.62rem] text-muted-foreground">
            {person.email}
          </p>
        </div>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="min-w-[15rem]">Equipment</TableHead>
          {perspective === "admin" ? (
            <>
              <TableHead className="min-w-[9.5rem]">Customer</TableHead>
              <TableHead className="min-w-[9.5rem]">Owner</TableHead>
            </>
          ) : (
            <TableHead className="min-w-[10rem]">
              {perspective === "owner" ? "Customer" : "Owner"}
            </TableHead>
          )}
          {perspective === "customer" ? (
            <>
              <TableHead>Start date</TableHead>
              <TableHead>End date</TableHead>
            </>
          ) : (
            <TableHead className="min-w-[11rem]">Rental duration</TableHead>
          )}
          {perspective === "customer" && <TableHead>Booking date</TableHead>}
          <TableHead>
            {perspective === "customer" ? "Total amount" : "Booking amount"}
          </TableHead>
          <TableHead>Payment status</TableHead>
          <TableHead>Booking status</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bookings.map((booking) => {
          const options = optionsFor(booking)
          const canChange = Boolean(onStatusChange) && options.length > 1

          return (
            <TableRow key={booking._id}>
              <TableCell>
                <Link
                  href={`/equipment/${booking.equipment._id}`}
                  className="group flex items-center gap-3"
                >
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={booking.equipment.image || "/equipment-placeholder.svg"}
                      alt={booking.equipment.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-[0.8rem] font-semibold group-hover:underline">
                      <span className="max-w-48 truncate">
                        {booking.equipment.name}
                      </span>
                      <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
                    </span>
                    <span className="mt-0.5 block font-mono text-[0.55rem] tracking-[0.1em] text-muted-foreground uppercase">
                      #{booking._id}
                    </span>
                  </span>
                </Link>
              </TableCell>
              <TableCell>
                {perspective === "admin"
                  ? personCell(booking.customer)
                  : personCell(
                      perspective === "owner"
                        ? booking.customer
                        : booking.owner,
                    )}
              </TableCell>
              {perspective === "admin" && (
                <TableCell>{personCell(booking.owner)}</TableCell>
              )}
              {perspective === "customer" ? (
                <>
                  <TableCell className="text-[0.75rem] whitespace-nowrap">
                    {formatDate(booking.startDate)}
                  </TableCell>
                  <TableCell className="text-[0.75rem] whitespace-nowrap">
                    {formatDate(booking.endDate)}
                    <span className="mt-0.5 block text-[0.6rem] text-muted-foreground">
                      {booking.quantity} unit{booking.quantity > 1 ? "s" : ""} ·{" "}
                      {booking.units} period{booking.units > 1 ? "s" : ""}
                    </span>
                  </TableCell>
                </>
              ) : (
                <TableCell>
                  <div className="flex items-center gap-1.5 text-[0.72rem]">
                    <CalendarDays className="size-3.5 shrink-0 text-muted-foreground" />
                    <span>
                      {formatDate(booking.startDate)}
                      <span className="mx-1 text-muted-foreground">→</span>
                      {formatDate(booking.endDate)}
                    </span>
                  </div>
                  <p className="mt-0.5 pl-5 text-[0.6rem] text-muted-foreground">
                    {booking.quantity} unit{booking.quantity > 1 ? "s" : ""} ·{" "}
                    {booking.units} period{booking.units > 1 ? "s" : ""}
                  </p>
                </TableCell>
              )}
              {perspective === "customer" && (
                <TableCell className="text-[0.72rem] whitespace-nowrap text-muted-foreground">
                  {formatDate(booking.createdAt)}
                </TableCell>
              )}
              <TableCell className="text-[0.8rem] font-semibold whitespace-nowrap">
                {formatCurrency(booking.totalAmount, 2)}
              </TableCell>
              <TableCell>
                <StatusBadge kind="payment" value={booking.paymentStatus} />
              </TableCell>
              <TableCell>
                <StatusBadge kind="booking" value={booking.bookingStatus} />
              </TableCell>
              <TableCell className="text-right">
                {canChange ? (
                  <span className="relative inline-flex items-center gap-1.5">
                    {busyId === booking._id && (
                      <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                    )}
                    <select
                      value={booking.bookingStatus}
                      disabled={busyId === booking._id}
                      onChange={(event) =>
                        onStatusChange?.(
                          booking._id,
                          event.target.value as BookingStatus,
                        )
                      }
                      aria-label={`Update status for ${booking.equipment.name}`}
                      className={cn(
                        "h-8 rounded-full border border-border bg-background px-2.5 text-[0.68rem] font-medium outline-none focus:border-ring",
                      )}
                    >
                      {options.map((option) => (
                        <option key={option} value={option}>
                          {option.charAt(0).toUpperCase() + option.slice(1)}
                        </option>
                      ))}
                    </select>
                  </span>
                ) : perspective === "customer" ? (
                  <Link
                    href={
                      booking.paymentStatus === "unpaid"
                        ? `/checkout/${booking._id}`
                        : "/dashboard/rentals"
                    }
                    className="text-[0.7rem] font-semibold text-primary hover:underline"
                  >
                    {booking.paymentStatus === "unpaid" ? "Pay now" : "View"}
                  </Link>
                ) : (
                  <span className="text-[0.7rem] text-muted-foreground">—</span>
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
