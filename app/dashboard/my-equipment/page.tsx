"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { EquipmentForm } from "@/components/dashboard/equipment-form"
import { PageHeader, StatCard } from "@/components/dashboard/page-header"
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
import { api, ApiError } from "@/lib/api"
import { formatCurrency, rentalUnit } from "@/lib/format"
import type { CreateEquipmentInput, Equipment } from "@/lib/types"

export default function MyEquipmentPage() {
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
      toast.error(error instanceof ApiError ? error.message : "Could not load listings")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleUpdate(input: CreateEquipmentInput) {
    if (!editing) return
    try {
      const { data } = await api.equipment.update(editing._id, input)
      setItems((current) =>
        current.map((item) => (item._id === data._id ? data : item)),
      )
      setEditing(null)
      toast.success("Listing updated")
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update listing")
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
      toast.error(error instanceof ApiError ? error.message : "Could not remove listing")
    } finally {
      setBusy(false)
    }
  }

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
        <StatCard label="Listings" value={items.length} icon={Pencil} />
        <StatCard
          label="Approved"
          value={approved.length}
          tone="emerald"
          icon={Pencil}
        />
        <StatCard
          label="Pending"
          value={pending.length}
          tone="signal"
          icon={Pencil}
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Add your first machine and start earning from the days it would otherwise sit idle."
          action={{ label: "Add equipment", href: "/dashboard/add-equipment" }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article
              key={item._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
            >
              <div className="relative aspect-[16/10] bg-muted">
                <Image
                  src={item.image || "/equipment-placeholder.svg"}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute top-3 left-3">
                  <StatusBadge kind="equipment" value={item.status} />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="font-mono text-[0.54rem] tracking-[0.12em] text-muted-foreground uppercase">
                  {item.category}
                </p>
                <h3 className="mt-1 line-clamp-2 font-display text-[0.98rem] font-semibold">
                  {item.name}
                </h3>
                <p className="mt-1 text-[0.66rem] text-muted-foreground">
                  {item.brand} {item.model} · {item.location}
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="font-display text-lg font-semibold">
                    {formatCurrency(item.price)}
                    <span className="ml-1 font-sans text-[0.62rem] font-normal text-muted-foreground">
                      /{rentalUnit(item.rentalType)}
                    </span>
                  </p>
                  <p className="text-[0.62rem] text-muted-foreground">
                    {item.availableQuantity}/{item.quantity} available
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                  <ActionButton
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setEditing(item)}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </ActionButton>
                  <Link
                    href={`/equipment/${item._id}`}
                    className="rounded-full px-3 py-2 text-[0.7rem] font-semibold text-primary hover:underline"
                  >
                    Preview
                  </Link>
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setDeleting(item)}
                    className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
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
