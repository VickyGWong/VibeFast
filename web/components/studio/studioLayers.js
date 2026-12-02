/**
 * Modelo de capas libres para las plantillas del studio.
 * Todas las medidas de texto están en "px de diseño" sobre un lienzo de 1080 de ancho,
 * y las posiciones/anchos en % del lienzo, así la vista previa y el PNG coinciden.
 */

export const CANVAS_WIDTH = 1080

export const FONT_STACKS = {
  display: '"Pally", ui-sans-serif, system-ui, sans-serif',
  ui: '"Bahnschrift", ui-sans-serif, system-ui, sans-serif',
  brand: '"Basique", ui-sans-serif, system-ui, sans-serif',
}

export const FONT_OPTIONS = [
  { id: "display", label: "Pally (títulos y texto)" },
  { id: "ui", label: "Bahnschrift (etiquetas)" },
  { id: "brand", label: "Basique (logotipo)" },
]

export const TONE_HEX = {
  cream: "#F8F1E7",
  sky: "#4C9FF2",
  deep: "#1B4268",
  yellow: "#FFB636",
  orange: "#FB6A40",
  coral: "#FF4A4A",
}

export const COLOR_HEX = { ...TONE_HEX, white: "#FFFFFF" }

export const COLOR_OPTIONS = [
  { id: "auto", label: "Automático (según fondo)" },
  { id: "cream", label: "Crema" },
  { id: "white", label: "Blanco" },
  { id: "deep", label: "Deep (azul oscuro)" },
  { id: "sky", label: "Sky" },
  { id: "yellow", label: "Amarillo" },
  { id: "orange", label: "Naranja" },
  { id: "coral", label: "Coral" },
]

const LIGHT_TEXT_TONES = new Set(["sky", "deep", "orange", "coral"])

const HANDLE = "@co.thegood"
const LOGO_TEXT = "THE GOOD CO."

export function isLightText(item) {
  if (item.backgroundMode === "image") return item.textOnImage !== "dark"
  return LIGHT_TEXT_TONES.has(item.tone)
}

export function resolveLayerColor(layer, item) {
  if (layer.color && layer.color !== "auto" && COLOR_HEX[layer.color]) {
    return COLOR_HEX[layer.color]
  }
  return isLightText(item) ? TONE_HEX.cream : TONE_HEX.deep
}

