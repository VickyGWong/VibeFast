const TONE_HEX = {
  cream: "#F8F1E7",
  sky: "#4C9FF2",
  deep: "#1B4268",
  yellow: "#FFB636",
  orange: "#FB6A40",
  coral: "#FF4A4A",
}

const LIGHT_TEXT_TONES = new Set(["sky", "deep", "orange", "coral"])

const BRAND_TEXT_PX = { sm: 11, md: 14, lg: 16 }
const BRAND_LOGO_PX = { sm: 24, md: 36, lg: 48 }

const FONT_DISPLAY = '"Pally", ui-sans-serif, system-ui, sans-serif'
const FONT_UI = '"Bahnschrift", ui-sans-serif, system-ui, sans-serif'
const FONT_BRAND = '"Basique", ui-sans-serif, system-ui, sans-serif'

function isLightText(item) {
  if (item.backgroundMode === "image") return item.textOnImage !== "dark"
  return LIGHT_TEXT_TONES.has(item.tone)
}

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
      document.fonts.load(`700 40px ${FONT_DISPLAY}`),
      document.fonts.load(`500 20px ${FONT_DISPLAY}`),
      document.fonts.load(`700 20px ${FONT_UI}`),
      document.fonts.load(`400 20px ${FONT_BRAND}`),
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
  ctx.drawImage(image, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH)
}

/**
 * Dibuja la pieza directamente en un canvas (1080x1920 historias, 1080x1080 posts),
 * sin capturar el DOM, para que funcione igual en Chrome, Safari y móvil.
 */
