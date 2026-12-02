import { NextResponse } from "next/server"
import config from "@/config"
import { POST as checkDeliveryZone } from "@/app/api/delivery/check/route"
import { annotateSlots, formatDateKey, generateBaseSlots, parseSlotId } from "@/lib/checkout/schedule"
import { getPaymentMethod } from "@/lib/checkout/payments"
import { listBlockedSlots, listBookedSlotIds, saveOrder } from "@/lib/checkout/store"
import {
  buildAddressLine,
  emailError,
  formatPhone,
  hasErrors,
  nameError,
  phoneError,
  validateDeliveryAddress,
} from "@/lib/checkout/validation"
import { getProducts } from "@/lib/products/getProducts"
import { resolvePriceCents, resolveSize } from "@/lib/products/pricing"
import { sendEmail } from "@/lib/resend/send"
import { formatPrice } from "@/lib/whatsapp"

export const runtime = "nodejs"

function createOrderId() {
  const now = new Date()
  const stamp = new Intl.DateTimeFormat("en-CA", {
    timeZone: config.checkout.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .replaceAll("-", "")
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `TGC-${stamp}-${rand}`
}

function fail(error, status = 400, field) {
  return NextResponse.json({ ok: false, error, ...(field ? { field } : {}) }, { status })
}

function firstError(errors) {
  const field = Object.keys(errors).find((key) => errors[key])
  return field ? { field, error: errors[field] } : null
}

/** Reconstruye las líneas del pedido con los precios del catálogo (no confía en el navegador). */
async function resolveItems(rawItems) {
  const catalog = await getProducts()
  const resolved = []

  for (const raw of rawItems) {
    const product = catalog.find((item) => item.id === String(raw?.productId))
    if (!product || !product.active || product.comingSoon) {
      return { error: "Uno de los productos ya no está disponible. Revisa tu carrito." }
    }

    const variantId = raw?.variantId ? String(raw.variantId) : null
    const variant = variantId ? product.variants?.find((item) => item.id === variantId) ?? null : null
    if (variantId && !variant) {
      return { error: "Una de las presentaciones ya no está disponible. Revisa tu carrito." }
    }

    const quantity = Math.floor(Number(raw?.quantity))
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
      return { error: "Revisa las cantidades de tu carrito." }
    }

    resolved.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      name: product.name,
      size: resolveSize(product, variant),
      variantLabel: variant?.label ?? null,
      quantity,
      priceCents: resolvePriceCents(product, variant),
    })
  }

  return { items: resolved }
}

/** Calcula el envío en el servidor a partir del CP, con la misma lógica que el mapa. */
async function quoteDeliveryForPostalCode(postalCode) {
  const response = await checkDeliveryZone(
    new Request("http://internal.local/api/delivery/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: postalCode }),
    })
  )
  return response.json()
}

