/**
 * Cliente de OpenPay para el servidor.
 * La llave privada nunca debe llegar al navegador.
 */

function required(name) {
  const value = process.env[name]
  if (!value) throw new Error(`Falta la variable ${name}`)
  return value
}

export function isOpenPayConfigured() {
  return Boolean(
    process.env.OPENPAY_MERCHANT_ID &&
      process.env.OPENPAY_PRIVATE_KEY &&
      process.env.OPENPAY_PUBLIC_KEY &&
      process.env.OPENPAY_BASE_URL
  )
}

export function isOpenPaySandbox() {
  return String(process.env.OPENPAY_BASE_URL || "").includes("sandbox")
}

/** Datos públicos que el navegador necesita para tokenizar la tarjeta. */
export function getOpenPayPublicConfig() {
  if (!process.env.OPENPAY_MERCHANT_ID || !process.env.OPENPAY_PUBLIC_KEY) return null
  return {
    merchantId: process.env.OPENPAY_MERCHANT_ID,
    publicKey: process.env.OPENPAY_PUBLIC_KEY,
    sandbox: isOpenPaySandbox(),
  }
}

function authHeader() {
  const key = required("OPENPAY_PRIVATE_KEY")
  return `Basic ${Buffer.from(`${key}:`).toString("base64")}`
}

/**
 * @param {string} path
 * @param {{ method?: string, body?: object }} [options]
 */
async function openpayRequest(path, options = {}) {
  const merchant = required("OPENPAY_MERCHANT_ID")
  const base = required("OPENPAY_BASE_URL").replace(/\/$/, "")
  const response = await fetch(`${base}/${merchant}${path}`, {
    method: options.method || "GET",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.description || "OpenPay rechazó la operación.")
    error.status = response.status
    error.code = Number(data.error_code) || data.error_code
    error.payload = data
    throw error
  }
  return data
}

/** @param {string} fullName */
export function splitCustomerName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean)
  return {
    name: parts[0] || "Cliente",
    last_name: parts.slice(1).join(" ") || parts[0] || "Cliente",
  }
}

export function pesosFromCents(cents) {
  return Number((Number(cents) / 100).toFixed(2))
}

/**
 * @param {object} input
 */
export async function createCardCharge(input) {
  return openpayRequest("/charges", { method: "POST", body: input })
}

/**
 * @param {object} input
 */
export async function createSpeiCharge(input) {
  return openpayRequest("/charges", { method: "POST", body: input })
}

/** @param {string} chargeId */
export async function getCharge(chargeId) {
  return openpayRequest(`/charges/${encodeURIComponent(chargeId)}`)
}

const ERROR_MESSAGES = {
  3001: "El banco rechazó la tarjeta. Prueba con otra.",
  3002: "La tarjeta está vencida.",
  3003: "La tarjeta no tiene fondos suficientes.",
  3004: "El banco rechazó la tarjeta. Prueba con otra.",
  3005: "El banco pidió verificar la compra. Intenta de nuevo.",
  3006: "La operación no está permitida para esta tarjeta.",
  3008: "La tarjeta no está habilitada para compras en línea.",
  3010: "El banco rechazó la tarjeta. Prueba con otra.",
  3011: "El banco rechazó la tarjeta. Prueba con otra.",
  3012: "Se requiere autorización del banco.",
}

/** @param {{ code?: number, message?: string }} error */
export function friendlyOpenPayError(error) {
  if (error?.code && ERROR_MESSAGES[error.code]) return ERROR_MESSAGES[error.code]
  return "No pudimos procesar el pago. Revisa los datos de la tarjeta e intenta de nuevo."
}
