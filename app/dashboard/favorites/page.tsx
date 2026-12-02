"use client"

import * as React from "react"
import Link from "next/link"
import { Heart, MapPin, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/dashboard/page-header"
import { Avatar } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { api, ApiError } from "@/lib/api"
import { formatCurrency, rentalUnit } from "@/lib/format"
import type { Equipment } from "@/lib/types"

export default function FavoritesPage() {
  const [items, setItems] = React.useState<Equipment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  React.useEffect(() => {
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
  }, [])

  async function remove(equipment: Equipment) {
    setBusyId(equipment._id)
    try {
      await api.favorites.remove(equipment._id)
      setItems((current) => current.filter((item) => item._id !== equipment._id))
      toast.success("Removed from favorites")
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not remove")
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

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-72 rounded-2xl" />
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article
              key={item._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
            >
              <Link
                href={`/equipment/${item._id}`}
                className="group relative block aspect-[4/3] overflow-hidden bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image || "/equipment-placeholder.svg"}
                  alt={item.name}
                  className="size-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 font-mono text-[0.55rem] tracking-[0.1em] uppercase backdrop-blur">
                  {item.category.replace(" Equipment", "")}
                </span>
                <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-[0.62rem] font-semibold backdrop-blur">
                  <Star className="size-3 fill-signal text-signal" />
                  {(item.rating ?? 4.8).toFixed(1)}
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-1.5 text-[0.66rem] text-muted-foreground">
                  <MapPin className="size-3" />
                  {item.location}
                </div>
                <Link
                  href={`/equipment/${item._id}`}
                  className="mt-1.5 line-clamp-2 font-display text-[1rem] leading-snug font-semibold hover:underline"
                >
                  {item.name}
                </Link>
                <div className="mt-auto flex items-end justify-between pt-4">
                  <div>
                    <p className="font-display text-lg font-semibold">
                      {formatCurrency(item.price)}
                      <span className="ml-1 font-sans text-[0.62rem] font-normal text-muted-foreground">
                        /{rentalUnit(item.rentalType)}
                      </span>
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <Avatar
                        name={item.owner.name}
                        src={item.owner.photoURL}
                        className="size-5 text-[0.5rem]"
                      />
                      <span className="text-[0.62rem] text-muted-foreground">
                        {item.owner.name}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    disabled={busyId === item._id}
                    aria-label={`Remove ${item.name} from favorites`}
                    className="grid size-9 place-items-center rounded-full border border-border text-rose-600 transition hover:border-rose-500/30 hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