export async function renderStudioPng({ item, aspect, content }) {
  await ensureFonts()

  const isStory = aspect === "story"
  const width = 1080
  const height = isStory ? 1920 : 1080
  const s = width / (isStory ? 280 : 360)

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  const light = isLightText(item)
  const textColor = light ? TONE_HEX.cream : TONE_HEX.deep

  ctx.fillStyle = TONE_HEX[item.tone] || TONE_HEX.cream
  ctx.fillRect(0, 0, width, height)

  let imageSkipped = false
  if (item.backgroundMode === "image" && item.backgroundImage) {
    const background = await loadImage(item.backgroundImage)
    if (background) {
      drawCover(ctx, background, width, height)
      if (item.overlay !== false) {
        ctx.fillStyle = light ? "rgba(27,66,104,0.55)" : "rgba(248,241,231,0.55)"
        ctx.fillRect(0, 0, width, height)
      }
    } else {
      imageSkipped = true
    }
  }

  const pad = (isStory ? 20 : 28) * s
  const brandVisible = item.brandVisible !== false
  const brandPosition = item.brandPosition || "top-left"
  const brandOnTop = brandVisible && brandPosition.startsWith("top")
  const brandOnBottom = brandVisible && brandPosition.startsWith("bottom")
  const contentTop = brandOnTop ? 48 * s : pad
  const contentBottom = height - (brandOnBottom ? 48 * s : pad)
  const contentLeft = pad
  const maxWidth = width - pad * 2

  ctx.textBaseline = "top"
  ctx.fillStyle = textColor

  function setLetterSpacing(px) {
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`
  }

  function measureBlock(blocks) {
    return blocks.reduce((sum, block) => sum + block.height + (block.gapBefore || 0), 0)
  }

  function makeTextBlock({ text, font, size, lineHeight, opacity = 1, upper = false, tracking = 0, weight, gapBefore = 0 }) {
    ctx.font = `${weight} ${size * s}px ${font}`
    setLetterSpacing(tracking * size * s)
    const lines = wrapLines(ctx, upper ? String(text ?? "").toUpperCase() : text, maxWidth)
    setLetterSpacing(0)
    return {
      lines,
      font,
      size: size * s,
      weight,
      lineHeight: lineHeight * size * s,
      opacity,
      tracking: tracking * size * s,
      gapBefore: gapBefore * s,
      height: lines.length * lineHeight * size * s,
    }
  }

  function paintBlocks(blocks, startY) {
    let y = startY
    for (const block of blocks) {
      y += block.gapBefore
      ctx.font = `${block.weight} ${block.size}px ${block.font}`
      ctx.globalAlpha = block.opacity
      ctx.fillStyle = textColor
      setLetterSpacing(block.tracking)
      for (const line of block.lines) {
        ctx.fillText(line, contentLeft, y)
        y += block.lineHeight
      }
      setLetterSpacing(0)
      ctx.globalAlpha = 1
    }
  }

  const topBlocks = []
  if (content.eyebrow) {
    topBlocks.push(
      makeTextBlock({
        text: content.eyebrow,
        font: FONT_UI,
        size: isStory ? 10 : 12,
        lineHeight: 1.5,
        opacity: isStory ? 0.8 : 0.75,
        upper: true,
        tracking: 0.16,
        weight: 700,
      })
    )
  }
  if (content.title) {
    topBlocks.push(
      makeTextBlock({
        text: content.title,
        font: FONT_DISPLAY,
        size: isStory ? 24 : 36,
        lineHeight: isStory ? 1.25 : 1,
        weight: 700,
        gapBefore: isStory ? 8 : 12,
      })
    )
  }

  const bottomBlocks = []
  if (content.body) {
    bottomBlocks.push(
      makeTextBlock({
        text: content.body,
        font: FONT_DISPLAY,
        size: isStory ? 14 : 16,
        lineHeight: 1.625,
        opacity: 0.9,
        weight: 500,
      })
    )
  }

  const footerBlocks = []
  if (content.footer) {
    footerBlocks.push(
      makeTextBlock({
        text: content.footer,
        font: FONT_UI,
        size: 12,
        lineHeight: 1.5,
        opacity: content.footerMuted ? 0.7 : 1,
        weight: 700,
        gapBefore: content.footerMuted || !bottomBlocks.length ? 0 : 12,
      })
    )
  }

  const topHeight = measureBlock(topBlocks)
  paintBlocks(topBlocks, contentTop)

  if (isStory) {
    const bottom = [...bottomBlocks, ...footerBlocks]
    const bottomHeight = measureBlock(bottom)
    paintBlocks(bottom, contentBottom - bottomHeight)
  } else {
    const bodyHeight = measureBlock(bottomBlocks)
    const footerHeight = measureBlock(footerBlocks)
    const free = contentBottom - contentTop - topHeight - bodyHeight - footerHeight
    const gap = Math.max(0, free / 2)
    paintBlocks(bottomBlocks, contentTop + topHeight + gap)
    paintBlocks(footerBlocks, contentBottom - footerHeight)
  }

  if (brandVisible) {
    await drawBrand(ctx, { item, light, s, width, height, brandPosition })
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"))
  if (!blob) throw new Error("canvas.toBlob devolvió vacío")

  return { blob, width, height, imageSkipped }
}

async function drawBrand(ctx, { item, light, s, width, height, brandPosition }) {
  const size = item.brandSize || "sm"
  const pad = 20 * s
  const horizontal = brandPosition.endsWith("left") ? "left" : brandPosition.endsWith("right") ? "right" : "center"
  const vertical = brandPosition.startsWith("top") ? "top" : "bottom"

  if (item.brandKind === "logo" && item.brandLogoSrc) {
    const logo = await loadImage(item.brandLogoSrc)
    if (!logo) return
    const logoHeight = (BRAND_LOGO_PX[size] || BRAND_LOGO_PX.sm) * s
    let logoWidth = (logo.naturalWidth / logo.naturalHeight) * logoHeight
    const maxLogoWidth = (width - pad * 2) * 0.7
    let drawHeight = logoHeight
    if (logoWidth > maxLogoWidth) {
      drawHeight = (maxLogoWidth / logoWidth) * logoHeight
      logoWidth = maxLogoWidth
    }
    const x =
      horizontal === "left" ? pad : horizontal === "right" ? width - pad - logoWidth : (width - logoWidth) / 2
    const y = vertical === "top" ? pad : height - pad - drawHeight
    ctx.drawImage(logo, x, y, logoWidth, drawHeight)
    return
  }

  const fontPx = (BRAND_TEXT_PX[size] || BRAND_TEXT_PX.sm) * s
  ctx.font = `400 ${fontPx}px ${FONT_BRAND}`
  ctx.textBaseline = "top"
  ctx.fillStyle = light ? "rgba(248,241,231,0.9)" : "rgba(27,66,104,0.8)"
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${-0.025 * fontPx}px`
  const text = item.brandText || "THE GOOD CO."
  const textWidth = ctx.measureText(text).width
  const x =
    horizontal === "left" ? pad : horizontal === "right" ? width - pad - textWidth : (width - textWidth) / 2
  const y = vertical === "top" ? pad : height - pad - fontPx * 1.5
  ctx.fillText(text, x, y)
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px"
}
