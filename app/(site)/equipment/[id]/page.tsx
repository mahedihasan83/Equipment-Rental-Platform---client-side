import type { Metadata } from "next"

import { EquipmentDetails } from "@/components/equipment/equipment-details"

type PageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  return {
    title: "Equipment details",
    description: `View availability, rental terms and pricing for equipment ${id} on RigRent.`,
  }
}

export default async function EquipmentDetailsPage({ params }: PageProps) {
  const { id } = await params
  return <EquipmentDetails id={id} />
}
