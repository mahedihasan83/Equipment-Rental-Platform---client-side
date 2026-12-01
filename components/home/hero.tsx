"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ShieldCheck,
  Star,
} from "lucide-react"

import { ActionLink } from "@/components/ui/action"
import { Avatar } from "@/components/ui/avatar"
import { STATS, SITE } from "@/lib/constants"
import { useAuth } from "@/lib/auth-provider"

const crews = [
  { name: "Maya Rodriguez", initials: "MR" },
  { name: "Daniel Okafor", initials: "DO" },
  { name: "Priya Nair", initials: "PN" },
  { name: "Tom Whitaker", initials: "TW" },
]

export function Hero() {
  const reduce = useReducedMotion()
  const { user } = useAuth()
  const startHref = user ? "/equipment" : "/register"

  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
        }

  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_10%_0%,color-mix(in_oklab,var(--signal)_18%,transparent),transparent_60%),radial-gradient(60%_50%_at_95%_25%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="grid-paper absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
      />

      <div className="shell grid gap-14 py-14 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-12 lg:py-24">
        <div>
          <motion.div {...fadeUp(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 py-1.5 pr-3.5 pl-1.5 text-[0.72rem] font-medium shadow-sm backdrop-blur">
              <span className="rounded-full bg-signal px-2.5 py-1 font-mono text-[0.56rem] font-semibold tracking-[0.12em] text-signal-foreground uppercase">
                New
              </span>
              240 machines added this week
              <span className="size-1.5 rounded-full bg-emerald-500" />
            </span>
          </motion.div>

          <motion.h1 {...fadeUp(0.08)} className="display-1 mt-6">
            The right rig,
            <br />
            right when you
            <span className="relative ml-2 inline-block">
              <span className="relative z-10">need it.</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 220 22"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-3 w-full text-signal"
              >
                <path
                  d="M3 15c46-9 92-12 152-7 21 2 42 4 62 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p {...fadeUp(0.16)} className="lead mt-7 max-w-xl">
            {SITE.name} is the rental marketplace for crews, creators and
            growers. Find verified equipment near you, book it by the day or
            season, and pay through Stripe with total peace of mind.
          </motion.p>

          <motion.div
            {...fadeUp(0.24)}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <ActionLink href="/equipment" size="lg" className="group">
              Browse equipment
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </ActionLink>
            <ActionLink href={startHref} variant="outline" size="lg">
              {user ? "List your equipment" : "Create an account"}
            </ActionLink>
          </motion.div>

          <motion.div
            {...fadeUp(0.32)}
            className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {crews.map((crew, index) => (
                  <Avatar
                    key={crew.name}
                    name={crew.name}
                    ring
                    className={`size-9 text-[0.58rem] ${index % 2 ? "bg-signal/25 text-signal-foreground" : "bg-primary/15 text-primary"}`}
                  />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-[0.72rem] font-semibold">
                  <Star className="size-3.5 fill-signal text-signal" />
                  4.9 average
                  <span className="font-normal text-muted-foreground">
                    · 12,400 rentals
                  </span>
                </div>
                <p className="text-[0.68rem] text-muted-foreground">
                  Trusted by 2,400+ crews across the Bay Area
                </p>
              </div>
            </div>

            <div className="hidden h-9 w-px bg-border sm:block" />

            <div className="flex items-center gap-2 text-[0.72rem] text-muted-foreground">
              <ShieldCheck className="size-4 text-emerald-600" />
              Owner-verified listings
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? undefined : { opacity: 0, scale: 0.94, rotate: 2 }}
          animate={reduce ? undefined : { opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-xl lg:max-w-none"
        >
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -top-5 -left-5 hidden size-24 rounded-full border-[10px] border-signal/30 sm:block"
            />
            <div className="relative aspect-[5/4.4] overflow-hidden rounded-[2rem] border border-border bg-muted shadow-[0_40px_90px_-40px_rgba(14,36,27,0.55)]">
              <Image
                src="https://images.unsplash.com/photo-1517089596392-fb9a9033e05b?auto=format&fit=crop&w=1300&q=85"
                alt="Excavators working on an earthworks site"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f17]/55 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4 rounded-2xl bg-background/95 p-3 pr-5 shadow-lg backdrop-blur">
                <p className="font-mono text-[0.54rem] tracking-[0.16em] text-muted-foreground uppercase">
                  Featured rig
                </p>
                <p className="mt-1 font-display text-sm font-semibold">
                  CAT 320 Excavator
                </p>
                <p className="text-[0.68rem] text-muted-foreground">
                  Oakland, CA · 2 available
                </p>
              </div>
            </div>

            <motion.div
              initial={reduce ? undefined : { opacity: 0, y: 14 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="absolute -top-4 right-3 flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xl sm:right-5"
            >
              <span className="grid size-8 place-items-center rounded-full bg-emerald-600/12 text-emerald-600">
                <CalendarCheck className="size-4" />
              </span>
              <div>
                <p className="text-[0.72rem] leading-none font-semibold">
                  Booking confirmed
                </p>
                <p className="mt-1 text-[0.6rem] text-muted-foreground">
                  Sat, 9:00 AM · paid
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={reduce ? undefined : { opacity: 0, y: 14 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.5 }}
              className="absolute right-2 -bottom-6 flex items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-4 shadow-xl sm:right-6"
            >
              <span className="grid size-9 place-items-center rounded-full bg-signal text-signal-foreground">
                <BadgeCheck className="size-4.5" />
              </span>
              <div>
                <p className="text-[0.7rem] leading-none font-semibold">
                  100% verified owners
                </p>
                <p className="mt-1 text-[0.6rem] text-muted-foreground">
                  ID &amp; ownership checked
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <div className="border-t border-border/70 bg-card/45">
        <div className="shell grid grid-cols-2 divide-border/70 sm:grid-cols-4 sm:divide-x">
          {STATS.map((stat, index) => (
            <div
              key={stat.label}
              className={`px-2 py-6 sm:px-6 ${index < 2 ? "border-b border-border/70 sm:border-b-0" : ""}`}
            >
              <p className="font-display text-2xl font-semibold tracking-tight sm:text-[1.7rem]">
                {stat.value}
              </p>
              <p className="mt-1 font-mono text-[0.56rem] tracking-[0.14em] text-muted-foreground uppercase">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
