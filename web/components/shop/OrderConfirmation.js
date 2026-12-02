"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Copy, CreditCard, MessageCircle } from "lucide-react"
import config from "@/config"
import { getOrderWhatsAppUrl, getPaidWhatsAppUrl } from "@/lib/checkout/orderMessage"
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

/**
 * @param {{ orderId: string, serverOrder: Record<string, any> | null }} props
 */
export default function OrderConfirmation({ orderId, serverOrder }) {
  const [order, setOrder] = useState(serverOrder)
  const [ready, setReady] = useState(Boolean(serverOrder))
  const headingRef = useRef(null)

  useEffect(() => {
    if (serverOrder) return
    try {
      const raw = localStorage.getItem(`tgc-order-${orderId}`)
      if (raw) setOrder(JSON.parse(raw))
    } catch {
      // Sin acceso al almacenamiento local: se muestra el aviso de pedido no encontrado.
    }
    setReady(true)
  }, [orderId, serverOrder])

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

  const online = order.paymentMethod === "online"
  const totalLabel = `$${formatPrice(order.totalCents)} MXN`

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
            ¡Pedido recibido!
          </h1>
          <p className="mt-3 text-deep/75">
            Número de pedido: <strong className="text-deep">{order.id}</strong>
          </p>

          {online ? (
            <div className="mt-6 rounded-2xl border border-sky/30 bg-sky/10 p-5">
              <h2 className="font-display text-xl font-bold text-deep">Falta un paso: paga en línea</h2>
              <p className="mt-1 text-sm text-deep/70">
                Puedes pagar con {config.checkout.onlinePayment.methods}.
              </p>
              <ol className="mt-4 space-y-3 text-sm text-deep/85">
                <li>1. Toca “Pagar en línea”: se abre {config.checkout.onlinePayment.label} en otra pestaña.</li>
                <li className="flex flex-wrap items-center gap-2">
                  <span>
                    2. En monto escribe <strong>{totalLabel}</strong>
                  </span>
                  <CopyButton value={(order.totalCents / 100).toFixed(2)} label="Copiar el monto" />
                </li>
                <li className="flex flex-wrap items-center gap-2">
                  <span>
                    3. En concepto escribe <strong>{order.id}</strong>
                  </span>
                  <CopyButton value={order.id} label="Copiar el número de pedido" />
                </li>
                <li>4. Elige tarjeta de crédito, débito o transferencia y paga.</li>
              </ol>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={config.checkout.onlinePayment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn min-h-12 gap-2 rounded-full border-0 bg-coral font-display font-bold text-cream hover:bg-coral/90"
                >
                  <CreditCard className="size-5" aria-hidden />
                  Pagar en línea
                </Link>
                <Link
                  href={getPaidWhatsAppUrl(order)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn min-h-12 gap-2 rounded-full border-deep/20 bg-white font-ui font-bold text-deep"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Ya pagué: avisar por WhatsApp
                </Link>
              </div>
              <p className="mt-3 text-xs text-deep/60">
                Tu pedido se confirma cuando recibimos tu pago.
              </p>
            </div>
          ) : (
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
