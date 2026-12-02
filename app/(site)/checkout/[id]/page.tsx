import { CheckoutView } from "@/components/checkout/checkout-view"

export const metadata = {
  title: "Checkout",
  description: "Review your rental and complete payment securely with Stripe.",
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <CheckoutView id={id} />
}
