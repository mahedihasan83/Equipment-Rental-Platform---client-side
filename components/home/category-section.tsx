"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { Reveal } from "@/components/reveal"
import { SectionHeading } from "@/components/section-heading"
import { CATEGORIES } from "@/lib/constants"

export function CategorySection() {
  return (
    <section id="categories" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow="Browse by category"
          title={
            <>
              Every kind of gear,
              <span className="text-muted-foreground"> one marketplace.</span>
            </>
          }
          description="Six specialist categories, each curated by people who actually use the equipment. Filter by category, price and availability to find your fit."
          action={{ label: "All equipment", href: "/equipment" }}
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category, index) => (
            <Reveal key={category.name} delay={index * 0.05}>
              <Link
                href={`/equipment?category=${encodeURIComponent(category.name)}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-border"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08170f]/90 via-[#08170f]/30 to-transparent" />

                <span className="absolute top-4 left-4 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 font-mono text-[0.54rem] tracking-[0.14em] text-white/85 uppercase backdrop-blur">
                  0{index + 1}
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="font-display text-xl leading-tight font-semibold text-white">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 max-w-[92%] text-[0.76rem] leading-relaxed text-white/70">
                    {category.blurb}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-white">
                    Explore category
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
