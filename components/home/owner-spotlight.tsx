"use client"

import Link from "next/link"
import { ArrowUpRight, MapPin, Star, BadgeCheck } from "lucide-react"

import { Reveal } from "@/components/reveal"
import { SectionHeading } from "@/components/section-heading"
import { Avatar } from "@/components/ui/avatar"

const owners = [
  {
    name: "Marcus Vale",
    company: "Vale Site Services",
    location: "Oakland, CA",
    listings: 14,
    rentals: 218,
    rating: 4.9,
    speciality: "Earthworks & haulage",
    tone: "bg-primary/12 text-primary",
  },
  {
    name: "Aisha Bello",
    company: "Frame & Field Studio",
    location: "San Francisco, CA",
    listings: 21,
    rentals: 364,
    rating: 5.0,
    speciality: "Camera & drone kits",
    tone: "bg-signal/25 text-signal-foreground",
  },
  {
    name: "Lena Fischer",
    company: "Valley Ag Rentals",
    location: "Fresno, CA",
    listings: 9,
    rentals: 141,
    rating: 4.9,
    speciality: "Farm machinery",
    tone: "bg-lime-600/15 text-lime-700 dark:text-lime-300",
  },
]

export function OwnerSpotlight() {
  return (
    <section className="section border-y border-border/70 bg-card/40">
      <div className="shell">
        <SectionHeading
          eyebrow="Trusted equipment owners"
          title={
            <>
              People who maintain
              <span className="text-muted-foreground"> their machines.</span>
            </>
          }
          description="Owners on RigRent are vetted, rated and reviewed after every handover. Here are a few of the crews keeping jobs moving."
          action={{ label: "Explore their gear", href: "/equipment" }}
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {owners.map((owner, index) => (
            <Reveal key={owner.name} delay={index * 0.07}>
              <div className="group flex h-full flex-col rounded-2xl border border-border bg-background p-5">
                <div className="flex items-start justify-between">
                  <Avatar
                    name={owner.name}
                    className={`size-12 text-[0.7rem] ${owner.tone}`}
                  />
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-1 text-[0.6rem] font-semibold text-emerald-700 dark:text-emerald-300">
                    <BadgeCheck className="size-3" />
                    Verified
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-semibold">
                  {owner.name}
                </h3>
                <p className="text-[0.72rem] text-muted-foreground">
                  {owner.company}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[0.7rem] text-muted-foreground">
                  <MapPin className="size-3" />
                  {owner.location}
                </p>

                <div className="mt-4 flex items-center gap-2 text-[0.68rem]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 font-medium">
                    <Star className="size-3 fill-signal text-signal" />
                    {owner.rating.toFixed(1)}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-1 font-medium text-muted-foreground">
                    {owner.listings} listings
                  </span>
                  <span className="rounded-full bg-muted px-2 py-1 font-medium text-muted-foreground">
                    {owner.rentals} rentals
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                  <span className="text-[0.68rem] text-muted-foreground">
                    {owner.speciality}
                  </span>
                  <Link
                    href="/equipment"
                    className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-primary transition group-hover:gap-2"
                  >
                    View gear
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
