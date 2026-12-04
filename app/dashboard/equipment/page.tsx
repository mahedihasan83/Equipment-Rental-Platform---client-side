"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Check,
  ExternalLink,
  Package,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react"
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
import { Avatar } from "@/components/ui/avatar"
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
import type {
  CreateEquipmentInput,
  Equipment,
  EquipmentStatus,
} from "@/lib/types"
import { cn } from "@/lib/utils"

const tabs: { value: EquipmentStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

export default function AdminEquipmentPage() {
  const { authorized, status } = useRequireAuth(["admin"])
  const [items, setItems] = React.useState<Equipment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [tab, setTab] = React.useState<EquipmentStatus | "all">("all")
  const [search, setSearch] = React.useState("")
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [deleting, setDeleting] = React.useState<Equipment | null>(null)
  const [editing, setEditing] = React.useState<Equipment | null>(null)
  const [deleteBusy, setDeleteBusy] = React.useState(false)

  React.useEffect(() => {
    if (!authorized) return
    let cancelled = false
    api.equipment
      .all("all")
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
  if (!authorized) return <AccessDenied role="admin" />

  async function setStatus(target: Equipment, next: EquipmentStatus) {
    setBusyId(target._id)
    try {
      const { data } = await api.equipment.setStatus(target._id, next)
      setItems((current) =>
        current.map((item) => (item._id === data._id ? data : item))
      )
      toast.success(
        next === "approved" ? "Listing approved" : "Listing rejected"
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not update listing"
      )
    } finally {
      setBusyId(null)
    }
  }

  async function removeListing() {
    if (!deleting) return
    setDeleteBusy(true)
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
      setDeleteBusy(false)
    }
  }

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

  const query = search.trim().toLowerCase()
  const filtered = items.filter((item) => {
    const matchesTab = tab === "all" || item.status === tab
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.owner.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    return matchesTab && matchesQuery
  })

  const pending = items.filter((item) => item.status === "pending").length
  const approved = items.filter((item) => item.status === "approved").length
  const rejected = items.filter((item) => item.status === "rejected").length

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Moderation"
        title="Every listing on the platform."
        description="Approve new equipment, reject incomplete listings and remove anything that breaches the rental terms."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Listings" value={items.length} icon={Package} />
        <StatCard
          label="Approved"
          value={approved}
          icon={ShieldCheck}
          tone="emerald"
        />
        <StatCard
          label="Pending"
          value={pending}
          icon={Package}
          tone="signal"
        />
        <StatCard label="Rejected" value={rejected} icon={X} tone="rose" />
      </div>

      <DashboardCard
        title="Listing queue"
        description="Pending items are invisible to customers until approved."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search listings or owners…"
                aria-label="Search listings"
                className="h-8 w-48 rounded-full border border-border bg-background pr-3 pl-8 text-[0.72rem] outline-none focus:border-ring"
              />
            </div>
          </div>
        }
        className="min-w-0"
      >
        <div className="mb-4 flex flex-wrap gap-1">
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
              <span className="ml-1 opacity-70">
                {item.value === "all"
                  ? items.length
                  : items.filter((entry) => entry.status === item.value).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="-mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[16rem]">Equipment</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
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
                            {item.category}
                          </span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={item.owner.photoURL}
                          name={item.owner.name}
                          className="size-7 text-[0.55rem]"
                        />
                        <span className="max-w-32 truncate text-[0.72rem]">
                          {item.owner.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[0.76rem] whitespace-nowrap">
                      {formatCurrency(item.price)}
                      <span className="text-[0.6rem] text-muted-foreground">
                        /{rentalUnit(item.rentalType)}
                      </span>
                    </TableCell>
                    <TableCell className="text-[0.72rem] whitespace-nowrap">
                      {item.availableQuantity}/{item.quantity}
                    </TableCell>
                    <TableCell>
                      <StatusBadge kind="equipment" value={item.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {item.status !== "approved" && (
                          <button
                            type="button"
                            onClick={() => setStatus(item, "approved")}
                            disabled={busyId === item._id}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2.5 py-1 text-[0.65rem] font-semibold text-emerald-700 transition hover:bg-emerald-600/20 disabled:opacity-50 dark:text-emerald-300"
                          >
                            <Check className="size-3" />
                            Approve
                          </button>
                        )}
                        {item.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => setStatus(item, "rejected")}
                            disabled={busyId === item._id}
                            className="inline-flex items-center gap-1 rounded-full bg-rose-600/10 px-2.5 py-1 text-[0.65rem] font-semibold text-rose-700 transition hover:bg-rose-600/20 disabled:opacity-50 dark:text-rose-300"
                          >
                            <X className="size-3" />
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditing(item)}
                          aria-label={`Update ${item.name}`}
                          disabled={busyId === item._id}
                          className="grid size-8 place-items-center rounded-full text-muted-foreground transition hover:bg-primary/10 hover:text-primary disabled:opacity-50"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(item)}
                          aria-label={`Delete ${item.name}`}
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
        ) : (
          <EmptyState
            icon={Package}
            title="Nothing in this queue"
            description="Try another status filter or search term."
            action={{
              label: "Clear filters",
              onClick: () => {
                setTab("all")
                setSearch("")
              },
            }}
          />
        )}
      </DashboardCard>

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-semibold">
              Update listing
            </DialogTitle>
            <DialogDescription>
              Correct the details of this listing. Material changes keep the
              current approval status.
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
            ? `${deleting.name} by ${deleting.owner.name} will be deleted from the marketplace.`
            : ""
        }
        confirmLabel="Remove listing"
        onConfirm={removeListing}
        busy={deleteBusy}
      />
    </div>
  )
}
