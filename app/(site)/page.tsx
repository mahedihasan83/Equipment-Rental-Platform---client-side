import type { Metadata } from "next"

import { CategorySection } from "@/components/home/category-section"
import { FeaturedEquipment } from "@/components/home/featured-equipment"
import { Hero } from "@/components/home/hero"
import { HomeCta } from "@/components/home/home-cta"
import { HowItWorks, WhyUs } from "@/components/home/how-it-works"
import { OwnerSpotlight } from "@/components/home/owner-spotlight"
import { ReviewsSection } from "@/components/home/reviews"
import { SITE } from "@/lib/constants"

export const metadata: Metadata = {
  title: `${SITE.name} — Rent professional equipment by the day, week or month`,
  description: SITE.description,
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategorySection />
      <FeaturedEquipment />
      <HowItWorks />
      <WhyUs />
      <OwnerSpotlight />
      <ReviewsSection />
      <HomeCta />
    </>
  )
}
