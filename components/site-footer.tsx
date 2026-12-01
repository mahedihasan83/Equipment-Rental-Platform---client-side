"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react"
import { toast } from "sonner"

import { Logo } from "@/components/brand/logo"
import { DEMO_MODE } from "@/lib/api"
import { FOOTER_LINKS, SITE } from "@/lib/constants"
import { validateEmail } from "@/lib/validation"
import { cn } from "@/lib/utils"

const socials = [
  {
    label: "X",
    href: "https://x.com",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    path: "M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.96.24 2.65.51.71.28 1.31.65 1.91 1.25.6.6.97 1.2 1.25 1.91.27.69.46 1.48.51 2.65.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.24 1.96-.51 2.65a5.3 5.3 0 0 1-1.25 1.91c-.6.6-1.2.97-1.91 1.25-.69.27-1.48.46-2.65.51-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.96-.24-2.65-.51a5.3 5.3 0 0 1-1.91-1.25 5.3 5.3 0 0 1-1.25-1.91c-.27-.69-.46-1.48-.51-2.65C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.24-1.96.51-2.65.28-.71.65-1.31 1.25-1.91.6-.6 1.2-.97 1.91-1.25.69-.27 1.48-.46 2.65-.51C8.42 2.21 8.8 2.2 12 2.2zm0 5.04a4.76 4.76 0 1 0 0 9.52 4.76 4.76 0 0 0 0-9.52zm0 7.85a3.09 3.09 0 1 1 0-6.18 3.09 3.09 0 0 1 0 6.18zm6.06-8.04a1.11 1.11 0 1 1-2.23 0 1.11 1.11 0 0 1 2.23 0z",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    path: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-.95 1.83-1.95 3.76-1.95 4.02 0 4.76 2.5 4.76 5.76V21h-4v-5.6c0-1.34-.03-3.06-1.9-3.06-1.9 0-2.19 1.45-2.19 2.96V21H9z",
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    path: "M23.5 7.2a3 3 0 0 0-2.1-2.1C19.5 4.6 12 4.6 12 4.6s-7.5 0-9.4.5A3 3 0 0 0 .5 7.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-4.8zM9.6 15.6V8.4L15.8 12z",
  },
]

export function SiteFooter() {
  const [email, setEmail] = React.useState("")

  function subscribe(event: React.FormEvent) {
    event.preventDefault()
    if (!validateEmail(email)) {
      toast.error("Enter a valid email to subscribe")
      return
    }
    toast.success("You're on the list", {
      description: "New listings and rental tips, twice a month. No spam.",
    })
    setEmail("")
  }

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-[#0e231b] text-[#f4f1e8]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="shell relative py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="max-w-lg">
            <Logo className="text-[#f4f1e8]" />
            <h2 className="mt-7 font-display text-3xl leading-[1.05] font-semibold tracking-tight sm:text-[2.4rem]">
              Gear up quickly.
              <br />
              <span className="text-white/45">Pay safely. Build more.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
              Join 480+ verified owners renting everything from excavators to
              cinema cameras. One account, one checkout, zero drama.
            </p>

            <form onSubmit={subscribe} className="mt-7 max-w-md">
              <label
                htmlFor="footer-email"
                className="mb-2 block font-mono text-[0.58rem] tracking-[0.18em] text-white/45 uppercase"
              >
                New listings in your inbox
              </label>
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 pl-4">
                <Mail className="size-4 shrink-0 text-white/40" />
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  className="h-9 w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/35"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-signal text-signal-foreground transition hover:brightness-110"
                >
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {Object.entries(FOOTER_LINKS).map(([title, links]) => (
              <div key={title}>
                <p className="font-mono text-[0.58rem] tracking-[0.18em] text-white/40 uppercase">
                  {title}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/65 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="col-span-2 sm:col-span-3">
              <p className="font-mono text-[0.58rem] tracking-[0.18em] text-white/40 uppercase">
                Studio
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/65">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-white/35" />
                  {SITE.address}
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="size-4 shrink-0 text-white/35" />
                  <a href={`mailto:${SITE.supportEmail}`} className="hover:text-white">
                    {SITE.supportEmail}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="size-4 shrink-0 text-white/35" />
                  <a href={`tel:${SITE.phone}`} className="hover:text-white">
                    {SITE.phone}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/45">
            <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
            <span className="hidden h-3 w-px bg-white/20 sm:block" />
            <span>Built with Next.js, Express &amp; Stripe</span>
            {DEMO_MODE && (
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[0.55rem] tracking-[0.14em] text-white/60 uppercase">
                Demo data
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className={cn(
                  "grid size-9 place-items-center rounded-full border border-white/12 text-white/60 transition hover:border-white/30 hover:text-white",
                )}
              >
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                  <path d={social.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