function buildOwnerEmail(order) {
  const lines = order.items.map(
    (item) => `- ${item.quantity}x ${item.name} (${item.size}) — $${formatPrice(item.priceCents * item.quantity)} MXN`
  )
  const where =
    order.fulfillment === "pickup"
      ? `Punto de entrega: ${order.pickup.name} (${order.pickup.detail})`
      : `Entrega a domicilio: ${order.delivery.address}${
          order.delivery.instructions ? `\nInstrucciones: ${order.delivery.instructions}` : ""
        }\nEnvío: ${order.delivery.feeLabel}`

  return [
    `Pedido ${order.id}`,
    `Pago: ${order.paymentLabel}`,
    `Total: $${formatPrice(order.totalCents)} MXN`,
    "",
    ...lines,
    "",
    where,
    `Fecha y hora: ${order.slotLabel}`,
    "",
    `Cliente: ${order.customer.name}`,
    `Teléfono: ${order.customer.phone}`,
    order.customer.email ? `Correo: ${order.customer.email}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n")
}

export async function POST(request) {
  try {
    const body = await request.json()

    const rawItems = Array.isArray(body?.items) ? body.items : []
    if (!rawItems.length) return fail("Tu pedido está vacío.")

    const method = getPaymentMethod(String(body?.paymentMethod || ""))
    if (!method) return fail("Elige cómo quieres terminar tu compra.", 400, "channel")

    const customer = {
      name: String(body?.customer?.name || "").trim(),
      phone: String(body?.customer?.phone || "").trim(),
      email: String(body?.customer?.email || "").trim(),
    }
    const customerIssue = firstError({
      name: nameError(customer.name),
      phone: phoneError(customer.phone),
      email: emailError(customer.email),
    })
    if (customerIssue) return fail(customerIssue.error, 400, customerIssue.field)

    const { items, error: itemsError } = await resolveItems(rawItems)
    if (itemsError) return fail(itemsError)

    const fulfillment = body?.fulfillment === "pickup" ? "pickup" : "delivery"

    const slotId = String(body?.slotId || "")
    const [blocked, booked] = await Promise.all([listBlockedSlots(), listBookedSlotIds()])
    const slots = annotateSlots(generateBaseSlots(formatDateKey()), blocked, booked)
    const slot = slots.find((item) => item.id === slotId)
    if (!slot?.available) {
      return fail("Ese horario ya no está disponible. Elige otro.", 409, "slot")
    }

    let deliveryFeeCents = 0
    let delivery = null
    let pickup = null

    if (fulfillment === "delivery") {
      const address = {
        street: String(body?.delivery?.street || "").trim(),
        extNumber: String(body?.delivery?.extNumber || "").trim(),
        intNumber: String(body?.delivery?.intNumber || "").trim(),
        colonia: String(body?.delivery?.colonia || "").trim(),
        postalCode: String(body?.delivery?.postalCode || "").trim(),
      }
      const addressErrors = validateDeliveryAddress(address)
      if (hasErrors(addressErrors)) {
        const issue = firstError(addressErrors)
        return fail(issue.error, 400, issue.field)
      }

      const zone = await quoteDeliveryForPostalCode(address.postalCode)
      if (!zone?.ok || !zone.quote) {
        return fail(
          zone?.error || "No pudimos confirmar tu zona de entrega ahora. Intenta de nuevo.",
          zone?.ok === false ? 400 : 502,
          "postalCode"
        )
      }
      if (zone.quote.status === "out_of_zone" || zone.quote.deliverable === false) {
        return fail(
          "Esa dirección está fuera de la zona de entrega. Elige un punto de entrega.",
          400,
          "postalCode"
        )
      }

      deliveryFeeCents = zone.quote.feeCents || 0
      delivery = {
        ...address,
        address: buildAddressLine(address),
        instructions: String(body?.delivery?.instructions || "").trim().slice(0, 500) || null,
        distanceKm: zone.distanceKm ?? null,
        feeCents: deliveryFeeCents,
        feeLabel: zone.quote.feeLabel,
      }
    } else {
      const point = config.checkout.pickupPoints.find((item) => item.id === String(body?.pickupPointId || ""))
      if (!point) return fail("Elige un punto de entrega.", 400, "pickupPoint")
      pickup = {
        id: point.id,
        name: point.name,
        detail: point.detail,
        lat: point.lat,
        lng: point.lng,
        approximate: Boolean(point.approximate),
      }
    }

    const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0)
    const totalCents = subtotalCents + deliveryFeeCents
    const id = createOrderId()
    const { dateKey, start } = parseSlotId(slotId)

    const order = {
      id,
      createdAt: new Date().toISOString(),
      status: method.status,
      fulfillment,
      paymentMethod: method.id,
      paymentLabel: method.label,
      customer: {
        name: customer.name,
        phone: formatPhone(customer.phone),
        email: customer.email || "",
      },
      delivery,
      pickup,
      slotId,
      slotDate: dateKey,
      slotStart: start,
      slotEnd: slot.end,
      slotLabel: `${slot.displayDate} · ${slot.label}`,
      items,
      subtotalCents,
      deliveryFeeCents,
      totalCents,
      currency: "MXN",
    }

    await saveOrder(order)

    try {
      await sendEmail({
        to: config.email.supportEmail,
        subject: `Nuevo pedido ${order.id} — $${formatPrice(order.totalCents)} MXN`,
        body: buildOwnerEmail(order),
      })
    } catch (emailFailure) {
      console.error("[orders] aviso por correo", emailFailure)
    }

    return NextResponse.json({ ok: true, order })
  } catch (error) {
    console.error("[orders]", error)
    return fail("No pudimos crear el pedido. Intenta de nuevo.", 500)
  }
}
