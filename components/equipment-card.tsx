"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin, Star } from "lucide-react"

import { useAuth } from "@/lib/auth-provider"
import { formatCurrency, rentalUnit } from "@/lib/format"
import type { Equipment } from "@/lib/types"
import { cn } from "@/lib/utils"

export function EquipmentCard({
  equipment,
  priority = false,
  className,
}: {
  equipment: Equipment
  priority?: boolean
  className?: string
}) {
  const { user } = useAuth()
  const href = user
    ? `/equipment/${equipment._id}`
    : `/login?redirect=${encodeURIComponent(`/equipment/${equipment._id}`)}`
  const available = equipment.availableQuantity > 0

  return (
    <Link
      href={href}
      className={cn(
        "group card-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={equipment.image || "/equipment-placeholder.svg"}
          alt={equipment.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full bg-background/92 px-2.5 py-1 font-mono text-[0.56rem] font-medium tracking-[0.1em] text-foreground uppercase backdrop-blur">
            {equipment.category.replace(" Equipment", "")}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[0.62rem] font-semibold backdrop-blur",
              available
                ? "bg-emerald-500/95 text-white"
                : "bg-rose-500/95 text-white",
            )}
          >
            {available ? "Available" : "Booked out"}
          </span>
        </div>

        <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-background/92 px-2 py-1 text-[0.65rem] font-semibold backdrop-blur">
          <Star className="size-3 fill-signal text-signal" />
          {(equipment.rating ?? 4.8).toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-[0.7rem] text-muted-foreground">
          <MapPin className="size-3" />
          <span className="truncate">{equipment.location}</span>
          <span className="mx-0.5 text-border">·</span>
          <span className="truncate">{equipment.brand}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 font-display text-[1.06rem] leading-snug font-semibold tracking-[-0.01em]">
          {equipment.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[0.78rem] leading-relaxed text-muted-foreground">
          {equipment.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-xl font-semibold tracking-tight">
                {formatCurrency(equipment.price)}
              </span>
              <span className="text-[0.7rem] text-muted-foreground">
                /{rentalUnit(equipment.rentalType)}
              </span>
            </div>
            <p className="mt-0.5 text-[0.62rem] text-muted-foreground">
              {equipment.availableQuantity} of {equipment.quantity} available
            </p>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-[0.72rem] font-semibold transition group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            View details
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
