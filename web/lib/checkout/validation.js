/**
 * Validaciones compartidas entre el formulario de compra y la API de pedidos.
 * Son funciones puras: devuelven un mensaje de error (string) o "" si el valor es válido.
 */

export function digitsOnly(value) {
  return String(value ?? "").replace(/\D/g, "")
}

/** Quita el prefijo +52 / 52 cuando el número trae más de 10 dígitos. */
export function normalizePhone(value) {
  let digits = digitsOnly(value)
  if (digits.length > 10 && digits.startsWith("52")) digits = digits.slice(2)
  return digits
}

/** Lada de 2 o 3 dígitos + 7 dígitos = 9 o 10 dígitos en total. */
export function isValidPhone(value) {
  return /^\d{9,10}$/.test(normalizePhone(value))
}

export function formatPhone(value) {
  const digits = normalizePhone(value)
  if (digits.length === 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
  if (digits.length === 9) return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
  return String(value ?? "").trim()
}

export function phoneError(value) {
  const raw = String(value ?? "").trim()
  if (!raw) return "Escribe tu teléfono."
  if (/[^\d\s()+\-.]/.test(raw)) return "Usa solo números."
  if (!isValidPhone(raw)) {
    return "Escribe la lada (2 o 3 dígitos) y 7 dígitos más. Ej. 614 123 4567."
  }
  return ""
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/

/** Dominios de correo comunes: se aceptan tal cual y sirven para detectar errores de dedo. */
export const COMMON_EMAIL_DOMAINS = [
  "gmail.com",
  "outlook.com",
  "outlook.es",
  "hotmail.com",
  "hotmail.com.mx",
  "hotmail.es",
  "live.com",
  "live.com.mx",
  "msn.com",
  "yahoo.com",
  "yahoo.com.mx",
  "yahoo.es",
  "icloud.com",
  "me.com",
  "prodigy.net.mx",
  "protonmail.com",
  "proton.me",
  "aol.com",
  "mail.com",
  "gmx.com",
  "zoho.com",
]

function levenshtein(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diagonal = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1))
      diagonal = temp
    }
  }
  return prev[b.length]
}

/** Si el dominio parece un error de dedo de uno común (gmial.com, oultook.com), lo sugiere. */
export function suggestEmailDomain(domain) {
  const target = String(domain ?? "").toLowerCase()
  if (!target || COMMON_EMAIL_DOMAINS.includes(target)) return null
  let best = null
  let bestDistance = 3
  for (const candidate of COMMON_EMAIL_DOMAINS) {
    const distance = levenshtein(target, candidate)
    if (distance < bestDistance) {
      bestDistance = distance
      best = candidate
    }
  }
  return bestDistance <= 2 ? best : null
}

/** El correo es opcional: vacío es válido; si se escribe, debe tener formato correcto. */
export function checkEmail(value) {
  const raw = String(value ?? "").trim()
  if (!raw) return { error: "", suggestion: null }
  if (!EMAIL_RE.test(raw)) {
    return { error: "Escribe un correo válido, por ejemplo nombre@gmail.com.", suggestion: null }
  }
  const [local, domain] = raw.split("@")
  const suggestedDomain = suggestEmailDomain(domain)
  if (suggestedDomain) {
    const suggestion = `${local}@${suggestedDomain}`
    return { error: `¿Quisiste escribir ${suggestion}?`, suggestion }
  }
  return { error: "", suggestion: null }
}

export function emailError(value) {
  return checkEmail(value).error
}

export function nameError(value) {
  const raw = String(value ?? "").trim()
  if (raw.length < 2 || !/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2}/.test(raw)) return "Escribe tu nombre."
  return ""
}

export function postalCodeError(value) {
  const raw = String(value ?? "").trim()
  if (!raw) return "Escribe tu código postal."
  if (!/^\d{5}$/.test(raw)) return "El código postal tiene 5 dígitos."
  return ""
}

export function streetError(value) {
  return String(value ?? "").trim().length >= 3 ? "" : "Escribe el nombre de tu calle."
}

const HOUSE_NUMBER_RE = /^[0-9A-Za-z][0-9A-Za-z\-\/ ]{0,9}$/

export function exteriorNumberError(value) {
  const raw = String(value ?? "").trim()
  if (!raw) return "Escribe el número exterior."
  if (!HOUSE_NUMBER_RE.test(raw)) return "Número exterior inválido. Ej. 1234 o 1234-A."
  return ""
}

/** El interior solo aplica en departamentos u oficinas: vacío es válido. */
export function interiorNumberError(value) {
  const raw = String(value ?? "").trim()
  if (!raw) return ""
  if (!HOUSE_NUMBER_RE.test(raw)) return "Número interior inválido. Ej. 4 o B-2."
  return ""
}

export function coloniaError(value) {
  return String(value ?? "").trim().length >= 3 ? "" : "Escribe tu colonia."
}

/** @param {{ name?: string, phone?: string, email?: string }} customer */
export function validateCustomer(customer) {
  return {
    name: nameError(customer.name),
    phone: phoneError(customer.phone),
    email: emailError(customer.email),
  }
}

/** @param {{ street?: string, extNumber?: string, intNumber?: string, colonia?: string, postalCode?: string }} address */
export function validateDeliveryAddress(address) {
  return {
    street: streetError(address.street),
    extNumber: exteriorNumberError(address.extNumber),
    intNumber: interiorNumberError(address.intNumber),
    colonia: coloniaError(address.colonia),
    postalCode: postalCodeError(address.postalCode),
  }
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean)
}

/** Línea de dirección legible para pedidos, correos y mensajes. */
export function buildAddressLine({ street, extNumber, intNumber, colonia, postalCode }) {
  const interior = String(intNumber ?? "").trim()
  return [
    `${String(street).trim()} ${String(extNumber).trim()}`.trim(),
    interior ? `Int. ${interior}` : null,
    `Col. ${String(colonia).trim()}`,
    `CP ${String(postalCode).trim()}`,
    "Chihuahua, Chih.",
  ]
    .filter(Boolean)
    .join(", ")
}
