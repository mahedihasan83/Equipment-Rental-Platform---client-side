"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ExternalLink, Heart, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { DashboardCard, PageHeader } from "@/components/dashboard/page-header"
import { AccessDenied } from "@/components/dashboard/access-denied"
import { EmptyState } from "@/components/empty-state"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { api, ApiError } from "@/lib/api"
import { useRequireAuth } from "@/lib/auth-provider"
import { formatCurrency, rentalUnit } from "@/lib/format"
import type { Equipment } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function FavoritesPage() {
  const { authorized, status } = useRequireAuth(["customer"])
  const [items, setItems] = React.useState<Equipment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!authorized) return
    let cancelled = false
    api.favorites
      .list()
      .then((response) => {
        if (!cancelled) setItems(response.data)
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

  async function remove(equipment: Equipment) {
    setBusyId(equipment._id)
    try {
      await api.favorites.remove(equipment._id)
      setItems((current) =>
        current.filter((item) => item._id !== equipment._id)
      )
      toast.success("Removed from favorites")
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not remove"
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Favorites"
        title="Gear you’re keeping an eye on."
        description="Saved listings stay here across devices. Availability and pricing update in real time."
      />

      <DashboardCard
        title="Saved equipment"
        description="View details or remove a listing from your favorites."
        className="min-w-0"
      >
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="Tap the heart on any listing to save it for later."
            action={{ label: "Browse equipment", href: "/equipment" }}
          />
        ) : (
          <div className="-mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[15rem]">Equipment</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Availability</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <Link
                        href={`/equipment/${item._id}`}
                        className="group flex items-center gap-3"
                      >
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={item.image || "/equipment-placeholder.svg"}
                            alt={item.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 text-[0.8rem] font-semibold group-hover:underline">
                            <span className="max-w-52 truncate">
                              {item.name}
                            </span>
                            <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
                          </span>
                          <span className="block text-[0.62rem] text-muted-foreground">
                            {item.owner.name}
                          </span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-[0.72rem]">
                      {item.category}
                    </TableCell>
                    <TableCell className="text-[0.76rem] whitespace-nowrap">
                      {formatCurrency(item.price)}
                      <span className="text-[0.6rem] text-muted-foreground">
                        /{rentalUnit(item.rentalType)}
                      </span>
                    </TableCell>
                    <TableCell className="text-[0.72rem]">
                      {item.location}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold whitespace-nowrap ring-1 ring-inset",
                          item.availableQuantity > 0
                            ? "bg-emerald-600/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300"
                            : "bg-amber-500/12 text-amber-700 ring-amber-600/20 dark:text-amber-300"
                        )}
                      >
                        <span
                          className="size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {item.availableQuantity > 0
                          ? `${item.availableQuantity}/${item.quantity} available`
                          : "Fully booked"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/equipment/${item._id}`}
                          className="rounded-full px-3 py-2 text-[0.7rem] font-semibold text-primary hover:underline"
                        >
                          View details
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(item)}
                          disabled={busyId === item._id}
                          aria-label={`Remove ${item.name} from favorites`}
                          className="grid size-8 place-items-center rounded-full text-muted-foreground transition hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </DashboardCard>
    </div>
  )
}
