"use client"

import * as React from "react"
import { AlertCircle } from "lucide-react"

import { EquipmentCard } from "@/components/equipment-card"
import { Reveal } from "@/components/reveal"
import { SectionHeading } from "@/components/section-heading"
import { api } from "@/lib/api"
import type { Equipment } from "@/lib/types"
import { Skeleton } from "@/components/ui/skeleton"

export function FeaturedEquipment() {
  const [items, setItems] = React.useState<Equipment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    let cancelled = false
    api.equipment
      .featured(6)
      .then((response) => {
        if (!cancelled) setItems(response.data)
      })
      .catch((reason: Error) => {
        if (!cancelled) setError(reason.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section id="featured" className="section border-y border-border/70 bg-card/40">
      <div className="shell">
        <SectionHeading
          eyebrow="Featured this week"
          title={
            <>
              Rent-ready picks from
              <span className="text-muted-foreground"> verified owners.</span>
            </>
          }
          description="Six of the most-booked listings on RigRent right now. Every machine is inspected, insured and ready for pickup."
          action={{ label: "See all listings", href: "/equipment" }}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-border bg-card"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-3 w-full" />
                  <div className="flex items-center justify-between pt-4">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-8 w-28 rounded-full" />
                  </div>
                </div>
              </div>
            ))}

          {!loading &&
            !error &&
            items.map((equipment, index) => (
              <Reveal key={equipment._id} delay={(index % 3) * 0.06}>
                <EquipmentCard equipment={equipment} priority={index < 3} />
              </Reveal>
            ))}
        </div>

        {!loading && error && (
          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
            <AlertCircle className="size-5 text-destructive" />
            {error}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <p className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            New listings are being approved. Check back shortly.
          </p>
        )}
      </div>
    </section>
  )
}
