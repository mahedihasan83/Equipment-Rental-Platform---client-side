"use client"

import { ArrowRight, Camera, Check } from "lucide-react"

import { ActionLink } from "@/components/ui/action"
import { Reveal } from "@/components/reveal"

export function HomeCta() {
  return (
    <section className="section">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0e231b] px-6 py-12 text-[#f4f1e8] sm:px-10 sm:py-16 lg:px-14">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
                backgroundSize: "52px 52px",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-16 size-72 rounded-full bg-signal/25 blur-3xl"
            />

            <div className="relative grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
              <div>
                <p className="font-mono text-[0.6rem] tracking-[0.2em] text-white/45 uppercase">
                  Start your next project
                </p>
                <h2 className="mt-4 max-w-2xl font-display text-3xl leading-[1.02] font-semibold tracking-tight sm:text-[2.7rem]">
                  Good gear is expensive.
                  <br />
                  <span className="text-signal">Renting it isn’t.</span>
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/60">
                  Set up a free account in under a minute. Browse verified
                  listings, book instantly and keep every receipt in one place.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <ActionLink href="/equipment" variant="signal" size="lg" className="group">
                    Find equipment
                    <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                  </ActionLink>
                  <ActionLink
                    href="/register?role=owner"
                    size="lg"
                    variant="outline"
                    className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                  >
                    List your equipment
                  </ActionLink>
                </div>

                <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.72rem] text-white/55">
                  {["No listing fees", "Stripe-secured payments", "Free cancellation up to 48h"].map(
                    (item) => (
                      <li key={item} className="flex items-center gap-1.5">
                        <Check className="size-3.5 text-signal" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <div className="hidden justify-self-end lg:block">
                <div className="relative flex size-52 rotate-[-6deg] flex-col items-center justify-center rounded-full border border-white/15 bg-white/5 text-center backdrop-blur">
                  <Camera className="size-7 text-signal" />
                  <p className="mt-3 font-display text-2xl font-semibold">3,200+</p>
                  <p className="mt-1 max-w-28 text-[0.62rem] leading-snug tracking-wide text-white/55 uppercase">
                    pieces of gear ready to rent
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
