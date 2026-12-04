import Image from "next/image"
import Link from "next/link"
import { Quote, ShieldCheck, Sparkles, Star } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/theme-toggle"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden bg-[#0e231b] lg:block">
        <Image
          src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1400&q=85"
          alt="Construction site at golden hour"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08170f] via-[#08170f]/55 to-[#08170f]/25" />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative flex h-full flex-col justify-between p-10 text-[#f4f1e8] xl:p-14">
          <Link href="/">
            <Logo className="text-[#f4f1e8]" />
          </Link>

          <div className="max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[0.56rem] tracking-[0.16em] text-white/70 uppercase backdrop-blur">
              <Sparkles className="size-3 text-signal" />
              3,200+ listings · 480 owners
            </span>
            <h1 className="mt-5 font-display text-[2.7rem] leading-[1.02] font-semibold tracking-tight xl:text-5xl">
              Built for the people
              <br />
              who <span className="text-signal">build things.</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
              One account for renting gear, listing your equipment and keeping
              every booking, invoice and payout in one calm place.
            </p>

            <figure className="mt-8 rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur">
              <Quote className="size-5 text-white/30" />
              <blockquote className="mt-2 text-[0.82rem] leading-relaxed text-white/75">
                “We furnished a 200-guest wedding entirely through RigRent. The
                owner was responsive and the marquee was better than the
                photos.”
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-signal font-mono text-[0.6rem] font-bold text-signal-foreground">
                  PN
                </span>
                <div>
                  <p className="text-[0.75rem] font-semibold">Priya Nair</p>
                  <p className="text-[0.62rem] text-white/45">
                    Events Producer · Northlight Studio
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className="size-3 fill-signal text-signal"
                    />
                  ))}
                </div>
              </figcaption>
            </figure>
          </div>

          <div className="flex items-center gap-2 text-[0.68rem] text-white/40">
            <ShieldCheck className="size-4" />
            Owner-verified listings · Stripe-secured payments
          </div>
        </div>
      </aside>

      <main className="flex flex-col bg-background">
        <div className="flex items-center justify-between p-5 sm:px-8 lg:justify-end">
          <Link href="/" className="lg:hidden">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-start justify-center px-5 pt-2 pb-12 sm:px-8 lg:items-center lg:pt-0">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <p className="px-6 pb-6 text-center text-[0.68rem] text-muted-foreground">
          By continuing you agree to the RigRent rental terms and privacy
          policy.
        </p>
      </main>
    </div>
  )
}
