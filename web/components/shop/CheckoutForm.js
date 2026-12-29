"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { CalendarDays, CreditCard, Loader2, MapPin, MessageCircle, Store, Truck } from "lucide-react"
import config from "@/config"
import { useCart } from "@/lib/cart/CartProvider"
import { PAYMENT_METHODS } from "@/lib/checkout/payments"
import {
  checkEmail,
  coloniaError,
  digitsOnly,
  emailError,
  exteriorNumberError,
  formatPhone,
  hasErrors,
  interiorNumberError,
  isValidPhone,
  nameError,
  phoneError,
  postalCodeError,
  streetError,
  validateCustomer,
  validateDeliveryAddress,
} from "@/lib/checkout/validation"
import { formatPrice } from "@/lib/whatsapp"
import { trackEvent } from "@/lib/analytics/track"
import SlotCalendar from "@/components/shop/SlotCalendar"
import OpenPayCardForm from "@/components/shop/OpenPayCardForm"

const DeliveryMap = dynamic(() => import("@/components/landing/DeliveryMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-[1.5rem] border border-deep/10 bg-cream text-sm text-deep/60 md:h-[22rem]">
      Cargando mapa…
    </div>
  ),
})

const STEPS = ["Tus datos", "Entrega", "Horario", "Confirmar"]
const PICKUP_POINTS = config.checkout.pickupPoints

const FIELD_STEP = {
  name: 1,
  phone: 1,
  email: 1,
  card: 4,
  street: 2,
  extNumber: 2,
  intNumber: 2,
  colonia: 2,
  postalCode: 2,
  pickupPoint: 2,
  slot: 3,
  channel: 4,
}

const CHANNEL_COPY = {
  card: {
    title: "Tarjeta",
    body: "Paga con tarjeta de crédito o débito, sin salir de la página.",
    note: "Si tu banco lo pide, te llevará un momento a verificar la compra.",
    icon: CreditCard,
  },
  spei: {
    title: "Transferencia SPEI",
    body: "Te damos una CLABE para transferir el total exacto.",
    note: "El pedido se confirma cuando llega la transferencia.",
    icon: CreditCard,
  },
  cash_whatsapp: {
    title: "Por WhatsApp",
    body: "Solo para pagos en efectivo al momento de entregar.",
    note: "Al confirmar te mostramos el botón para enviar tu pedido por WhatsApp.",
    icon: MessageCircle,
  },
}

const idleZone = { status: "idle", postalCode: "", quote: null, location: null, message: "" }

function fieldProps(id, error, hint) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  }
}

function Field({ id, label, optional, hint, error, children }) {
  return (
    <div className="grid gap-1 text-sm">
      <label htmlFor={id} className="font-ui font-bold text-deep">
        {label}
        {optional && <span className="ml-1 font-normal text-deep/55">(opcional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-deep/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs font-bold text-coral">
          {error}
        </p>
      )}
    </div>
  )
}

const inputClass = (error) =>
  `input input-bordered w-full rounded-2xl ${error ? "border-coral" : ""}`

function RadioCard({ name, value, checked, onChange, icon: Icon, title, children, compact }) {
  return (
    <label className="block cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer sr-only"
      />
      <span
        className={`flex gap-3 rounded-[1.5rem] border border-base-300 transition hover:border-deep/30 peer-checked:border-deep peer-checked:bg-deep/5 peer-focus-visible:ring-2 peer-focus-visible:ring-sky peer-focus-visible:ring-offset-2 ${
          compact ? "p-3" : "p-4"
        }`}
      >
        {Icon && <Icon className="mt-0.5 size-5 shrink-0 text-sky" aria-hidden />}
        <span>
          <span className="font-display block text-base font-bold text-deep md:text-lg">{title}</span>
          <span className="mt-1 block text-sm text-deep/70">{children}</span>
        </span>
      </span>
    </label>
  )
}

function focusField(name) {
  const target =
    document.getElementById(`field-${name}`) ?? document.querySelector(`[name="${name}"]`)
  target?.focus()
}

