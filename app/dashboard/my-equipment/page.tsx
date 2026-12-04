"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Package, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { AccessDenied } from "@/components/dashboard/access-denied"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { EquipmentForm } from "@/components/dashboard/equipment-form"
import {
  DashboardCard,
  PageHeader,
  StatCard,
} from "@/components/dashboard/page-header"
import { EmptyState } from "@/components/empty-state"
import { StatusBadge } from "@/components/status-badge"
import { ActionLink, ActionButton } from "@/components/ui/action"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import type { CreateEquipmentInput, Equipment } from "@/lib/types"

export default function MyEquipmentPage() {
  const { authorized, status } = useRequireAuth(["owner"])
  const [items, setItems] = React.useState<Equipment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [editing, setEditing] = React.useState<Equipment | null>(null)
  const [deleting, setDeleting] = React.useState<Equipment | null>(null)
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async () => {
    try {
      const response = await api.equipment.mine()
      setItems(response.data)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not load listings"
      )
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (!authorized) return
    load()
  }, [authorized, load])

  async function handleUpdate(input: CreateEquipmentInput) {
    if (!editing) return
    try {
      const { data } = await api.equipment.update(editing._id, input)
      setItems((current) =>
        current.map((item) => (item._id === data._id ? data : item))
      )
      setEditing(null)
      toast.success("Listing updated")
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not update listing"
      )
    }
  }

  async function handleDelete() {
    if (!deleting) return
    setBusy(true)
    try {
      await api.equipment.remove(deleting._id)
      setItems((current) => current.filter((item) => item._id !== deleting._id))
      toast.success("Listing removed")
      setDeleting(null)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not remove listing"
      )
    } finally {
      setBusy(false)
    }
  }

  if (status === "loading") return <Skeleton className="h-96 rounded-2xl" />
  if (!authorized) return <AccessDenied role="owner" />

  const approved = items.filter((item) => item.status === "approved")
  const pending = items.filter((item) => item.status === "pending")

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My equipment"
        title="Manage your fleet."
        description="Update rates, adjust availability and remove listings. Pending items are hidden from the marketplace until approved."
        action={
          <ActionLink href="/dashboard/add-equipment" size="sm">
            <Plus className="size-4" />
            Add listing
          </ActionLink>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Listings" value={items.length} icon={Package} />
        <StatCard
          label="Approved"
          value={approved.length}
          tone="emerald"
          icon={Package}
        />
        <StatCard
          label="Pending"
          value={pending.length}
          tone="signal"
          icon={Pencil}
        />
      </div>

      <DashboardCard
        title="Your listings"
        description="Update rates, availability or remove listings from the marketplace."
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
            title="No listings yet"
            description="Add your first machine and start earning from the days it would otherwise sit idle."
            action={{
              label: "Add equipment",
              href: "/dashboard/add-equipment",
            }}
          />
        ) : (
          <div className="-mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[16rem]">Equipment</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Rental price</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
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
                          <span className="block max-w-52 truncate text-[0.8rem] font-semibold">
                            {item.name}
                          </span>
                          <span className="block text-[0.62rem] text-muted-foreground">
                            {item.brand} {item.model} · {item.location}
                          </span>
                        </span>
                      </div>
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
                    <TableCell className="text-[0.72rem] whitespace-nowrap">
                      {item.availableQuantity}/{item.quantity} available
                    </TableCell>
                    <TableCell>
                      <StatusBadge kind="equipment" value={item.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <ActionButton
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing(item)}
                        >
                          <Pencil className="size-3.5" />
                          Update
                        </ActionButton>
                        <Link
                          href={`/equipment/${item._id}`}
                          className="rounded-full px-3 py-2 text-[0.7rem] font-semibold text-primary hover:underline"
                        >
                          View details
                        </Link>
                        <button
                          type="button"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => setDeleting(item)}
                          className="grid size-8 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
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

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-semibold">
              Edit listing
            </DialogTitle>
            <DialogDescription>
              Changes are saved immediately. Rejected listings return to pending
              after edits.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <EquipmentForm
              initial={editing}
              submitLabel="Save changes"
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Remove this listing?"
        description={
          deleting
            ? `${deleting.name} will be removed from the marketplace. Existing bookings are not cancelled automatically.`
            : ""
        }
        confirmLabel="Remove listing"
        onConfirm={handleDelete}
        busy={busy}
      />
    </div>
  )
}
