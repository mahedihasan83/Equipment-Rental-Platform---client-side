import { cn } from "@/lib/utils"
import { initials } from "@/lib/format"

export function Avatar({
  src,
  name,
  className,
  ring = false,
}: {
  src?: string
  name?: string
  className?: string
  ring?: boolean
}) {
  return (
    <span
      className={cn(
        "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 font-mono text-[0.7rem] font-semibold text-primary uppercase",
        ring && "ring-2 ring-background",
        className,
      )}
    >
      {src ? (
        // Remote avatars come from arbitrary hosts (Google, imgbb), so the
        // native image element keeps them renderable without host allow-lists.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name ? `${name} avatar` : "User avatar"}
          className="size-full object-cover"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  )
}
