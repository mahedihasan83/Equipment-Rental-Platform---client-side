"use client"

import { Quote, Star } from "lucide-react"

import { Reveal } from "@/components/reveal"
import { Avatar } from "@/components/ui/avatar"
import { REVIEWS } from "@/lib/constants"
import { cn } from "@/lib/utils"

function Stars({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-0.5", className)} aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={cn(
            "size-3.5",
            index < count ? "fill-signal text-signal" : "fill-muted text-muted",
          )}
        />
      ))}
    </div>
  )
}

export function ReviewsSection() {
  return (
    <section id="reviews" className="section">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow eyebrow-dot">Customer reviews</p>
            <h2 className="display-2 mt-3.5">
              Trusted on site
              <br />
              <span className="text-muted-foreground">and on set.</span>
            </h2>
            <p className="lead mt-4 max-w-sm">
              Real feedback from renters and owners across construction,
              photography, agriculture and events.
            </p>

            <div className="mt-7 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-end gap-3">
                <span className="font-display text-5xl leading-none font-semibold">
                  4.9
                </span>
                <div className="pb-1">
                  <Stars count={5} />
                  <p className="mt-1 text-[0.7rem] text-muted-foreground">
                    1,284 verified rentals
                  </p>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                {[
                  { label: "5 stars", value: 92 },
                  { label: "4 stars", value: 6 },
                  { label: "3 stars", value: 2 },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-3">
                    <span className="w-12 text-[0.65rem] text-muted-foreground">
                      {row.label}
                    </span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-signal"
                        style={{ width: `${row.value}%` }}
                      />
                    </span>
                    <span className="w-8 text-right font-mono text-[0.6rem] text-muted-foreground">
                      {row.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {REVIEWS.map((review, index) => (
              <Reveal key={review.name} delay={(index % 2) * 0.06}>
                <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between">
                    <Stars count={review.rating} />
                    <Quote className="size-5 text-border" />
                  </div>
                  <blockquote className="mt-3 flex-1 text-[0.85rem] leading-relaxed text-foreground/85">
                    “{review.body}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                    <Avatar
                      name={review.name}
                      className={cn("size-9 text-[0.6rem]", review.tone)}
                    />
                    <div>
                      <p className="text-[0.78rem] font-semibold">{review.name}</p>
                      <p className="text-[0.65rem] text-muted-foreground">
                        {review.role}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
