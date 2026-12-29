import { NextResponse } from "next/server"
import config from "@/config"
import { getCharge } from "@/lib/openpay/server"
import { getOrderByChargeId, getOrderById, updateOrder } from "@/lib/checkout/store"
import { sendEmail } from "@/lib/resend/send"
import { formatPrice } from "@/lib/whatsapp"

export const runtime = "nodejs"

/**
 * OpenPay avisa cuando un cargo cambia de estado.
 * No confiamos solo en el aviso: volvemos a consultar el cargo con la llave privada.
 */
export async function POST(request) {
  try {
    const event = await request.json()
    const type = String(event?.type || "")

    // OpenPay pide responder 200 al verificar el webhook.
    if (type === "verification") {
      console.info("[openpay] verificación de webhook recibida")
      return NextResponse.json({ ok: true })
    }

    const chargeId = event?.transaction?.id
    if (!chargeId || typeof chargeId !== "string") {
      return NextResponse.json({ ok: true })
    }

    const charge = await getCharge(chargeId)
    const rawOrderId = charge.order_id ? String(charge.order_id) : ""
    const orderId = rawOrderId.endsWith("-3DS") ? rawOrderId.slice(0, -4) : rawOrderId
    const order =
      (await getOrderByChargeId(chargeId)) ||
      (orderId ? await getOrderById(orderId) : null)

    if (!order) {
      console.warn("[openpay] cargo sin pedido", chargeId)
      return NextResponse.json({ ok: true })
    }

    if (charge.status === "completed" && order.paymentStatus !== "paid") {
      await updateOrder(order.id, {
        paymentStatus: "paid",
        status: "confirmed",
        paidAt: new Date().toISOString(),
        payment: { ...(order.payment || {}), chargeId, status: charge.status },
      })
      try {
        await sendEmail({
          to: config.email.supportEmail,
          subject: `Pago recibido ${order.id} — $${formatPrice(order.totalCents)} MXN`,
          body: `El pedido ${order.id} ya está pagado (${order.paymentLabel}). Total: $${formatPrice(order.totalCents)} MXN.`,
        })
      } catch (emailFailure) {
        console.error("[openpay] aviso de pago", emailFailure)
      }
    } else if (charge.status === "failed" || charge.status === "cancelled") {
      await updateOrder(order.id, {
        paymentStatus: charge.status === "cancelled" ? "cancelled" : "failed",
        payment: { ...(order.payment || {}), chargeId, status: charge.status },
      })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("[openpay] webhook", error?.message || error)
    // OpenPay reintenta si no recibe 200. Respondemos 200 para no duplicar procesos
    // cuando el fallo es nuestro y el siguiente aviso lo corrige.
    return NextResponse.json({ ok: true })
  }
}
