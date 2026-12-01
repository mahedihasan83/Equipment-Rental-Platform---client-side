import type { Metadata, Viewport } from "next"
import { Bricolage_Grotesque, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google"

import "./globals.css"
import { Providers } from "@/components/providers"
import { SITE } from "@/lib/constants"
import { cn } from "@/lib/utils"

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display-src",
  display: "swap",
})

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
})

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-src",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Rent professional equipment by the day, week or month`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "equipment rental",
    "construction equipment hire",
    "camera rental",
    "event equipment",
    "heavy machinery rental",
    "RigRent",
  ],
  openGraph: {
    title: `${SITE.name} — Equipment rental marketplace`,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — Equipment rental marketplace`,
    description: SITE.description,
  },
  icons: {
    icon: "/favicon.ico",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#10201a" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn(
        "antialiased",
        display.variable,
        body.variable,
        mono.variable,
      )}
    >
      <body className="min-h-svh bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
