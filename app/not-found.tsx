import Link from "next/link"
import { Compass, Home, PackageSearch } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { ActionLink } from "@/components/ui/action"

export const metadata = {
  title: "Page not found",
}

export default function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center bg-background px-5">
      <div className="w-full max-w-xl text-center">
        <Link href="/" className="inline-block">
          <Logo />
        </Link>

        <p className="mt-10 font-display text-[6rem] leading-none font-semibold tracking-[-0.06em] text-muted-foreground/25">
          404
        </p>
        <h1 className="-mt-2 font-display text-3xl font-semibold tracking-tight">
          This page isn’t on site.
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          The link may be out of date, or the equipment listing was removed by its
          owner. Here are a couple of better routes.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <ActionLink href="/equipment">
            <PackageSearch className="size-4" />
            Browse equipment
          </ActionLink>
          <ActionLink href="/" variant="outline">
            <Home className="size-4" />
            Back to home
          </ActionLink>
        </div>

        <p className="mt-6 inline-flex items-center gap-1.5 text-[0.68rem] text-muted-foreground">
          <Compass className="size-3.5" />
          Try searching by category, location or brand.
        </p>
      </div>
    </div>
  )
}