export function newLayerId(prefix = "layer") {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`
}

export function createTextLayer(overrides = {}) {
  return {
    type: "text",
    id: newLayerId("txt"),
    label: "Texto",
    text: "Nuevo texto",
    bind: null,
    x: 10,
    y: 40,
    w: 80,
    anchor: "top",
    font: "display",
    weight: 700,
    size: 80,
    lineHeight: 1.2,
    tracking: 0,
    align: "left",
    color: "auto",
    opacity: 1,
    upper: false,
    ...overrides,
  }
}

export function createImageLayer(overrides = {}) {
  return {
    type: "image",
    id: newLayerId("img"),
    label: "Logo / imagen",
    src: "/brand/logotipo-horizontal.png",
    x: 30,
    y: 40,
    w: 40,
    anchor: "top",
    opacity: 1,
    ...overrides,
  }
}

const BRAND_TEXT_PX = {
  story: { sm: 42, md: 54, lg: 62 },
  post: { sm: 33, md: 42, lg: 48 },
}

const BRAND_LOGO_W = {
  story: { sm: 30, md: 42, lg: 56 },
  post: { sm: 24, md: 34, lg: 46 },
}

/**
 * Capas iniciales que reproducen la plantilla original a partir de los campos del item.
 * kind: "cover" | "slide" | "weekly" | "post"
 */
export function buildDefaultLayers(item, kind) {
  const isStory = kind !== "post"
  const key = isStory ? "story" : "post"
  const prefix = item.id || "item"
  const layers = []

  const brandVisible = item.brandVisible !== false
  const brandPosition = item.brandPosition || "top-left"
  const brandOnTop = brandVisible && brandPosition.startsWith("top")
  const brandOnBottom = brandVisible && brandPosition.startsWith("bottom")
  const brandSize = item.brandSize || "sm"
  const xPad = isStory ? 7.1 : 7.8
  const wFull = 100 - xPad * 2

  if (brandVisible) {
    const padX = isStory ? 7.1 : 5.6
    const padY = isStory ? 4 : 5.6
    const horizontal = brandPosition.endsWith("left")
      ? "left"
      : brandPosition.endsWith("right")
        ? "right"
        : "center"
    const bottom = brandPosition.startsWith("bottom")
    const isLogo = item.brandKind === "logo" && item.brandLogoSrc
    const w = isLogo ? BRAND_LOGO_W[key][brandSize] || BRAND_LOGO_W[key].sm : 60
    const x = horizontal === "left" ? padX : horizontal === "right" ? 100 - padX - w : (100 - w) / 2
    const y = bottom ? 100 - padY : padY

    if (isLogo) {
      layers.push(
        createImageLayer({
          id: `${prefix}-brand`,
          label: "Logo",
          src: item.brandLogoSrc,
          x,
          y,
          w,
          anchor: bottom ? "bottom" : "top",
        })
      )
    } else {
      layers.push(
        createTextLayer({
          id: `${prefix}-brand`,
          label: "Marca",
          text: item.brandText || LOGO_TEXT,
          x,
          y,
          w,
          anchor: bottom ? "bottom" : "top",
          font: "brand",
          weight: 400,
          size: BRAND_TEXT_PX[key][brandSize] || BRAND_TEXT_PX[key].sm,
          lineHeight: 1.5,
          tracking: -0.025,
          align: horizontal,
          opacity: 0.9,
        })
      )
    }
  }

  if (isStory) {
    const eyebrowY = brandOnTop ? 9.6 : 4
    const bottomEdge = 100 - (brandOnBottom ? 9.6 : 4)
    const eyebrow = kind === "cover" ? item.subtitle : item.eyebrow
    const footerText = kind === "weekly" ? item.cta || "" : item.cta || HANDLE

    if (eyebrow) {
      layers.push(
        createTextLayer({
          id: `${prefix}-eyebrow`,
          label: "Etiqueta",
          text: eyebrow,
          bind: kind === "cover" ? "subtitle" : "eyebrow",
          x: xPad,
          y: eyebrowY,
          w: wFull,
          font: "ui",
          weight: 700,
          size: 39,
          lineHeight: 1.5,
          tracking: 0.16,
          upper: true,
          opacity: 0.8,
        })
      )
    }
    layers.push(
      createTextLayer({
        id: `${prefix}-title`,
        label: "Título",
        text: item.title || "",
        bind: "title",
        x: xPad,
        y: eyebrowY + 4.6,
        w: wFull,
        font: "display",
        weight: 700,
        size: 93,
        lineHeight: 1.25,
      })
    )
    if (item.body) {
      layers.push(
        createTextLayer({
          id: `${prefix}-body`,
          label: "Cuerpo",
          text: item.body,
          bind: "body",
          x: xPad,
          y: footerText ? bottomEdge - 6 : bottomEdge,
          w: wFull,
          anchor: "bottom",
          font: "display",
          weight: 500,
          size: 54,
          lineHeight: 1.625,
          opacity: 0.9,
        })
      )
    }
    if (footerText) {
      const isCta = Boolean(item.cta)
      layers.push(
        createTextLayer({
          id: `${prefix}-footer`,
          label: isCta ? "CTA" : "@ de Instagram",
          text: footerText,
          bind: isCta ? "cta" : null,
          x: xPad,
          y: bottomEdge,
          w: wFull,
          anchor: "bottom",
          font: "ui",
          weight: 700,
          size: 46,
          lineHeight: 1.5,
          opacity: isCta ? 1 : 0.7,
        })
      )
    }
  } else {
    const eyebrowY = brandOnTop ? 13.3 : 7.8
    const bottomEdge = 100 - (brandOnBottom ? 13.3 : 7.8)
    if (item.eyebrow) {
      layers.push(
        createTextLayer({
          id: `${prefix}-eyebrow`,
          label: "Etiqueta",
          text: item.eyebrow,
          bind: "eyebrow",
          x: xPad,
          y: eyebrowY,
          w: wFull,
          font: "ui",
          weight: 700,
          size: 36,
          lineHeight: 1.5,
          tracking: 0.16,
          upper: true,
          opacity: 0.75,
        })
      )
    }
    layers.push(
      createTextLayer({
        id: `${prefix}-title`,
        label: "Título",
        text: item.title || "",
        bind: "title",
        x: xPad,
        y: eyebrowY + 8.3,
        w: wFull,
        font: "display",
        weight: 700,
        size: 108,
        lineHeight: 1,
      })
    )
    if (item.body) {
      layers.push(
        createTextLayer({
          id: `${prefix}-body`,
          label: "Cuerpo",
          text: item.body,
          bind: "body",
          x: xPad,
          y: 52,
          w: wFull,
          font: "display",
          weight: 500,
          size: 48,
          lineHeight: 1.625,
          opacity: 0.9,
        })
      )
    }
    layers.push(
      createTextLayer({
        id: `${prefix}-footer`,
        label: "@ de Instagram",
        text: HANDLE,
        x: xPad,
        y: bottomEdge,
        w: wFull,
        anchor: "bottom",
        font: "ui",
        weight: 700,
        size: 36,
        lineHeight: 1.5,
        opacity: 0.7,
      })
    )
  }

  return layers
}

export function ensureLayers(item, kind) {
  if (Array.isArray(item.layers)) return item
  return { ...item, layers: buildDefaultLayers(item, kind) }
}

export function layerSummary(layer) {
  if (layer.type === "image") return layer.label || "Imagen"
  const text = String(layer.text || "").replace(/\s+/g, " ").trim()
  if (!text) return layer.label || "Texto vacío"
  return text.length > 26 ? `${text.slice(0, 26)}…` : text
}
