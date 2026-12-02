import config from "@/config"

/** @typedef {'online' | 'cash_whatsapp'} PaymentMethodId */

/**
 * Formas de terminar la compra en la página:
 * - online: tarjeta de crédito, débito o transferencia, con el link de pago de Clip.
 * - cash_whatsapp: solo efectivo al momento de entregar; el pedido se envía por WhatsApp.
 */
export const PAYMENT_METHODS = [
  {
    id: /** @type {PaymentMethodId} */ ("online"),
    label: "Pago en línea",
    shortLabel: "En línea",
    description: "Paga con tarjeta de crédito, débito o transferencia.",
    status: "awaiting_online_payment",
    enabled: Boolean(config.checkout.onlinePayment?.url),
  },
  {
    id: /** @type {PaymentMethodId} */ ("cash_whatsapp"),
    label: "Efectivo al entregar (por WhatsApp)",
    shortLabel: "WhatsApp",
    description: "Solo para pagos en efectivo al momento de entregar.",
    status: "pay_cash_on_delivery",
  },
].filter((method) => method.enabled !== false)

/** @param {string} id */
export function getPaymentMethod(id) {
  return PAYMENT_METHODS.find((method) => method.id === id) ?? null
}
