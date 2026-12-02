import {
  CANVAS_WIDTH,
  FONT_STACKS,
  TONE_HEX,
  isLightText,
  resolveLayerColor,
} from "@/components/studio/studioLayers"

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null)
    const image = new Image()
    const isRemote = /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)
    if (isRemote) image.crossOrigin = "anonymous"
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

async function ensureFonts() {
  if (!document.fonts?.load) return
  try {
    await Promise.all([
      document.fonts.load(`700 40px ${FONT_STACKS.display}`),
      document.fonts.load(`500 20px ${FONT_STACKS.display}`),
      document.fonts.load(`700 20px ${FONT_STACKS.ui}`),
      document.fonts.load(`400 20px ${FONT_STACKS.brand}`),
    ])
    await document.fonts.ready
  } catch {
    // Sin fuentes personalizadas el canvas usa la fuente de respaldo.
  }
}

function wrapLines(ctx, text, maxWidth) {
  const lines = []
  for (const paragraph of String(text ?? "").split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (!words.length) {
      lines.push("")
      continue
    }
    let current = words[0]
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate
      } else {
        lines.push(current)
        current = words[i]
      }
    }
    lines.push(current)
  }
  return lines
}

function drawCover(ctx, image, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const drawW = image.naturalWidth * scale
  const drawH = image.naturalHeight * scale
  drawScaled(ctx, image, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH)
}

/**
 * Reduce en pasos de 2x antes del dibujo final. Un solo drawImage con reducción
 * grande (p. ej. 2063px -> 300px) produce bordes dentados; por pasos queda nítido.
 */
function drawScaled(ctx, image, x, y, dw, dh) {
  let source = image
  let sw = image.naturalWidth || image.width
  let sh = image.naturalHeight || image.height

  while (sw / 2 >= dw && sh / 2 >= dh) {
    const stepW = Math.max(1, Math.round(sw / 2))
    const stepH = Math.max(1, Math.round(sh / 2))
    const step = document.createElement("canvas")
    step.width = stepW
    step.height = stepH
    const stepCtx = step.getContext("2d")
    stepCtx.imageSmoothingEnabled = true
    stepCtx.imageSmoothingQuality = "high"
    stepCtx.drawImage(source, 0, 0, sw, sh, 0, 0, stepW, stepH)
    source = step
    sw = stepW
    sh = stepH
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(source, 0, 0, sw, sh, x, y, dw, dh)
}

function drawTextLayer(ctx, layer, item, width, height) {
  const size = Number(layer.size) || 48
  const lineHeight = size * (Number(layer.lineHeight) || 1.2)
  const boxWidth = (Number(layer.w) / 100) * width
  const left = (Number(layer.x) / 100) * width

  ctx.font = `${layer.weight || 500} ${size}px ${FONT_STACKS[layer.font] || FONT_STACKS.display}`
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${(Number(layer.tracking) || 0) * size}px`

  const raw = String(layer.text ?? "")
  const lines = wrapLines(ctx, layer.upper ? raw.toUpperCase() : raw, boxWidth)
  const blockHeight = lines.length * lineHeight
  const anchorY = (Number(layer.y) / 100) * height
  const top = layer.anchor === "bottom" ? anchorY - blockHeight : anchorY

  ctx.globalAlpha = layer.opacity ?? 1
  ctx.fillStyle = resolveLayerColor(layer, item)
  ctx.textBaseline = "middle"

  let textX = left
  ctx.textAlign = "left"
  if (layer.align === "center") {
    ctx.textAlign = "center"
    textX = left + boxWidth / 2
  } else if (layer.align === "right") {
    ctx.textAlign = "right"
    textX = left + boxWidth
  }

  lines.forEach((line, index) => {
    ctx.fillText(line, textX, top + index * lineHeight + lineHeight / 2)
  })

  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px"
  ctx.globalAlpha = 1
  ctx.textAlign = "left"
}

async function drawImageLayer(ctx, layer, width, height) {
  const image = await loadImage(layer.src)
  if (!image) return false

  const dw = (Number(layer.w) / 100) * width
  const dh = dw * ((image.naturalHeight || 1) / (image.naturalWidth || 1))
  const x = (Number(layer.x) / 100) * width
  const anchorY = (Number(layer.y) / 100) * height
  const y = layer.anchor === "bottom" ? anchorY - dh : anchorY

  ctx.globalAlpha = layer.opacity ?? 1
  drawScaled(ctx, image, x, y, dw, dh)
  ctx.globalAlpha = 1
  return true
}

/**
 * Dibuja la pieza (fondo + capas) directamente en un canvas de 1080x1920 (historias)
 * o 1080x1080 (posts), sin capturar el DOM.
 */
export async function renderStudioPng({ item, aspect }) {
  await ensureFonts()

  const width = CANVAS_WIDTH
  const height = aspect === "story" ? 1920 : 1080

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")

  ctx.fillStyle = TONE_HEX[item.tone] || TONE_HEX.cream
  ctx.fillRect(0, 0, width, height)

  let imageSkipped = false
  if (item.backgroundMode === "image" && item.backgroundImage) {
    const background = await loadImage(item.backgroundImage)
    if (background) {
      drawCover(ctx, background, width, height)
      if (item.overlay !== false) {
        ctx.fillStyle = isLightText(item) ? "rgba(27,66,104,0.55)" : "rgba(248,241,231,0.55)"
        ctx.fillRect(0, 0, width, height)
      }
    } else {
      imageSkipped = true
    }
  }

  for (const layer of item.layers || []) {
    if (layer.type === "image") {
      const ok = await drawImageLayer(ctx, layer, width, height)
      if (!ok) imageSkipped = true
    } else {
      drawTextLayer(ctx, layer, item, width, height)
    }
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"))
  if (!blob) throw new Error("canvas.toBlob devolvió vacío")

  return { blob, width, height, imageSkipped }
}
