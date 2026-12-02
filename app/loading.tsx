import { PageLoader } from "@/components/ui/spinner"

export default function Loading() {
  return (
    <div className="grid min-h-svh place-items-center">
      <PageLoader label="Loading RigRent" />
    </div>
  )
}