export default function CheckoutForm() {
  const router = useRouter()
  const { items, totalCents, clear, setOpen } = useCart()

  const [step, setStep] = useState(1)
  const [fulfillment, setFulfillment] = useState("delivery")
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" })
  const [address, setAddress] = useState({
    street: "",
    extNumber: "",
    intNumber: "",
    colonia: "",
    postalCode: "",
    instructions: "",
  })
  const [pickupPointId, setPickupPointId] = useState("")
  const [zone, setZone] = useState(idleZone)
  const [errors, setErrors] = useState({})
  const [availability, setAvailability] = useState({ dates: [], byDate: {} })
  const [availabilityLoading, setAvailabilityLoading] = useState(true)
  const [availabilityError, setAvailabilityError] = useState("")
  const [selectedDate, setSelectedDate] = useState("")
  const [slotId, setSlotId] = useState("")
  const [channel, setChannel] = useState("")
  const cardApiRef = useRef(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  const headingRef = useRef(null)
  const firstRender = useRef(true)
  const zoneRequestRef = useRef(0)
  const lastZoneCpRef = useRef("")

  useEffect(() => {
    setOpen(false)
  }, [setOpen])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
  }, [step])

  const loadAvailability = useCallback(async () => {
    setAvailabilityLoading(true)
    setAvailabilityError("")
    try {
      const response = await fetch("/api/availability", { cache: "no-store" })
      const data = await response.json()
      if (!response.ok || !data.ok) {
        setAvailability({ dates: [], byDate: {} })
        setAvailabilityError(data.error || "No pudimos cargar el calendario.")
        return
      }
      setAvailability({ dates: data.dates, byDate: data.byDate })
      const firstOpen = data.dates.find((dateKey) =>
        (data.byDate[dateKey] || []).some((slot) => slot.available)
      )
      if (firstOpen) setSelectedDate(firstOpen)
    } catch {
      setAvailability({ dates: [], byDate: {} })
      setAvailabilityError("Hubo un problema al cargar horarios.")
    } finally {
      setAvailabilityLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAvailability()
  }, [loadAvailability])

  const checkZone = useCallback(async (postalCode) => {
    const requestId = ++zoneRequestRef.current
    lastZoneCpRef.current = postalCode
    setZone({ ...idleZone, status: "loading", postalCode })
    try {
      const response = await fetch("/api/delivery/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: postalCode }),
      })
      const data = await response.json()
      if (requestId !== zoneRequestRef.current) return null

      if (!response.ok || !data.ok) {
        const next = {
          ...idleZone,
          status: "error",
          postalCode,
          message: data.error || "No pudimos calcular tu envío.",
        }
        setZone(next)
        return next
      }

      const outside = data.quote?.status === "out_of_zone" || data.quote?.deliverable === false
      const next = {
        status: outside ? "out" : "ok",
        postalCode,
        quote: data.quote,
        location: data.location,
        message: data.quote?.message || "",
      }
      setZone(next)
      return next
    } catch {
      if (requestId !== zoneRequestRef.current) return null
      const next = {
        ...idleZone,
        status: "error",
        postalCode,
        message: "Hubo un problema de conexión al calcular el envío.",
      }
      setZone(next)
      return next
    }
  }, [])

  useEffect(() => {
    if (fulfillment !== "delivery") return
    const postalCode = address.postalCode.trim()
    if (!/^\d{5}$/.test(postalCode)) {
      zoneRequestRef.current++
      lastZoneCpRef.current = ""
      setZone((current) => (current.status === "idle" ? current : idleZone))
      return
    }
    if (lastZoneCpRef.current === postalCode) return
    const timer = setTimeout(() => checkZone(postalCode), 450)
    return () => clearTimeout(timer)
  }, [address.postalCode, fulfillment, checkZone])

  const deliveryFeeCents =
    fulfillment === "delivery" && zone.status === "ok" ? zone.quote?.feeCents || 0 : 0
  const grandTotal = totalCents + deliveryFeeCents
  const pickupPoint = PICKUP_POINTS.find((point) => point.id === pickupPointId) ?? null
  const selectedSlot = (availability.byDate[selectedDate] || []).find((slot) => slot.id === slotId)
  const emailCheck = checkEmail(customer.email)

  function clearError(name) {
    setErrors((current) => (current[name] ? { ...current, [name]: "" } : current))
    setFormError("")
  }

  const validators = {
    name: [customer.name, nameError],
    phone: [customer.phone, phoneError],
    email: [customer.email, emailError],
    street: [address.street, streetError],
    extNumber: [address.extNumber, exteriorNumberError],
    intNumber: [address.intNumber, interiorNumberError],
    colonia: [address.colonia, coloniaError],
    postalCode: [address.postalCode, postalCodeError],
  }

  /** Al salir de un campo con contenido, avisa de inmediato si el formato es incorrecto. */
  function blurField(name) {
    const [value, validate] = validators[name]
    if (!String(value).trim()) return
    setErrors((current) => ({ ...current, [name]: validate(value) }))
  }

  function blurPhone() {
    if (isValidPhone(customer.phone)) {
      setCustomer((current) => ({ ...current, phone: formatPhone(current.phone) }))
      clearError("phone")
    } else {
      blurField("phone")
    }
  }

  function updateCustomer(name, value) {
    setCustomer((current) => ({ ...current, [name]: value }))
    clearError(name)
  }

  function updateAddress(name, value) {
    setAddress((current) => ({ ...current, [name]: value }))
    clearError(name)
  }

  function selectFulfillment(value) {
    setFulfillment(value)
    setErrors((current) => ({ ...current, postalCode: "", pickupPoint: "" }))
    setFormError("")
  }

  function selectPickupPoint(id) {
    setPickupPointId(id)
    clearError("pickupPoint")
  }

  function showErrors(nextErrors) {
    const cleaned = Object.fromEntries(Object.entries(nextErrors).filter(([, message]) => message))
    setErrors(cleaned)
    const firstField = Object.keys(cleaned)[0]
    if (firstField) {
      setFormError("Revisa los campos marcados para continuar.")
      focusField(firstField)
      return true
    }
    setFormError("")
    return false
  }

  async function goNext() {
    const found = {}

    if (step === 1) Object.assign(found, validateCustomer(customer))

    if (step === 2) {
      if (fulfillment === "delivery") {
        Object.assign(found, validateDeliveryAddress(address))
        const postalCode = address.postalCode.trim()
        if (!found.postalCode) {
          const result =
            zone.status === "ok" || zone.status === "out"
              ? zone.postalCode === postalCode
                ? zone
                : await checkZone(postalCode)
              : await checkZone(postalCode)
          if (!result || result.status === "error") {
            found.postalCode = result?.message || "No pudimos calcular tu envío. Intenta de nuevo."
          } else if (result.status === "out") {
            found.postalCode =
              "Esa zona está fuera de nuestra entrega a domicilio. Elige un punto de entrega."
          }
        }
      } else if (!pickupPointId) {
        found.pickupPoint = "Elige un punto de entrega."
      }
    }

    if (step === 3 && !slotId) found.slot = "Elige un día y una hora en el calendario."

    if (showErrors(found)) return
    setStep((value) => Math.min(4, value + 1))
  }

  async function submitOrder() {
    if (!channel) {
      showErrors({ channel: "Elige cómo quieres terminar tu compra." })
      return
    }
    if ((channel === "card" || channel === "spei") && !customer.email.trim()) {
      setStep(1)
      showErrors({ email: "Para pagar con tarjeta o SPEI necesitamos tu correo." })
      return
    }

    setSubmitting(true)
    setFormError("")
    try {
      let payment
      if (channel === "card") {
        if (!cardApiRef.current) {
          setFormError("El formulario de tarjeta todavía no está listo.")
          return
        }
        payment = await cardApiRef.current.tokenize()
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId ?? null,
            quantity: item.quantity,
          })),
          fulfillment,
          paymentMethod: channel,
          payment,
          customer,
          slotId,
          delivery:
            fulfillment === "delivery"
              ? {
                  street: address.street,
                  extNumber: address.extNumber,
                  intNumber: address.intNumber,
                  colonia: address.colonia,
                  postalCode: address.postalCode,
                  instructions: address.instructions,
                }
              : null,
          pickupPointId: fulfillment === "pickup" ? pickupPointId : null,
        }),
      })
      const data = await response.json()
      if (!response.ok || !data.ok) {
        const message = data.error || "No se pudo crear el pedido."
        if (data.field && FIELD_STEP[data.field]) {
          setStep(FIELD_STEP[data.field])
          setErrors({ [data.field]: message })
          setFormError(message)
          setTimeout(() => focusField(data.field), 50)
        } else {
          setFormError(message)
        }
        return
      }

      try {
        localStorage.setItem(`tgc-order-${data.order.id}`, JSON.stringify(data.order))
      } catch {
        // Si el navegador bloquea el almacenamiento, la página de confirmación lee del servidor.
      }
      trackEvent("checkout_completed", {
        order_id: data.order.id,
        payment_method: channel,
        fulfillment,
        total: data.order.totalCents / 100,
      })
      clear()
      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl)
        return
      }
      router.push(`/compra/${data.order.id}`)
    } catch (submitError) {
      setFormError(submitError?.message || "Hubo un problema de conexión. Intenta de nuevo.")
    } finally {
      setSubmitting(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return
    if (step < 4) goNext()
    else submitOrder()
  }

  if (!items.length) {
    return (
      <div className="rounded-[2rem] border border-base-300 bg-white p-8 text-center">
        <p className="font-display text-2xl font-bold text-deep">Tu carrito está vacío</p>
        <p className="mt-2 text-deep/70">Agrega productos para continuar con la compra.</p>
        <Link href="/#productos" className="btn mt-6 rounded-full bg-deep font-ui font-bold text-cream">
          Ver catálogo
        </Link>
      </div>
    )
  }

  const headingClass = "font-display text-2xl font-bold text-deep focus:outline-none"
  const mapDestination =
    fulfillment === "delivery" && zone.location
      ? { lat: zone.location.lat, lng: zone.location.lng, label: zone.location.label }
      : null

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <nav aria-label="Pasos de la compra">
          <ol className="flex flex-wrap gap-2">
            {STEPS.map((label, index) => {
              const n = index + 1
              const active = step === n
              const done = step > n
              return (
                <li key={label}>
                  <button
                    type="button"
                    disabled={n > step}
                    aria-current={active ? "step" : undefined}
                    onClick={() => setStep(n)}
                    className={`rounded-full px-4 py-2 text-sm font-ui font-bold ${
                      active
                        ? "bg-deep text-cream"
                        : done
                          ? "bg-sky/15 text-sky"
                          : "bg-white text-deep/50"
                    }`}
                  >
                    {n}. {label}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        {step === 1 && (
          <section className="rounded-[2rem] border border-base-300 bg-white p-6">
            <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
              ¿Quién recibe el pedido?
            </h2>
            <div className="mt-5 grid gap-4">
              <Field id="field-name" label="Nombre" error={errors.name}>
                <input
                  {...fieldProps("field-name", errors.name)}
                  className={inputClass(errors.name)}
                  value={customer.name}
                  autoComplete="name"
                  placeholder="Tu nombre"
                  onChange={(e) => updateCustomer("name", e.target.value)}
                  onBlur={() => blurField("name")}
                />
              </Field>
              <Field
                id="field-phone"
                label="Teléfono"
                hint="Lada (2 o 3 dígitos) y 7 dígitos más. Ej. 614 123 4567."
                error={errors.phone}
              >
                <input
                  {...fieldProps("field-phone", errors.phone, true)}
                  className={inputClass(errors.phone)}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="614 123 4567"
                  maxLength={16}
                  value={customer.phone}
                  onChange={(e) => updateCustomer("phone", e.target.value)}
                  onBlur={blurPhone}
                />
              </Field>
              <Field
                id="field-email"
                label="Correo"
                optional
                hint="Ej. nombre@gmail.com, nombre@outlook.com"
                error={errors.email}
              >
                <input
                  {...fieldProps("field-email", errors.email, true)}
                  className={inputClass(errors.email)}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="tu@gmail.com"
                  value={customer.email}
                  onChange={(e) => updateCustomer("email", e.target.value)}
                  onBlur={() => blurField("email")}
                />
                {emailCheck.suggestion && (
                  <button
                    type="button"
                    onClick={() => updateCustomer("email", emailCheck.suggestion)}
                    className="btn btn-sm mt-1 w-fit rounded-full border-deep/20 bg-white font-ui font-bold text-deep"
                  >
                    Usar {emailCheck.suggestion}
                  </button>
                )}
              </Field>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="rounded-[2rem] border border-base-300 bg-white p-6">
            <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
              ¿Cómo lo quieres?
            </h2>

            <fieldset className="mt-5">
              <legend className="sr-only">Forma de entrega</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <RadioCard
                  name="fulfillment"
                  value="delivery"
                  checked={fulfillment === "delivery"}
                  onChange={selectFulfillment}
                  icon={Truck}
                  title="Entrega a domicilio"
                >
                  Llevamos tu pedido refrigerado a tu casa en Chihuahua.
                </RadioCard>
                <RadioCard
                  name="fulfillment"
                  value="pickup"
                  checked={fulfillment === "pickup"}
                  onChange={selectFulfillment}
                  icon={Store}
                  title="Punto de entrega"
                >
                  Elige uno de nuestros puntos de entrega en la ciudad.
                </RadioCard>
              </div>
            </fieldset>

            {fulfillment === "delivery" && (
              <div className="mt-6 space-y-4 border-t border-base-200 pt-6">
                <h3 className="font-display text-lg font-bold text-deep">Dirección de entrega</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field id="field-street" label="Calle" error={errors.street}>
                      <input
                        {...fieldProps("field-street", errors.street)}
                        className={inputClass(errors.street)}
                        value={address.street}
                        autoComplete="address-line1"
                        placeholder="Nombre de la calle"
                        onChange={(e) => updateAddress("street", e.target.value)}
                        onBlur={() => blurField("street")}
                      />
                    </Field>
                  </div>
                  <Field id="field-extNumber" label="Número exterior" error={errors.extNumber}>
                    <input
                      {...fieldProps("field-extNumber", errors.extNumber)}
                      className={inputClass(errors.extNumber)}
                      value={address.extNumber}
                      maxLength={10}
                      placeholder="Ej. 1234"
                      onChange={(e) => updateAddress("extNumber", e.target.value)}
                      onBlur={() => blurField("extNumber")}
                    />
                  </Field>
                  <Field
                    id="field-intNumber"
                    label="Número interior"
                    optional
                    hint="Solo si aplica (departamento, oficina…)."
                    error={errors.intNumber}
                  >
                    <input
                      {...fieldProps("field-intNumber", errors.intNumber, true)}
                      className={inputClass(errors.intNumber)}
                      value={address.intNumber}
                      maxLength={10}
                      placeholder="Ej. 4"
                      onChange={(e) => updateAddress("intNumber", e.target.value)}
                      onBlur={() => blurField("intNumber")}
                    />
                  </Field>
                  <Field id="field-colonia" label="Colonia" error={errors.colonia}>
                    <input
                      {...fieldProps("field-colonia", errors.colonia)}
                      className={inputClass(errors.colonia)}
                      value={address.colonia}
                      autoComplete="address-level3"
                      placeholder="Nombre de la colonia"
                      onChange={(e) => updateAddress("colonia", e.target.value)}
                      onBlur={() => blurField("colonia")}
                    />
                  </Field>
                  <Field
                    id="field-postalCode"
                    label="Código postal"
                    hint="Lo usamos para calcular el costo de envío."
                    error={errors.postalCode}
                  >
                    <input
                      {...fieldProps("field-postalCode", errors.postalCode, true)}
                      className={inputClass(errors.postalCode)}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={5}
                      placeholder="31216"
                      value={address.postalCode}
                      onChange={(e) => updateAddress("postalCode", digitsOnly(e.target.value))}
                      onBlur={() => blurField("postalCode")}
                    />
                  </Field>
                </div>

                <div aria-live="polite">
                  {zone.status === "loading" && (
                    <p className="flex items-center gap-2 text-sm text-deep/70">
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Calculando tu envío…
                    </p>
                  )}
                  {zone.status === "ok" && (
                    <p className="rounded-2xl bg-success/10 px-4 py-3 text-sm text-deep">
                      <strong>Sí entregamos en tu zona.</strong> Envío:{" "}
                      <strong>{zone.quote?.feeLabel}</strong>
                    </p>
                  )}
                  {zone.status === "out" && (
                    <div className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-deep">
                      <p>
                        <strong>Aún no entregamos a domicilio en esa zona.</strong> Puedes elegir uno
                        de nuestros puntos de entrega.
                      </p>
                      <button
                        type="button"
                        onClick={() => selectFulfillment("pickup")}
                        className="btn btn-sm mt-2 rounded-full border-0 bg-deep font-ui font-bold text-cream"
                      >
                        Ver puntos de entrega
                      </button>
                    </div>
                  )}
                  {zone.status === "error" && (
                    <div className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-deep">
                      <p>{zone.message}</p>
                      <button
                        type="button"
                        onClick={() => checkZone(zone.postalCode)}
                        className="btn btn-sm mt-2 rounded-full border-deep/20 bg-white font-ui font-bold text-deep"
                      >
                        Reintentar
                      </button>
                    </div>
                  )}
                </div>

                <Field
                  id="field-instructions"
                  label="Instrucciones de entrega"
                  optional
                  hint="Ej. dejar en recepción a nombre de…, tocar el interfón, dejar en la entrada."
                >
                  <textarea
                    id="field-instructions"
                    aria-describedby="field-instructions-hint"
                    className="textarea textarea-bordered w-full rounded-2xl"
                    rows={3}
                    maxLength={500}
                    value={address.instructions}
                    onChange={(e) => updateAddress("instructions", e.target.value)}
                  />
                </Field>
              </div>
            )}

            {fulfillment === "pickup" && (
              <fieldset className="mt-6 border-t border-base-200 pt-6">
                <legend className="font-display text-lg font-bold text-deep">
                  Elige tu punto de entrega
                </legend>
                <p className="mt-1 text-sm text-deep/70">{config.checkout.pickupNotes}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {PICKUP_POINTS.map((point) => (
                    <RadioCard
                      key={point.id}
                      name="pickupPoint"
                      value={point.id}
                      checked={pickupPointId === point.id}
                      onChange={selectPickupPoint}
                      icon={MapPin}
                      title={point.name}
                      compact
                    >
                      {point.detail}
                    </RadioCard>
                  ))}
                </div>
                {errors.pickupPoint && (
                  <p className="mt-3 text-xs font-bold text-coral">{errors.pickupPoint}</p>
                )}
              </fieldset>
            )}

            <div className="mt-6">
              <DeliveryMap
                destination={mapDestination}
                status={fulfillment === "delivery" ? zone.quote?.status || "idle" : "idle"}
                markers={fulfillment === "pickup" ? PICKUP_POINTS : []}
                selectedMarkerId={fulfillment === "pickup" ? pickupPointId : null}
                onMarkerSelect={selectPickupPoint}
              />
              {fulfillment === "pickup" && (
                <p className="mt-2 text-xs text-deep/60">
                  Toca un punto del mapa o elígelo en la lista.
                </p>
              )}
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="rounded-[2rem] border border-base-300 bg-white p-6">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-5 text-sky" aria-hidden />
              <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
                Elige día y hora
              </h2>
            </div>
            <p className="mt-2 text-sm text-deep/70">
              Elige la hora de inicio, cada 15 minutos. Horario base: lun–vie 7:00 am–8:00 pm ·
              sáb 9:00 am–8:00 pm · dom 12:00–5:00 pm. Los espacios bloqueados no aparecen.
            </p>

            <div id="field-slot" tabIndex={-1} className="focus:outline-none">
              <SlotCalendar
                loading={availabilityLoading}
                error={availabilityError}
                dates={availability.dates}
                byDate={availability.byDate}
                selectedDate={selectedDate}
                slotId={slotId}
                onSelectDate={(dateKey) => {
                  setSelectedDate(dateKey)
                  setSlotId("")
                }}
                onSelectSlot={(id) => {
                  setSlotId(id)
                  clearError("slot")
                }}
                onRetry={loadAvailability}
              />
            </div>
            {errors.slot && <p className="mt-3 text-xs font-bold text-coral">{errors.slot}</p>}
          </section>
        )}

        {step === 4 && (
          <section className="rounded-[2rem] border border-base-300 bg-white p-6">
            <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
              ¿Cómo quieres terminar tu compra?
            </h2>
            <p className="mt-2 text-sm text-deep/70">
              Ya tienes entrega, día y hora. Elige cómo prefieres continuar.
            </p>

            <fieldset className="mt-5">
              <legend className="sr-only">Forma de terminar la compra</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const copy = CHANNEL_COPY[method.id]
                  if (!copy) return null
                  return (
                    <RadioCard
                      key={method.id}
                      name="channel"
                      value={method.id}
                      checked={channel === method.id}
                      onChange={(value) => {
                        setChannel(value)
                        cardApiRef.current = null
                        clearError("channel")
                      }}
                      icon={copy.icon}
                      title={copy.title}
                    >
                      {copy.body}
                      <span className="mt-2 block text-xs text-deep/55">{copy.note}</span>
                    </RadioCard>
                  )
                })}
              </div>
            </fieldset>
            {errors.channel && (
              <p className="mt-3 text-xs font-bold text-coral">{errors.channel}</p>
            )}
            {channel === "card" && <OpenPayCardForm onReady={(api) => { cardApiRef.current = api }} />}
            {channel === "spei" && (
              <p className="mt-4 text-sm text-deep/70">
                Al confirmar te mostramos la CLABE, el monto y la fecha límite para transferir.
              </p>
            )}
          </section>
        )}

        {formError && (
          <p
            className="rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-deep"
            role="alert"
          >
            {formError}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          {step > 1 && (
            <button
              type="button"
              className="btn min-h-12 rounded-full border-deep/20 bg-white font-ui font-bold text-deep"
              onClick={() => setStep((value) => value - 1)}
            >
              Atrás
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="btn min-h-12 gap-2 rounded-full border-0 bg-deep font-ui font-bold text-cream"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Creando pedido…
              </>
            ) : step < 4 ? (
              "Continuar"
            ) : channel === "card" ? (
              "Pagar con tarjeta"
            ) : channel === "spei" ? (
              "Generar datos de SPEI"
            ) : (
              "Confirmar pedido"
            )}
          </button>
        </div>
      </form>

      <aside
        className="h-fit rounded-[2rem] border border-base-300 bg-white p-6 lg:sticky lg:top-24"
        aria-label="Resumen del pedido"
      >
        <h3 className="font-display text-xl font-bold text-deep">Resumen</h3>
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.key} className="flex justify-between gap-3 text-sm">
              <span className="text-deep/80">
                {item.quantity}× {item.name}
                {item.variantLabel && item.variantLabel !== item.size ? ` · ${item.variantLabel}` : ""}
                {item.size ? ` · ${item.size}` : ""}
              </span>
              <span className="font-ui font-bold text-deep">
                ${formatPrice(item.priceCents * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-base-200 pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>${formatPrice(totalCents)} MXN</span>
          </div>
          <div className="flex justify-between">
            <span>Envío</span>
            <span>
              {fulfillment === "pickup"
                ? "Gratis (punto de entrega)"
                : zone.status === "ok"
                  ? zone.quote?.feeLabel
                  : "Por calcular"}
            </span>
          </div>
          <div className="flex justify-between font-display text-lg font-bold text-deep">
            <span>Total</span>
            <span>${formatPrice(grandTotal)} MXN</span>
          </div>
        </div>
        {(pickupPoint || selectedSlot) && (
          <dl className="mt-4 space-y-2 border-t border-base-200 pt-4 text-sm">
            {fulfillment === "pickup" && pickupPoint && (
              <div>
                <dt className="text-deep/60">Punto de entrega</dt>
                <dd className="font-ui font-bold text-deep">{pickupPoint.name}</dd>
              </div>
            )}
            {selectedSlot && (
              <div>
                <dt className="text-deep/60">Día y hora</dt>
                <dd className="font-ui font-bold text-deep">
                  {selectedSlot.displayDate} · {selectedSlot.label}
                </dd>
              </div>
            )}
          </dl>
        )}
      </aside>
    </div>
  )
}
