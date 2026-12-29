"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Copy, CreditCard, MessageCircle } from "lucide-react"
import config from "@/config"
import { getOrderWhatsAppUrl } from "@/lib/checkout/orderMessage"
import { formatPrice, getGeneralWhatsAppUrl } from "@/lib/whatsapp"

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="btn btn-xs gap-1 rounded-full border-deep/20 bg-white font-ui font-bold text-deep"
    >
      <Copy className="size-3" aria-hidden />
      {copied ? "Copiado" : "Copiar"}
    </button>
  )
}

function formatDue(value) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: config.checkout.timezone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function SpeiRow({ label, value, copyLabel }) {
  if (!value) return null
  return (
    <li className="flex flex-wrap items-center justify-between gap-2">
      <span>
        {label}: <strong>{value}</strong>
      </span>
      <CopyButton value={String(value)} label={copyLabel} />
    </li>
  )
}

/**
 * @param {{ orderId: string, serverOrder: Record<string, any> | null }} props
 */
export default function OrderConfirmation({ orderId, serverOrder }) {
  const [order, setOrder] = useState(serverOrder)
  const [ready, setReady] = useState(Boolean(serverOrder))
  const headingRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`)
        const data = await response.json()
        if (!cancelled && response.ok && data.ok) {
          setOrder(data.order)
          setReady(true)
          return
        }
      } catch {
        // Si el servidor no responde, usamos la copia local del pedido.
      }

      if (!serverOrder) {
        try {
          const raw = localStorage.getItem(`tgc-order-${orderId}`)
          if (raw && !cancelled) setOrder(JSON.parse(raw))
        } catch {
          // Sin acceso al almacenamiento local: se muestra el aviso de pedido no encontrado.
        }
      }
      if (!cancelled) setReady(true)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [orderId, serverOrder])

  useEffect(() => {
    if (!order || order.paymentStatus === "paid" || order.paymentMethod === "cash_whatsapp") return
    if (order.paymentMethod !== "spei" && order.paymentMethod !== "card") return

    const timer = setInterval(async () => {
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`)
        const data = await response.json()
        if (response.ok && data.ok) setOrder(data.order)
      } catch {
        // El siguiente intervalo vuelve a intentar.
      }
    }, 8000)

    return () => clearInterval(timer)
  }, [order, orderId])

  useEffect(() => {
    if (ready) headingRef.current?.focus()
  }, [ready])

  if (!ready) return null

  if (!order) {
    return (
      <section className="bg-cream py-12 md:py-16">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-[2rem] border border-base-300 bg-white p-6 md:p-8">
            <h1 ref={headingRef} tabIndex={-1} className="font-display text-3xl font-bold text-deep focus:outline-none">
              No encontramos este pedido en este dispositivo
            </h1>
            <p className="mt-3 text-deep/75">
              Si ya lo hiciste, escríbenos con tu número de pedido ({orderId}) y lo confirmamos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/#productos" className="btn rounded-full bg-deep font-ui font-bold text-cream">
                Volver al catálogo
              </Link>
              <Link
                href={getGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn gap-2 rounded-full border-0 bg-yellow font-ui font-bold text-deep"
              >
                <MessageCircle className="size-4" aria-hidden />
                Escribir por WhatsApp
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const totalLabel = `$${formatPrice(order.totalCents)} MXN`
  const paid = order.paymentStatus === "paid"
  const failed = order.paymentStatus === "failed" || order.paymentStatus === "cancelled"
  const payment = order.payment || {}

  return (
    <section className="bg-cream py-12 md:py-16">
      <div className="mx-auto max-w-3xl px-4">
        <div className="rounded-[2rem] border border-base-300 bg-white p-6 md:p-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="size-8" aria-hidden />
          </div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-display mt-5 text-3xl font-bold text-deep focus:outline-none md:text-4xl"
          >
            {failed ? "El pago no se completó" : paid ? "¡Pago recibido!" : "¡Pedido recibido!"}
          </h1>
          <p className="mt-3 text-deep/75">
            Número de pedido: <strong className="text-deep">{order.id}</strong>
          </p>

          {order.paymentMethod === "card" && (
            <div className="mt-6 rounded-2xl border border-sky/30 bg-sky/10 p-5">
              <h2 className="font-display text-xl font-bold text-deep">
                {paid ? "Tu tarjeta ya se cobró" : failed ? "No pudimos cobrar la tarjeta" : "Estamos confirmando tu pago"}
              </h2>
              <p className="mt-1 text-sm text-deep/70">
                {paid
                  ? `Cobramos ${totalLabel}${payment.cardLast4 ? ` a la tarjeta terminada en ${payment.cardLast4}` : ""}.`
                  : failed
                    ? "Puedes volver a intentar la compra con otra tarjeta o con SPEI."
                    : "Si tu banco pidió verificar la compra, al terminar te regresamos a esta página."}
              </p>
              {!paid && !failed && payment.redirectUrl && (
                <a
                  href={payment.redirectUrl}
                  className="btn mt-4 min-h-12 gap-2 rounded-full border-0 bg-coral font-display font-bold text-cream hover:bg-coral/90"
                >
                  <CreditCard className="size-5" aria-hidden />
                  Verificar el pago
                </a>
              )}
            </div>
          )}

          {order.paymentMethod === "spei" && (
            <div className="mt-6 rounded-2xl border border-sky/30 bg-sky/10 p-5">
              <h2 className="font-display text-xl font-bold text-deep">
                {paid ? "Ya recibimos tu transferencia" : "Transfiere el total exacto"}
              </h2>
              {paid ? (
                <p className="mt-1 text-sm text-deep/70">Confirmamos el pago de {totalLabel}.</p>
              ) : (
                <>
                  <p className="mt-1 text-sm text-deep/70">
                    Usa estos datos en la app de tu banco. El pedido se confirma cuando llega la transferencia.
                  </p>
                  <ul className="mt-4 space-y-3 text-sm text-deep/85">
                    <SpeiRow label="Banco" value={payment.bank} copyLabel="Copiar el banco" />
                    <SpeiRow label="CLABE" value={payment.clabe} copyLabel="Copiar la CLABE" />
                    <SpeiRow label="Convenio CIE" value={payment.agreement} copyLabel="Copiar el convenio" />
                    <SpeiRow label="Referencia" value={payment.reference} copyLabel="Copiar la referencia" />
                    <SpeiRow label="Monto" value={(order.totalCents / 100).toFixed(2)} copyLabel="Copiar el monto" />
                    {payment.dueAt && (
                      <li>
                        Fecha límite: <strong>{formatDue(payment.dueAt)}</strong>
                      </li>
                    )}
                  </ul>
                  <p className="mt-3 text-xs text-deep/60">
                    En concepto o referencia numérica pon los 20 dígitos de la referencia. El convenio CIE es para pagar desde BBVA.
                  </p>
                </>
              )}
            </div>
          )}

          {order.paymentMethod === "cash_whatsapp" && (
            <div className="mt-6 rounded-2xl border border-yellow/40 bg-yellow/15 p-5">
              <h2 className="font-display text-xl font-bold text-deep">
                Último paso: envía tu pedido por WhatsApp
              </h2>
              <p className="mt-1 text-sm text-deep/75">
                Pagas en efectivo al momento de entregar. Toca el botón para mandarnos tu pedido ya
                armado.
              </p>
              <Link
                href={getOrderWhatsAppUrl(order)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn mt-4 min-h-12 gap-2 rounded-full border-0 bg-coral font-display font-bold text-cream hover:bg-coral/90"
              >
                <MessageCircle className="size-5" aria-hidden />
                Enviar mi pedido por WhatsApp
              </Link>
            </div>
          )}

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-cream p-4">
              <dt className="text-xs font-bold uppercase tracking-wider text-sky">Día y hora</dt>
              <dd className="mt-1 font-ui font-bold text-deep">{order.slotLabel}</dd>
            </div>
            <div className="rounded-2xl bg-cream p-4">
              <dt className="text-xs font-bold uppercase tracking-wider text-sky">Entrega</dt>
              <dd className="mt-1 font-ui font-bold text-deep">
                {order.fulfillment === "pickup" ? "Punto de entrega" : "A domicilio"}
              </dd>
            </div>
            <div className="rounded-2xl bg-cream p-4">
              <dt className="text-xs font-bold uppercase tracking-wider text-sky">Pago</dt>
              <dd className="mt-1 font-ui font-bold text-deep">{order.paymentLabel}</dd>
            </div>
            <div className="rounded-2xl bg-cream p-4">
              <dt className="text-xs font-bold uppercase tracking-wider text-sky">Total</dt>
              <dd className="mt-1 font-ui font-bold text-deep">{totalLabel}</dd>
            </div>
          </dl>

          {order.fulfillment === "delivery" && order.delivery && (
            <div className="mt-6 rounded-2xl border border-base-200 p-4">
              <h2 className="font-display font-bold text-deep">Dirección de entrega</h2>
              <p className="mt-2 text-sm text-deep/75">{order.delivery.address}</p>
              {order.delivery.instructions && (
                <p className="mt-2 text-sm text-deep/65">Instrucciones: {order.delivery.instructions}</p>
              )}
              <p className="mt-2 text-sm text-deep/65">
                Envío: {order.delivery.feeLabel || `$${formatPrice(order.deliveryFeeCents)} MXN`}
              </p>
            </div>
          )}

          {order.fulfillment === "pickup" && order.pickup && (
            <div className="mt-6 rounded-2xl border border-base-200 p-4">
              <h2 className="font-display font-bold text-deep">Punto de entrega</h2>
              <p className="mt-2 text-sm font-bold text-deep">{order.pickup.name}</p>
              <p className="text-sm text-deep/75">{order.pickup.detail}</p>
              <p className="mt-2 text-xs text-deep/60">{config.checkout.pickupNotes}</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#productos" className="btn rounded-full bg-deep font-ui font-bold text-cream">
              Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
