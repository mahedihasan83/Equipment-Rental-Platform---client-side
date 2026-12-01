"use client"

import {
  CalendarDays,
  CreditCard,
  ShieldCheck,
  Wallet,
} from "lucide-react"

import { Reveal } from "@/components/reveal"
import { SectionHeading } from "@/components/section-heading"
import { HOW_IT_WORKS, WHY_US } from "@/lib/constants"

const whyIcons = {
  shield: ShieldCheck,
  wallet: Wallet,
  calendar: CalendarDays,
  card: CreditCard,
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section">
      <div className="shell">
        <SectionHeading
          align="center"
          eyebrow="How it works"
          title={
            <>
              From “we need a rig” to
              <span className="text-muted-foreground"> “it’s on site”</span>
            </>
          }
          description="No phone tag, no paper contracts. Three clear steps, one secure checkout."
        />

        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="absolute top-8 right-[12%] left-[12%] hidden border-t-2 border-dashed border-border lg:block"
          />
          <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">
            {HOW_IT_WORKS.map((step, index) => (
              <Reveal key={step.step} delay={index * 0.1}>
                <div className="relative flex flex-col items-center text-center">
                  <span className="relative z-10 grid size-16 place-items-center rounded-2xl border border-border bg-card font-display text-xl font-semibold shadow-sm">
                    {step.step}
                    <span className="absolute -top-1.5 -right-1.5 size-3.5 rounded-full border-2 border-background bg-signal" />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function WhyUs() {
  return (
    <section
      id="why-us"
      className="section border-y border-border/70 bg-card/40"
    >
      <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <p className="eyebrow eyebrow-dot">Why RigRent</p>
          <h2 className="display-2 mt-3.5">
            Built like a
            <br />
            <span className="text-muted-foreground">toolbox, not a</span>
            <br />
            classifieds board.
          </h2>
          <p className="lead mt-5 max-w-md">
            We obsess over the boring parts — verification, availability,
            deposits and receipts — so you can focus on the job.
          </p>

          <dl className="mt-8 grid max-w-md grid-cols-2 gap-4">
            <div className="rounded-2xl border border-border bg-background p-4">
              <dt className="font-mono text-[0.56rem] tracking-[0.14em] text-muted-foreground uppercase">
                Avg. booking time
              </dt>
              <dd className="mt-1.5 font-display text-2xl font-semibold">3 min</dd>
            </div>
            <div className="rounded-2xl border border-border bg-background p-4">
              <dt className="font-mono text-[0.56rem] tracking-[0.14em] text-muted-foreground uppercase">
                On-time handover
              </dt>
              <dd className="mt-1.5 font-display text-2xl font-semibold">98.4%</dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {WHY_US.map((feature, index) => {
            const Icon = whyIcons[feature.icon as keyof typeof whyIcons]
            return (
              <Reveal key={feature.title} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-border bg-background p-6 transition hover:border-foreground/20">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/8 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.body}
                  </p>
                </div>
              </Reveal>
            )
          })}

          <Reveal delay={0.24} className="sm:col-span-2">
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/15 bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-lg font-semibold">
                  Own equipment? Put it to work.
                </h3>
                <p className="mt-1 text-sm text-primary-foreground/70">
                  List in minutes, approve bookings and get paid to your account.
                </p>
              </div>
              <a
                href="/register?role=owner"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-signal px-5 text-sm font-semibold text-signal-foreground transition hover:brightness-105"
              >
                Become an owner
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
