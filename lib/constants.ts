import type { RentalType } from "./types"

export const SITE = {
  name: "RigRent",
  tagline: "The equipment marketplace built for people who build things.",
  description:
    "RigRent connects equipment owners with customers who need reliable gear for a day, a week or a season. Browse verified listings, book in minutes and pay securely with Stripe.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://rigrent.vercel.app",
  supportEmail: "hello@rigrent.app",
  phone: "+1 (415) 555-0142",
  address: "1180 Harbor Works, Oakland, CA",
} as const

export const TOKEN_COOKIE = "rigrent_token"

export const CATEGORIES = [
  {
    name: "Construction Equipment",
    slug: "Construction Equipment",
    blurb: "Excavators, drills, scaffolding and site essentials.",
    image:
      "https://images.unsplash.com/photo-1517089596392-fb9a9033e05b?auto=format&fit=crop&w=900&q=80",
    accent: "from-amber-500/85 to-amber-700/80",
  },
  {
    name: "Photography Equipment",
    slug: "Photography Equipment",
    blurb: "Mirrorless bodies, cinema lenses and aerial rigs.",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    accent: "from-emerald-600/85 to-emerald-900/80",
  },
  {
    name: "Vehicles & Transportation",
    slug: "Vehicles & Transportation",
    blurb: "Box trucks, premium cars and two wheels for the city.",
    image:
      "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=900&q=80",
    accent: "from-sky-600/85 to-sky-900/80",
  },
  {
    name: "Agriculture Equipment",
    slug: "Agriculture Equipment",
    blurb: "Tractors, field tools and seasonal farm machinery.",
    image:
      "https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=900&q=80",
    accent: "from-lime-600/85 to-lime-900/80",
  },
  {
    name: "Electronics",
    slug: "Electronics",
    blurb: "Projectors, PA systems and production-ready hardware.",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    accent: "from-indigo-600/85 to-indigo-900/80",
  },
  {
    name: "Event Equipment",
    slug: "Event Equipment",
    blurb: "Marquees, banquet sets, staging and lighting.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
    accent: "from-rose-600/85 to-rose-900/80",
  },
] as const

export const CATEGORY_NAMES = CATEGORIES.map((category) => category.name)

export const RENTAL_TYPES: {
  value: RentalType
  label: string
  short: string
}[] = [
  { value: "daily", label: "Per day", short: "day" },
  { value: "weekly", label: "Per week", short: "week" },
  { value: "monthly", label: "Per month", short: "month" },
]

export const SORT_OPTIONS = [
  { value: "recent", label: "Recently added" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "rating", label: "Top rated" },
]

export const CONDITION_OPTIONS: {
  value: "new" | "excellent" | "good" | "fair"
  label: string
}[] = [
  { value: "new", label: "Brand new" },
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
]

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "All Equipment", href: "/equipment" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Why RigRent", href: "/#why-us" },
  { label: "Reviews", href: "/#reviews" },
]

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Find the right gear",
    body: "Search 3,000+ verified listings by category, rental type, location and budget. Every owner is vetted before a listing goes live.",
  },
  {
    step: "02",
    title: "Book your dates",
    body: "Pick a start and end date, choose your quantity and send the request. Availability is checked against live inventory instantly.",
  },
  {
    step: "03",
    title: "Pay & get to work",
    body: "Checkout securely with Stripe. Your booking is confirmed straight away and the owner is notified with pickup details.",
  },
]

export const WHY_US = [
  {
    icon: "shield",
    title: "Verified owners only",
    body: "Every seller passes an ID and ownership check before their first listing is approved by our team.",
  },
  {
    icon: "wallet",
    title: "Transparent pricing",
    body: "Daily, weekly and monthly rates are published up front. No hidden fees, no surprise deposits.",
  },
  {
    icon: "calendar",
    title: "Flexible rental windows",
    body: "Rent for a single afternoon or an entire season. Extend or return early with a single request.",
  },
  {
    icon: "card",
    title: "Stripe-secured payments",
    body: "Card details never touch our servers. Every transaction is encrypted and receipted automatically.",
  },
]

export const REVIEWS = [
  {
    name: "Maya Rodriguez",
    role: "Site Manager, Brightline Builds",
    rating: 5,
    body: "We rented an excavator on a Friday afternoon and had it on site by Saturday morning. The owner walked us through the controls and the invoice matched the quote exactly.",
    initials: "MR",
    tone: "bg-emerald-700 text-white",
  },
  {
    name: "Daniel Okafor",
    role: "Freelance Photographer",
    rating: 5,
    body: "The Sony kit arrived spotless with three charged batteries. Booking and paying took under three minutes — this is how gear rental should feel.",
    initials: "DO",
    tone: "bg-amber-500 text-amber-950",
  },
  {
    name: "Priya Nair",
    role: "Events Producer, Northlight Studio",
    rating: 4,
    body: "We furnished a 200-guest wedding entirely through RigRent. The owner was responsive and the marquee was in better shape than the photos suggested.",
    initials: "PN",
    tone: "bg-sky-700 text-white",
  },
  {
    name: "Tom Whitaker",
    role: "Farm Operations Lead",
    rating: 5,
    body: "The tractor had 90 hours on it and ran like new. Being able to rent monthly instead of financing a machine saved our season.",
    initials: "TW",
    tone: "bg-lime-700 text-white",
  },
  {
    name: "Aisha Bello",
    role: "Founder, Frame & Field",
    rating: 5,
    body: "I list four camera bodies here and the dashboard does the admin for me. Payouts are clear and bookings are confirmed without endless messages.",
    initials: "AB",
    tone: "bg-rose-700 text-white",
  },
  {
    name: "Leo Martens",
    role: "Production Coordinator",
    rating: 5,
    body: "The PA system was delivered, set up and tested before our soundcheck. Support answered on the first ring when we needed an extra cable.",
    initials: "LM",
    tone: "bg-indigo-700 text-white",
  },
]

export const STATS = [
  { value: "3,200+", label: "Equipment listings" },
  { value: "12,400", label: "Completed rentals" },
  { value: "480", label: "Verified owners" },
  { value: "4.9/5", label: "Average rating" },
]

export const FOOTER_LINKS = {
  explore: [
    { label: "All equipment", href: "/equipment" },
    { label: "Construction", href: "/equipment?category=Construction+Equipment" },
    { label: "Photography", href: "/equipment?category=Photography+Equipment" },
    { label: "Event equipment", href: "/equipment?category=Event+Equipment" },
  ],
  account: [
    { label: "Create account", href: "/register" },
    { label: "Sign in", href: "/login" },
    { label: "Customer dashboard", href: "/dashboard/rentals" },
    { label: "Become an owner", href: "/register?role=owner" },
  ],
  company: [
    { label: "Why RigRent", href: "/#why-us" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Reviews", href: "/#reviews" },
    { label: "Contact", href: "/#contact" },
  ],
}
