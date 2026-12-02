"use client"

import Link from "next/link"
import { ArrowRight, Instagram, MessageCircle, ShoppingBag } from "lucide-react"
import config from "@/config"
import { getGeneralWhatsAppUrl } from "@/lib/whatsapp"
import { trackEvent, trackWhatsAppGeneral } from "@/lib/analytics/track"

const instagramSteps = [
  "Escríbenos por mensaje directo a nuestro Instagram.",
  "Cuéntanos qué productos quieres y tu colonia o código postal.",
  "Te confirmamos disponibilidad, costo de envío y horario de entrega.",
  "Pagas como acordemos (transferencia o efectivo al entregar) y listo.",
]

const onlineSteps = [
  "Elige tus fermentos en el catálogo y agrégalos a tu pedido.",
  "Revisa tu carrito y toca Continuar con la compra.",
  "Elige entrega a domicilio o recolección y escoge día y hora en el calendario.",
  "Confirma y paga con tarjeta de crédito, débito o transferencia.",
]

export default function OrderChannels() {
  const whatsappUrl = getGeneralWhatsAppUrl()

  return (
    <section id="haz-tu-pedido" className="scroll-mt-24 bg-white py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-2xl">
          <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-sky">
            Haz tu pedido
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold text-deep md:text-5xl">
            Elige cómo quieres pedir
          </h2>
          <p className="mt-4 text-deep/70">
            Cada quien tiene su forma favorita de comprar. Escoge la que más te acomode; el
            producto, el cuidado y la entrega son los mismos.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <article className="flex flex-col rounded-[2rem] bg-gradient-to-br from-coral via-orange to-yellow p-6 text-deep shadow-lg md:p-8">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-3 py-1 font-ui text-xs font-bold uppercase tracking-wide">
              <Instagram className="size-4" aria-hidden />
              Recomendado
            </span>
            <h3 className="font-display mt-4 text-2xl font-bold md:text-3xl">Por Instagram</h3>
            <p className="mt-2 text-deep/85">
              Atención cercana y personalizada. Aquí respondemos con más calma y te ayudamos a
              armar tu pedido.
            </p>
            <ol className="mt-5 space-y-2.5 text-sm md:text-base">
              {instagramSteps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-deep font-display text-xs font-bold text-cream">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <Link
              href={config.contact.instagramDm}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("instagram_order_click", { source: "order_channels" })}
              className="btn mt-7 min-h-12 w-full gap-2 rounded-full border-0 bg-deep px-6 font-ui font-bold text-cream hover:bg-deep/90 sm:w-fit"
            >
              <Instagram className="size-5" aria-hidden />
              Pedir por Instagram {config.contact.instagramHandle}
            </Link>
          </article>

          <article className="flex flex-col rounded-[2rem] bg-gradient-to-br from-deep via-deep to-sky p-6 text-cream shadow-lg md:p-8">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-cream/90 px-3 py-1 font-ui text-xs font-bold uppercase tracking-wide text-deep">
              <ShoppingBag className="size-4" aria-hidden />
              Rápido y seguro
            </span>
            <h3 className="font-display mt-4 text-2xl font-bold md:text-3xl">En línea</h3>
            <p className="mt-2 text-cream/85">
              Compra directo en la página, a cualquier hora, sin esperar respuesta.
            </p>
            <ol className="mt-5 space-y-2.5 text-sm md:text-base">
              {onlineSteps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-yellow font-display text-xs font-bold text-deep">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <Link
              href="/#productos"
              onClick={() => trackEvent("online_order_click", { source: "order_channels" })}
              className="btn mt-7 min-h-12 w-full gap-2 rounded-full border-0 bg-yellow px-6 font-ui font-bold text-deep hover:bg-yellow/85 sm:w-fit"
            >
              Comprar en línea
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </article>
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-[1.5rem] border border-base-300/70 bg-cream p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sky/10 text-sky">
              <MessageCircle className="size-5" aria-hidden />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-deep">También por WhatsApp</h3>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-deep/70">
                Puedes escribirnos al {config.contact.whatsappDisplay}. Por ahora no es nuestro
                canal de atención principal, así que la respuesta puede tardar más; si quieres
                que te contestemos pronto, Instagram o en línea son la mejor opción.
              </p>
            </div>
          </div>
          <Link
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppGeneral("order_channels")}
            className="btn min-h-11 shrink-0 gap-2 rounded-full border-deep/15 bg-white px-5 font-ui font-bold text-deep hover:bg-white/80"
          >
            <MessageCircle className="size-4" aria-hidden />
            Escribir por WhatsApp
          </Link>
        </div>
      </div>
    </section>
  )
}
