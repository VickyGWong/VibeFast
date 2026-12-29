import { NextResponse } from "next/server"
import { getCharge } from "@/lib/openpay/server"
import { getOrderByChargeId, updateOrder } from "@/lib/checkout/store"

export const runtime = "nodejs"

/** OpenPay regresa aquí después de 3D Secure con ?id=ID_DEL_CARGO */
export async function GET(request) {
  const chargeId = new URL(request.url).searchParams.get("id")
  const origin = new URL(request.url).origin

  if (!chargeId) {
    return NextResponse.redirect(`${origin}/compra`)
  }

  try {
    const charge = await getCharge(chargeId)
    const order = await getOrderByChargeId(chargeId)
    if (!order) {
      return NextResponse.redirect(`${origin}/compra`)
    }

    if (charge.status === "completed") {
      await updateOrder(order.id, {
        paymentStatus: "paid",
        status: "confirmed",
        paidAt: new Date().toISOString(),
        payment: { ...(order.payment || {}), chargeId, status: charge.status, redirectUrl: null },
      })
    } else if (charge.status === "failed") {
      await updateOrder(order.id, {
        paymentStatus: "failed",
        status: "cancelled",
        payment: { ...(order.payment || {}), chargeId, status: charge.status, redirectUrl: null },
      })
    }

    return NextResponse.redirect(`${origin}/compra/${order.id}`)
  } catch (error) {
    console.error("[openpay] retorno 3D Secure", error?.message || error)
    return NextResponse.redirect(`${origin}/compra`)
  }
}
