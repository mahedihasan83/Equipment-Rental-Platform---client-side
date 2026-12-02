"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  Check,
  ChevronRight,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react"
import { toast } from "sonner"

import { ActionButton, actionClass } from "@/components/ui/action"
import { Avatar } from "@/components/ui/avatar"
import { BookingModal } from "@/components/equipment/booking-modal"
import { EquipmentCard } from "@/components/equipment-card"
import { Skeleton } from "@/components/ui/skeleton"
import { api, ApiError } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import { formatCurrency, formatDate, rentalUnit, titleCase } from "@/lib/format"
import { RENTAL_TYPES } from "@/lib/constants"
import type { Equipment } from "@/lib/types"
import { cn } from "@/lib/utils"

export function EquipmentDetails({ id }: { id: string }) {
  const router = useRouter()
  const { user, status } = useAuth()
  const [equipment, setEquipment] = React.useState<Equipment | null>(null)
  const [similar, setSimilar] = React.useState<Equipment[]>([])
  const [favorites, setFavorites] = React.useState<Set<string>>(new Set())
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [bookingOpen, setBookingOpen] = React.useState(false)
  const [savingFavorite, setSavingFavorite] = React.useState(false)

  React.useEffect(() => {
    if (status === "guest") {
      router.replace(`/login?redirect=${encodeURIComponent(`/equipment/${id}`)}`)
    }
  }, [status, router, id])

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    api.equipment
      .get(id)
      .then((response) => {
        if (cancelled) return
        setEquipment(response.data)
        setError("")
        return api.equipment.list({ category: response.data.category, limit: 4 })
      })
      .then((response) => {
        if (!cancelled && response) {
          setSimilar(
            response.data.filter((item) => item._id !== id).slice(0, 3),
          )
        }
      })
      .catch((reason: ApiError) => {
        if (!cancelled) setError(reason.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  React.useEffect(() => {
    if (status !== "authenticated") return
    api.favorites
      .list()
      .then((response) => {
        setFavorites(new Set(response.data.map((item) => item._id)))
      })
      .catch(() => undefined)
  }, [status])

  const isFavorite = equipment ? favorites.has(equipment._id) : false

  async function toggleFavorite() {
    if (!equipment || savingFavorite) return
    setSavingFavorite(true)
    try {
      if (isFavorite) {
        await api.favorites.remove(equipment._id)
        setFavorites((current) => {
          const next = new Set(current)
          next.delete(equipment._id)
          return next
        })
        toast.success("Removed from favorites")
      } else {
        await api.favorites.add(equipment._id)
        setFavorites((current) => new Set(current).add(equipment._id))
        toast.success("Saved to favorites", {
          description: "Find it under Favorites in your dashboard.",
        })
      }
    } catch (reason) {
      toast.error(reason instanceof ApiError ? reason.message : "Could not update favorites")
    } finally {
      setSavingFavorite(false)
    }
  }

  if (loading) return <DetailsSkeleton />

  if (error || !equipment) {
    return (
      <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <Package className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold">
          Equipment not available
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error || "This listing may have been removed or is awaiting approval."}
        </p>
        <Link href="/equipment" className={actionClass({ className: "mt-6" })}>
          Browse all equipment
        </Link>
      </div>
    )
  }

  const isAvailable = equipment.availableQuantity > 0
  const rentalLabel =
    RENTAL_TYPES.find((type) => type.value === equipment.rentalType)?.label ??
    equipment.rentalType
  const ownListing = Boolean(user && equipment.owner.email === user.email)

  return (
    <div className="shell py-6 lg:py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-[0.7rem] text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3" />
        <Link href="/equipment" className="hover:text-foreground">
          Equipment
        </Link>
        <ChevronRight className="size-3" />
        <span className="max-w-56 truncate text-foreground">{equipment.name}</span>
      </nav>

      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1fr_23rem] lg:gap-10">
        <div className="min-w-0">
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-border bg-muted">
            <Image
              src={equipment.image || "/equipment-placeholder.svg"}
              alt={equipment.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-background/95 px-3 py-1.5 font-mono text-[0.58rem] font-medium tracking-[0.1em] uppercase backdrop-blur">
                {equipment.category}
              </span>
              <span
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.62rem] font-semibold backdrop-blur",
                  isAvailable
                    ? "bg-emerald-600/95 text-white"
                    : "bg-rose-600/95 text-white",
                )}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {isAvailable ? `${equipment.availableQuantity} available` : "Booked out"}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={savingFavorite}
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              className={cn(
                "absolute top-4 right-4 grid size-11 place-items-center rounded-full border backdrop-blur transition",
                isFavorite
                  ? "border-rose-500/30 bg-rose-500 text-white"
                  : "border-white/40 bg-background/90 text-foreground hover:bg-background",
              )}
            >
              <Heart className={cn("size-5", isFavorite && "fill-current")} />
            </button>
          </div>

          <div className="mt-7">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.72rem] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Star className="size-3.5 fill-signal text-signal" />
                <strong className="text-foreground">{(equipment.rating ?? 4.8).toFixed(1)}</strong>
                ({equipment.reviewCount ?? 0} reviews)
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {equipment.location}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarClock className="size-3.5" />
                Listed {formatDate(equipment.createdAt)}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
              {equipment.name}
            </h1>
            <p className="mt-3 max-w-2xl text-[0.92rem] leading-relaxed text-muted-foreground">
              {equipment.description}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Brand", value: equipment.brand },
              { label: "Model", value: equipment.model },
              { label: "Condition", value: titleCase(equipment.condition) },
              { label: "Rental type", value: rentalLabel },
            ].map((spec) => (
              <div
                key={spec.label}
                className="rounded-xl border border-border bg-card p-3.5"
              >
                <p className="font-mono text-[0.54rem] tracking-[0.14em] text-muted-foreground uppercase">
                  {spec.label}
                </p>
                <p className="mt-1 truncate text-[0.8rem] font-semibold">{spec.value}</p>
              </div>
            ))}
          </div>

          <section className="mt-8 rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <ShieldCheck className="size-4 text-primary" />
              Rental terms &amp; conditions
            </h2>
            <p className="mt-2.5 text-[0.85rem] leading-relaxed text-muted-foreground">
              {equipment.terms}
            </p>
            <ul className="mt-4 grid gap-2 text-[0.78rem] text-muted-foreground sm:grid-cols-2">
              {[
                "Valid photo ID required at handover",
                "Equipment inspected before and after use",
                "Free cancellation up to 48 hours before pickup",
                "Deposit refunded within 48 hours of return",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar
                  src={equipment.owner.photoURL}
                  name={equipment.owner.name}
                  className="size-12"
                />
                <div>
                  <p className="flex items-center gap-1.5 text-[0.85rem] font-semibold">
                    {equipment.owner.name}
                    <BadgeCheck className="size-4 text-emerald-600" />
                  </p>
                  <p className="text-[0.7rem] text-muted-foreground">
                    Verified owner · {equipment.owner.location ?? equipment.location}
                  </p>
                </div>
              </div>
              <a
                href={`mailto:${equipment.owner.email}`}
                className={actionClass({ variant: "outline", size: "sm" })}
              >
                Contact owner
              </a>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_30px_60px_-40px_rgba(14,36,27,0.4)]">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-[0.56rem] tracking-[0.16em] text-muted-foreground uppercase">
                  Rental rate
                </p>
                <p className="mt-1 font-display text-3xl font-semibold tracking-tight">
                  {formatCurrency(equipment.price)}
                  <span className="ml-1 font-sans text-[0.72rem] font-normal text-muted-foreground">
                    /{rentalUnit(equipment.rentalType)}
                  </span>
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[0.62rem] font-semibold",
                  isAvailable
                    ? "bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
                    : "bg-rose-600/10 text-rose-700 dark:text-rose-300",
                )}
              >
                {isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>

            <div className="mt-4 space-y-2 rounded-xl bg-muted/50 p-3.5 text-[0.72rem]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Package className="size-3.5" /> Stock
                </span>
                <span className="font-medium">
                  {equipment.availableQuantity} of {equipment.quantity}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Truck className="size-3.5" /> Delivery
                </span>
                <span className="font-medium">Available on request</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <ShieldCheck className="size-3.5" /> Payment
                </span>
                <span className="font-medium">Stripe secured</span>
              </div>
            </div>

            {ownListing ? (
              <p className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-[0.7rem] text-amber-700 dark:text-amber-300">
                This is your own listing. Manage it from your owner dashboard.
              </p>
            ) : (
              <ActionButton
                size="lg"
                className="mt-4 w-full"
                disabled={!isAvailable}
                onClick={() => setBookingOpen(true)}
              >
                {isAvailable ? "Book now" : "Currently unavailable"}
              </ActionButton>
            )}

            <ActionButton
              variant="outline"
              size="lg"
              className="mt-2.5 w-full"
              onClick={toggleFavorite}
              disabled={savingFavorite}
            >
              <Heart className={cn("size-4", isFavorite && "fill-rose-500 text-rose-500")} />
              {isFavorite ? "Saved to favorites" : "Add to favorites"}
            </ActionButton>

            <p className="mt-4 text-center text-[0.64rem] leading-relaxed text-muted-foreground">
              You won’t be charged until you confirm on Stripe. Free cancellation
              up to 48 hours before the rental starts.
            </p>
          </div>

          <div className="mt-4 rounded-2xl border border-border bg-card p-4">
            <p className="flex items-center gap-2 text-[0.75rem] font-semibold">
              <BadgeCheck className="size-4 text-emerald-600" />
              RigRent protection
            </p>
            <p className="mt-1.5 text-[0.68rem] leading-relaxed text-muted-foreground">
              Every booking is covered by our handover checklist and dispute
              support team.
            </p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              More {equipment.category.toLowerCase()}
            </h2>
            <Link
              href={`/equipment?category=${encodeURIComponent(equipment.category)}`}
              className="text-[0.75rem] font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <EquipmentCard key={item._id} equipment={item} />
            ))}
          </div>
        </section>
      )}

      <BookingModal
        equipment={equipment}
        open={bookingOpen}
        onOpenChange={setBookingOpen}
      />
    </div>
  )
}

function DetailsSkeleton() {
  return (
    <div className="shell py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_23rem]">
        <div>
          <Skeleton className="aspect-[16/10] w-full rounded-3xl" />
          <Skeleton className="mt-6 h-4 w-40" />
          <Skeleton className="mt-4 h-9 w-3/4" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <div className="mt-6 grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-20 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-9 w-32" />
          <Skeleton className="mt-5 h-24 w-full rounded-xl" />
          <Skeleton className="mt-4 h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  )
}
