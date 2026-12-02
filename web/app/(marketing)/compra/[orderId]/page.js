import OrderConfirmation from "@/components/shop/OrderConfirmation"
import { getOrderById } from "@/lib/checkout/store"

export async function generateMetadata({ params }) {
  const { orderId } = await params
  return { title: `Pedido ${orderId} | The Good Co.` }
}

export default async function OrderConfirmationPage({ params }) {
  const { orderId } = await params
  const serverOrder = await getOrderById(orderId)

  return <OrderConfirmation orderId={orderId} serverOrder={serverOrder} />
}
