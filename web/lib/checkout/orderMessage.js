import { buildWhatsAppUrl, formatPrice } from "@/lib/whatsapp"

/**
 * Mensaje de WhatsApp con todos los datos del pedido ya guardado.
 * @param {Record<string, any>} order
 */
export function buildOrderWhatsAppMessage(order) {
  const lines = (order.items ?? []).map(
    (item) =>
      `• ${item.quantity}x ${item.name} (${item.size}) — $${formatPrice(item.priceCents * item.quantity)} MXN`
  )

  const where =
    order.fulfillment === "pickup"
      ? `Punto de entrega: ${order.pickup?.name ?? ""}${order.pickup?.detail ? ` (${order.pickup.detail})` : ""}`
      : `Entrega a domicilio: ${order.delivery?.address ?? ""}${
          order.delivery?.instructions ? `\nInstrucciones: ${order.delivery.instructions}` : ""
        }`

  const envio =
    order.fulfillment === "delivery"
      ? `\nEnvío: ${order.delivery?.feeLabel ?? `$${formatPrice(order.deliveryFeeCents ?? 0)} MXN`}`
      : ""

  return [
    `Hola, hice el pedido ${order.id} en la página de The Good Co. y lo voy a pagar en efectivo al momento de la entrega.`,
    "",
    ...lines,
    `${envio}`.trim() ? envio.trim() : null,
    `Total: $${formatPrice(order.totalCents)} MXN`,
    "",
    where,
    `Fecha y hora: ${order.slotLabel}`,
    `Nombre: ${order.customer?.name ?? ""}`,
    `Teléfono: ${order.customer?.phone ?? ""}`,
  ]
    .filter((line) => line !== null)
    .join("\n")
}

/** @param {Record<string, any>} order */
export function getOrderWhatsAppUrl(order) {
  return buildWhatsAppUrl(buildOrderWhatsAppMessage(order))
}

/**
 * Aviso por WhatsApp cuando ya se pagó en línea (Clip no vincula el pago con el pedido).
 * @param {Record<string, any>} order
 */
export function getPaidWhatsAppUrl(order) {
  return buildWhatsAppUrl(
    `Hola, ya pagué en línea el pedido ${order.id} por $${formatPrice(order.totalCents)} MXN. ¿Me confirman, por favor?`
  )
}
