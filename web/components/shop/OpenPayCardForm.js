"use client"

import { useEffect, useId, useRef, useState } from "react"

const OPENPAY_JS = "https://js.openpay.mx/openpay.v1.min.js"
const OPENPAY_DATA_JS = "https://js.openpay.mx/openpay-data.v1.min.js"

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`)
    if (existing) {
      if (existing.dataset.loaded === "1") resolve()
      else existing.addEventListener("load", () => resolve(), { once: true })
      return
    }
    const script = document.createElement("script")
    script.src = src
    script.async = true
    script.onload = () => {
      script.dataset.loaded = "1"
      resolve()
    }
    script.onerror = () => reject(new Error("No se pudo cargar el pago seguro."))
    document.head.appendChild(script)
  })
}

/**
 * Formulario de tarjeta. El número y el CVV se envían directo a OpenPay;
 * nuestro servidor solo recibe un token.
 *
 * @param {{ onReady?: (api: { tokenize: () => Promise<{ tokenId: string, deviceSessionId: string }> }) => void }} props
 */
export default function OpenPayCardForm({ onReady }) {
  const formId = useId().replace(/:/g, "")
  const [status, setStatus] = useState("loading")
  const [error, setError] = useState("")
  const deviceRef = useRef("")
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  useEffect(() => {
    let cancelled = false

    async function boot() {
      try {
        const response = await fetch("/api/openpay/public")
        const data = await response.json()
        if (!response.ok || !data.ok) throw new Error(data.error || "Pago no disponible.")

        await loadScript(OPENPAY_JS)
        await loadScript(OPENPAY_DATA_JS)
        if (cancelled || !window.OpenPay) return

        window.OpenPay.setId(data.merchantId)
        window.OpenPay.setApiKey(data.publicKey)
        window.OpenPay.setSandboxMode(Boolean(data.sandbox))
        deviceRef.current = window.OpenPay.deviceData.setup(formId) || ""
        setStatus("ready")
      } catch (bootError) {
        if (!cancelled) {
          setStatus("error")
          setError(bootError.message || "No pudimos preparar el pago con tarjeta.")
        }
      }
    }

    boot()
    return () => {
      cancelled = true
    }
  }, [formId])

  useEffect(() => {
    if (status !== "ready") return
    onReadyRef.current?.({
      tokenize() {
        return new Promise((resolve, reject) => {
          const form = document.getElementById(formId)
          if (!form || !window.OpenPay) {
            reject(new Error("El formulario de tarjeta no está listo."))
            return
          }
          window.OpenPay.token.extractFormAndCreate(
            formId,
            (response) => {
              const tokenId = response?.data?.id
              if (!tokenId) {
                reject(new Error("OpenPay no devolvió la tarjeta."))
                return
              }
              resolve({ tokenId, deviceSessionId: deviceRef.current })
            },
            (response) => {
              const message =
                response?.data?.description ||
                response?.message ||
                "Revisa el número, la fecha y el código de la tarjeta."
              reject(new Error(message))
            }
          )
        })
      },
    })
  }, [status, formId])

  return (
    <div className="mt-5 rounded-2xl border border-base-200 bg-cream/60 p-4">
      <p className="font-ui text-sm font-bold text-deep">Datos de la tarjeta</p>
      <p className="mt-1 text-xs text-deep/60">
        El número se envía directo a OpenPay. No lo guardamos en la página.
      </p>

      {status === "loading" && <p className="mt-3 text-sm text-deep/70">Preparando el pago seguro…</p>}
      {status === "error" && (
        <p className="mt-3 text-sm font-bold text-coral" role="alert">
          {error}
        </p>
      )}

      <form id={formId} className="mt-3 grid gap-3" onSubmit={(event) => event.preventDefault()}>
        <label className="grid gap-1 text-sm">
          <span className="font-ui font-bold text-deep">Nombre en la tarjeta</span>
          <input
            data-openpay-card="holder_name"
            className="input input-bordered w-full rounded-2xl"
            autoComplete="cc-name"
            required
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-ui font-bold text-deep">Número de tarjeta</span>
          <input
            data-openpay-card="card_number"
            className="input input-bordered w-full rounded-2xl"
            inputMode="numeric"
            autoComplete="cc-number"
            maxLength={19}
            required
          />
        </label>
        <div className="grid grid-cols-3 gap-3">
          <label className="grid gap-1 text-sm">
            <span className="font-ui font-bold text-deep">Mes</span>
            <input
              data-openpay-card="expiration_month"
              className="input input-bordered w-full rounded-2xl"
              inputMode="numeric"
              autoComplete="cc-exp-month"
              placeholder="MM"
              maxLength={2}
              required
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-ui font-bold text-deep">Año</span>
            <input
              data-openpay-card="expiration_year"
              className="input input-bordered w-full rounded-2xl"
              inputMode="numeric"
              autoComplete="cc-exp-year"
              placeholder="AA"
              maxLength={2}
              required
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-ui font-bold text-deep">CVV</span>
            <input
              data-openpay-card="cvv2"
              className="input input-bordered w-full rounded-2xl"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              required
            />
          </label>
        </div>
      </form>
    </div>
  )
}
