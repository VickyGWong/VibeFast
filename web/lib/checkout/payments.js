/** @typedef {'card' | 'spei' | 'cash_whatsapp'} PaymentMethodId */

/**
 * Formas de terminar la compra:
 * - card: tarjeta de crédito o débito con OpenPay, sin salir de la página salvo 3D Secure.
 * - spei: transferencia con la CLABE que genera OpenPay para ese pedido.
 * - cash_whatsapp: efectivo al entregar; el pedido se envía por WhatsApp.
 */
export const PAYMENT_METHODS = [
  {
    id: /** @type {PaymentMethodId} */ ("card"),
    label: "Tarjeta",
    shortLabel: "Tarjeta",
    description: "Paga con tarjeta de crédito o débito.",
    status: "awaiting_card_payment",
  },
  {
    id: /** @type {PaymentMethodId} */ ("spei"),
    label: "Transferencia SPEI",
    shortLabel: "SPEI",
    description: "Te damos una CLABE para transferir el total exacto.",
    status: "awaiting_spei",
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
