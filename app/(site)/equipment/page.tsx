import { Suspense } from "react"

import { EquipmentBrowser } from "@/components/equipment/equipment-browser"
import { PageLoader } from "@/components/ui/spinner"

export const metadata = {
  title: "All equipment",
  description:
    "Browse approved construction, photography, vehicle, agriculture, electronics and event equipment available to rent.",
}

export default function EquipmentPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading equipment" />}>
      <EquipmentBrowser />
    </Suspense>
  )
}
