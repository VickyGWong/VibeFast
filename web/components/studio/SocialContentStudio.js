"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { renderStudioPng } from "@/components/studio/renderStudioPng"
import {
  brandTokens,
  getDefaultStudioState,
  imagePresets,
  logoPresets,
  monthMeta,
  normalizeStudioState,
} from "@/data/social-content-month"

const STORAGE_KEY = "tgc-social-studio-2026-12-v3"

const BRAND_POSITIONS = [
  { id: "top-left", label: "Arriba izq." },
  { id: "top-center", label: "Arriba centro" },
  { id: "top-right", label: "Arriba der." },
  { id: "bottom-left", label: "Abajo izq." },
  { id: "bottom-center", label: "Abajo centro" },
  { id: "bottom-right", label: "Abajo der." },
]

const BRAND_POSITION_CLASS = {
  "top-left": "top-0 left-0 items-start text-left",
  "top-center": "top-0 left-0 right-0 items-center text-center",
  "top-right": "top-0 right-0 items-end text-right",
  "bottom-left": "bottom-0 left-0 items-start text-left",
  "bottom-center": "bottom-0 left-0 right-0 items-center text-center",
  "bottom-right": "bottom-0 right-0 items-end text-right",
}

const BRAND_TEXT_SIZE = {
  sm: "text-[11px]",
  md: "text-sm",
  lg: "text-base",
}

const BRAND_LOGO_SIZE = {
  sm: "h-6",
  md: "h-9",
  lg: "h-12",
}

const TONE_HEX = {
  cream: brandTokens.cream,
  sky: brandTokens.sky,
  deep: brandTokens.deep,
  yellow: brandTokens.yellow,
  orange: brandTokens.orange,
  coral: brandTokens.coral,
}

const LIGHT_TEXT_TONES = new Set(["sky", "deep", "orange", "coral"])

const SECTIONS = [
  { id: "calendario", label: "Calendario" },
  { id: "highlights", label: "Historias destacadas" },
  { id: "posts", label: "Posts" },
  { id: "stories", label: "Stories de la semana" },
  { id: "tiktok", label: "TikTok / Reels" },
  { id: "canva", label: "JSON y Canva" },
  { id: "brand", label: "Brandbook" },
]

function isLightText(item) {
  if (item.backgroundMode === "image") {
    return item.textOnImage !== "dark"
  }
  return LIGHT_TEXT_TONES.has(item.tone)
}

function formatDate(iso) {
  if (!iso) return ""
  const date = new Date(`${iso}T12:00:00`)
  return date.toLocaleDateString("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1">
      <span className="font-ui text-xs font-bold uppercase tracking-wider text-deep/55">{label}</span>
      {children}
    </label>
  )
}

function TextBox({ value, onChange, multiline = false, rows = 3, className = "" }) {
  const shared =
    "w-full rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm leading-relaxed text-deep outline-none focus:border-sky"
  if (multiline) {
    return (
      <textarea
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        spellCheck={false}
        className={`${shared} resize-y ${className}`}
      />
    )
  }
  return (
    <input
      type="text"
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
      spellCheck={false}
      className={`${shared} ${className}`}
    />
  )
}

function BrandMarkLayer({ item, light = false }) {
  if (item.brandVisible === false) return null

  const position = item.brandPosition || "top-left"
  const size = item.brandSize || "sm"
  const kind = item.brandKind || "text"
  const pad = "p-5"

  return (
    <div
      className={`pointer-events-none absolute z-20 flex ${pad} ${BRAND_POSITION_CLASS[position] || BRAND_POSITION_CLASS["top-left"]}`}
    >
      {kind === "logo" && item.brandLogoSrc ? (
        <img
          src={item.brandLogoSrc}
          alt={item.brandText || brandTokens.logoText}
          className={`${BRAND_LOGO_SIZE[size] || BRAND_LOGO_SIZE.sm} w-auto max-w-[70%] object-contain`}
        />
      ) : (
        <p
          className={`font-brand tracking-tight ${BRAND_TEXT_SIZE[size] || BRAND_TEXT_SIZE.sm} ${
            light ? "text-cream/90" : "text-deep/80"
          }`}
        >
          {item.brandText || brandTokens.logoText}
        </p>
      )}
    </div>
  )
}

function FrameSurface({ item, aspect = "story", exportMode = false, children, frameRef }) {
  const light = isLightText(item)
  const isStory = aspect === "story"
  const sizeClass = exportMode
    ? isStory
      ? "h-[1920px] w-[1080px]"
      : "h-[1080px] w-[1080px]"
    : isStory
      ? "aspect-[9/16] w-full max-w-[280px]"
      : "aspect-square w-full max-w-[360px]"

  const padClass = exportMode ? (isStory ? "p-16" : "p-20") : isStory ? "p-5" : "p-7"
  const radiusClass = exportMode ? "rounded-none" : isStory ? "rounded-[1.75rem]" : "rounded-[1.5rem]"
  const brandPosition = item.brandPosition || "top-left"
  const brandVisible = item.brandVisible !== false
  const brandReserveTop = brandVisible && brandPosition.startsWith("top")
  const brandReserveBottom = brandVisible && brandPosition.startsWith("bottom")

  const backgroundStyle =
    item.backgroundMode === "image" && item.backgroundImage
      ? {
          backgroundImage: `url(${item.backgroundImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundColor: TONE_HEX[item.tone] || TONE_HEX.cream,
        }
      : {
          backgroundColor: TONE_HEX[item.tone] || TONE_HEX.cream,
        }

  return (
    <div
      ref={frameRef}
      className={`relative mx-auto overflow-hidden border border-deep/10 ${radiusClass} ${sizeClass} ${
        light ? "text-cream" : "text-deep"
      }`}
      style={backgroundStyle}
    >
      {item.backgroundMode === "image" && item.backgroundImage && item.overlay !== false ? (
        <div
          className={`absolute inset-0 ${light ? "bg-deep/55" : "bg-cream/55"}`}
          aria-hidden
        />
      ) : null}
      <BrandMarkLayer item={item} light={light} />
      <div
        className={`relative z-10 flex h-full flex-col justify-between ${padClass} ${
          brandReserveTop ? "pt-12" : ""
        } ${brandReserveBottom ? "pb-12" : ""}`}
      >
        {children}
      </div>
    </div>
  )
}

function BrandControls({ item, onChange }) {
  function readLogoFile(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      onChange({
        brandVisible: true,
        brandKind: "logo",
        brandLogoSrc: String(reader.result || ""),
      })
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
      <p className="font-display text-sm font-bold">Marca / logo</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChange({ brandVisible: true, brandKind: "text" })}
          className={`rounded-full px-3 py-1.5 font-ui text-xs font-bold ${
            item.brandVisible !== false && item.brandKind !== "logo"
              ? "bg-deep text-cream"
              : "bg-cream text-deep"
          }`}
        >
          Texto
        </button>
        <button
          type="button"
          onClick={() =>
            onChange({
              brandVisible: true,
              brandKind: "logo",
              brandLogoSrc: item.brandLogoSrc || logoPresets[0].src,
            })
          }
          className={`rounded-full px-3 py-1.5 font-ui text-xs font-bold ${
            item.brandVisible !== false && item.brandKind === "logo"
              ? "bg-deep text-cream"
              : "bg-cream text-deep"
          }`}
        >
          Logo imagen
        </button>
        <button
          type="button"
          onClick={() => onChange({ brandVisible: false })}
          className={`rounded-full px-3 py-1.5 font-ui text-xs font-bold ${
            item.brandVisible === false ? "bg-deep text-cream" : "bg-cream text-deep"
          }`}
        >
          Ocultar
        </button>
      </div>

      {item.brandVisible !== false && item.brandKind !== "logo" ? (
        <Field label="Texto de marca">
          <TextBox
            value={item.brandText || brandTokens.logoText}
            onChange={(brandText) => onChange({ brandText, brandKind: "text", brandVisible: true })}
            className="font-brand"
          />
        </Field>
      ) : null}

      {item.brandVisible !== false && item.brandKind === "logo" ? (
        <>
          <Field label="Preset de logo">
            <select
              value={
                logoPresets.some((preset) => preset.src === item.brandLogoSrc)
                  ? item.brandLogoSrc
                  : ""
              }
              onChange={(event) =>
                onChange({
                  brandVisible: true,
                  brandKind: "logo",
                  brandLogoSrc: event.target.value,
                })
              }
              className="w-full rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm"
            >
              <option value="">Elegir…</option>
              {logoPresets.map((preset) => (
                <option key={preset.src} value={preset.src}>
                  {preset.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="URL / ruta del logo">
            <TextBox
              value={item.brandLogoSrc?.startsWith("data:") ? "" : item.brandLogoSrc || ""}
              onChange={(brandLogoSrc) =>
                onChange({ brandVisible: true, brandKind: "logo", brandLogoSrc })
              }
            />
          </Field>
          <Field label="Subir logo">
            <input
              type="file"
              accept="image/*"
              onChange={(event) => readLogoFile(event.target.files?.[0])}
              className="block w-full text-xs"
            />
          </Field>
        </>
      ) : null}

      {item.brandVisible !== false ? (
        <>
          <Field label="Posición">
            <select
              value={item.brandPosition || "top-left"}
              onChange={(event) => onChange({ brandPosition: event.target.value })}
              className="w-full rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm"
            >
              {BRAND_POSITIONS.map((position) => (
                <option key={position.id} value={position.id}>
                  {position.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tamaño">
            <select
              value={item.brandSize || "sm"}
              onChange={(event) => onChange({ brandSize: event.target.value })}
              className="w-full rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm"
            >
              <option value="sm">Chico</option>
              <option value="md">Mediano</option>
              <option value="lg">Grande</option>
            </select>
          </Field>
        </>
      ) : (
        <p className="text-xs text-deep/55">La marca está oculta en esta pieza.</p>
      )}
    </div>
  )
}

function BackgroundControls({ item, onChange }) {
  function readFile(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      onChange({
        backgroundMode: "image",
        backgroundImage: String(reader.result || ""),
      })
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
      <p className="font-display text-sm font-bold">Fondo</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChange({ backgroundMode: "color", backgroundImage: "" })}
          className={`rounded-full px-3 py-1.5 font-ui text-xs font-bold ${
            item.backgroundMode !== "image" ? "bg-deep text-cream" : "bg-cream text-deep"
          }`}
        >
          Color fijo
        </button>
        <button
          type="button"
          onClick={() =>
            onChange({
              backgroundMode: "image",
              backgroundImage: item.backgroundImage || imagePresets[0].src,
            })
          }
          className={`rounded-full px-3 py-1.5 font-ui text-xs font-bold ${
            item.backgroundMode === "image" ? "bg-deep text-cream" : "bg-cream text-deep"
          }`}
        >
          Imagen
        </button>
      </div>

      <Field label="Tono / color de marca">
        <select
          value={item.tone}
          onChange={(event) => onChange({ tone: event.target.value })}
          className="w-full rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm"
        >
          {Object.keys(TONE_HEX).map((tone) => (
            <option key={tone} value={tone}>
              {tone}
            </option>
          ))}
        </select>
      </Field>

      {item.backgroundMode === "image" ? (
        <>
          <Field label="Preset del banco de fotos">
            <select
              value={imagePresets.some((preset) => preset.src === item.backgroundImage) ? item.backgroundImage : ""}
              onChange={(event) =>
                onChange({
                  backgroundMode: "image",
                  backgroundImage: event.target.value,
                })
              }
              className="w-full rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm"
            >
              <option value="">Elegir…</option>
              {imagePresets.map((preset) => (
                <option key={preset.src} value={preset.src}>
                  {preset.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="URL de imagen (o ruta /images/…)">
            <TextBox
              value={item.backgroundImage?.startsWith("data:") ? "" : item.backgroundImage || ""}
              onChange={(backgroundImage) =>
                onChange({ backgroundMode: "image", backgroundImage })
              }
            />
          </Field>
          <Field label="Subir imagen desde tu dispositivo">
            <input
              type="file"
              accept="image/*"
              onChange={(event) => readFile(event.target.files?.[0])}
              className="block w-full text-xs"
            />
          </Field>
          <div className="flex flex-wrap gap-3 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={item.overlay !== false}
                onChange={(event) => onChange({ overlay: event.target.checked })}
              />
              Overlay para legibilidad
            </label>
            <label className="inline-flex items-center gap-2">
              Texto
              <select
                value={item.textOnImage || "light"}
                onChange={(event) => onChange({ textOnImage: event.target.value })}
                className="rounded-lg border border-deep/15 bg-cream px-2 py-1 text-xs"
              >
                <option value="light">claro</option>
                <option value="dark">oscuro</option>
              </select>
            </label>
          </div>
          <p className="text-xs text-deep/55">
            Si subes un archivo grande, puede no caber en el guardado local; descarga PNG o JSON
            después de ajustar.
          </p>
        </>
      ) : null}
    </div>
  )
}

export default function SocialContentStudio() {
  const [section, setSection] = useState("calendario")
  const [state, setState] = useState(null)
  const [activeHighlight, setActiveHighlight] = useState("highlight-compra")
  const [activeSlideId, setActiveSlideId] = useState(null)
  const [activePostId, setActivePostId] = useState(null)
  const [activeStoryId, setActiveStoryId] = useState(null)
  const [status, setStatus] = useState("")
  const [exporting, setExporting] = useState(false)
  const [exportResult, setExportResult] = useState(null)
  const importRef = useRef(null)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const next = normalizeStudioState(raw ? JSON.parse(raw) : {})
      setState(next)
      setActiveHighlight(next.highlightCovers[0]?.id || "highlight-compra")
      setActivePostId(next.feedPosts[0]?.id || null)
      setActiveStoryId(next.weeklyStories[0]?.id || null)
      const firstSlides = next.highlightStories[next.highlightCovers[0]?.id] || []
      setActiveSlideId(firstSlides[0]?.id || null)
    } catch {
      const next = getDefaultStudioState()
      setState(next)
    }
  }, [])

  useEffect(() => {
    if (!state || !activeHighlight) return
    // null = Portada seleccionada a propósito; no forzar un slide.
    if (activeSlideId == null) return
    const slides = state.highlightStories[activeHighlight] || []
    if (!slides.find((slide) => slide.id === activeSlideId)) {
      setActiveSlideId(null)
    }
  }, [state, activeHighlight, activeSlideId])

  function persist(next) {
    const normalized = normalizeStudioState(next)
    setState(normalized)
    try {
      const serializable = JSON.parse(JSON.stringify(normalized))
      // Evitar tumbar localStorage con data URLs enormes
      const stripDataUrls = (item) => {
        let next = item
        if (item?.backgroundImage?.startsWith("data:")) {
          next = { ...next, backgroundImage: "", backgroundMode: item.backgroundMode }
        }
        if (item?.brandLogoSrc?.startsWith("data:")) {
          next = {
            ...next,
            brandLogoSrc: "/brand/logotipo-horizontal.png",
            brandKind: item.brandKind || "logo",
          }
        }
        return next
      }
      serializable.highlightCovers = serializable.highlightCovers.map(stripDataUrls)
      serializable.feedPosts = serializable.feedPosts.map(stripDataUrls)
      serializable.weeklyStories = serializable.weeklyStories.map(stripDataUrls)
      serializable.highlightStories = Object.fromEntries(
        Object.entries(serializable.highlightStories).map(([key, slides]) => [
          key,
          slides.map(stripDataUrls),
        ])
      )
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable))
      setStatus("Guardado en este navegador")
    } catch {
      setStatus("Guardado parcial: imagen local no persistió (usa Descargar PNG)")
    }
  }

  function updateHighlightCover(id, patch) {
    persist({
      ...state,
      highlightCovers: state.highlightCovers.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    })
  }

  function updateHighlightSlide(highlightId, slideId, patch) {
    const slides = state.highlightStories[highlightId] || []
    persist({
      ...state,
      highlightStories: {
        ...state.highlightStories,
        [highlightId]: slides.map((slide) =>
          slide.id === slideId ? { ...slide, ...patch } : slide
        ),
      },
    })
  }

  function updatePost(id, patch) {
    persist({
      ...state,
      feedPosts: state.feedPosts.map((post) => (post.id === id ? { ...post, ...patch } : post)),
    })
  }

  function updateWeeklyStory(id, patch) {
    persist({
      ...state,
      weeklyStories: state.weeklyStories.map((story) =>
        story.id === id ? { ...story, ...patch } : story
      ),
    })
  }

  function updateTiktok(id, patch) {
    persist({
      ...state,
      tiktokScripts: state.tiktokScripts.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    })
  }

  function resetAll() {
    const fresh = getDefaultStudioState()
    persist(fresh)
    setActiveHighlight(fresh.highlightCovers[0]?.id)
    setActiveSlideId(fresh.highlightStories[fresh.highlightCovers[0]?.id]?.[0]?.id || null)
    setActivePostId(fresh.feedPosts[0]?.id)
    setActiveStoryId(fresh.weeklyStories[0]?.id)
    setStatus("Contenido restablecido al original")
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `the-good-co-contenido-${monthMeta.id}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setStatus("JSON exportado (respaldo del studio, no de Canva)")
  }

  function importJsonFile(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"))
        const next = normalizeStudioState(parsed)
        persist(next)
        setActiveHighlight(next.highlightCovers[0]?.id)
        setActivePostId(next.feedPosts[0]?.id)
        setActiveStoryId(next.weeklyStories[0]?.id)
        setStatus("JSON importado al studio")
      } catch {
        setStatus("No se pudo leer ese JSON")
      }
    }
    reader.readAsText(file)
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      setStatus("Copiado al portapapeles")
    } catch {
      setStatus("No se pudo copiar")
    }
  }

  function closeExportResult() {
    setExportResult((current) => {
      if (current?.url) URL.revokeObjectURL(current.url)
      return null
    })
  }

  async function downloadPng({ item, aspect, content, filename }) {
    setExporting(true)
    setStatus("Generando PNG…")
    try {
      const { blob, width, height, imageSkipped } = await renderStudioPng({
        item,
        aspect,
        content,
      })
      const url = URL.createObjectURL(blob)
      setExportResult((current) => {
        if (current?.url) URL.revokeObjectURL(current.url)
        return { url, filename, width, height, imageSkipped }
      })
      setStatus(`PNG generado: ${filename}`)
    } catch (error) {
      console.error(error)
      setStatus("No se pudo generar el PNG. Prueba con otra imagen de fondo o recarga la página.")
    } finally {
      setExporting(false)
    }
  }

  const calendarRows = useMemo(() => {
    if (!state) return []
    const rows = []
    for (const post of state.feedPosts) {
      rows.push({
        id: post.id,
        date: post.date,
        kind: post.format === "carousel" ? "Carrusel" : "Post",
        pillar: post.pillar,
        title: post.title,
      })
    }
    for (const story of state.weeklyStories) {
      rows.push({
        id: story.id,
        date: story.date,
        kind: "Story",
        pillar: "stories",
        title: story.title,
      })
    }
    for (const tiktok of state.tiktokScripts) {
      rows.push({
        id: tiktok.id,
        date: tiktok.date,
        kind: "TikTok",
        pillar: "tiktok",
        title: tiktok.hook,
      })
    }
    return rows.sort((a, b) => a.date.localeCompare(b.date))
  }, [state])

  if (!state) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <p className="font-display text-xl font-bold">Cargando studio…</p>
      </div>
    )
  }

  const activeCover =
    state.highlightCovers.find((item) => item.id === activeHighlight) || state.highlightCovers[0]
  const activeSlides = state.highlightStories[activeCover?.id] || []
  // activeSlideId null = Portada; no caer al primer slide.
  const activeSlide =
    activeSlideId == null
      ? null
      : activeSlides.find((slide) => slide.id === activeSlideId) || null
  const editingHighlightItem = activeSlide || activeCover
  const editingHighlightKind = activeSlide ? "slide" : "cover"
  const activePost = state.feedPosts.find((post) => post.id === activePostId) || state.feedPosts[0]
  const activeStory =
    state.weeklyStories.find((story) => story.id === activeStoryId) || state.weeklyStories[0]

  function patchHighlightItem(patch) {
    if (editingHighlightKind === "slide" && activeSlide) {
      updateHighlightSlide(activeCover.id, activeSlide.id, patch)
    } else if (activeCover) {
      updateHighlightCover(activeCover.id, patch)
    }
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-sky">
          {monthMeta.label}
        </p>
        <h1 className="font-display mt-2 text-2xl font-bold leading-tight">Studio editable</h1>
        <p className="mt-2 text-sm leading-relaxed text-deep/65">
          Edita cajas de texto y fondos (color o imagen). El JSON es respaldo del studio; para Canva
          usa PNG + copy.
        </p>

        <nav className="mt-6 flex flex-wrap gap-2 lg:flex-col">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id)
                setStatus("")
              }}
              className={`rounded-full px-3 py-2 text-left font-ui text-sm font-bold transition ${
                section === item.id ? "bg-deep text-cream" : "bg-white text-deep hover:bg-sky/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="rounded-full bg-sky px-3 py-2 font-ui text-sm font-bold text-cream"
          >
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="rounded-full border border-deep/20 bg-white px-3 py-2 font-ui text-sm font-bold text-deep"
          >
            Importar JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              importJsonFile(event.target.files?.[0])
              event.target.value = ""
            }}
          />
          <button
            type="button"
            onClick={resetAll}
            className="rounded-full border border-deep/20 bg-white px-3 py-2 font-ui text-sm font-bold text-deep"
          >
            Restablecer sugeridos
          </button>
          {status ? <p className="text-xs text-deep/55">{status}</p> : null}
        </div>
      </aside>

      <main className="min-w-0 space-y-8">
        {section === "calendario" ? (
          <section className="space-y-4">
            <header>
              <h2 className="font-display text-3xl font-bold">Calendario del mes</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Vista rápida. En cada sección editas textos en cajas y puedes cambiar el fondo a
                imagen.
              </p>
            </header>
            <div className="overflow-x-auto rounded-[1.5rem] border border-base-300/70 bg-white">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-base-300/70 bg-cream/80">
                    <th className="p-3 font-display font-bold">Fecha</th>
                    <th className="p-3 font-display font-bold">Formato</th>
                    <th className="p-3 font-display font-bold">Pilar</th>
                    <th className="p-3 font-display font-bold">Título / hook</th>
                  </tr>
                </thead>
                <tbody>
                  {calendarRows.map((row) => (
                    <tr key={`${row.kind}-${row.id}`} className="border-b border-base-300/50 last:border-0">
                      <td className="p-3 whitespace-nowrap">{formatDate(row.date)}</td>
                      <td className="p-3">{row.kind}</td>
                      <td className="p-3 text-xs uppercase tracking-wide text-deep/55">{row.pillar}</td>
                      <td className="p-3 font-display font-bold">{row.title}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {section === "highlights" && activeCover ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Historias destacadas</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Elige portada o slide, edita las cajas a la derecha y cambia el fondo a color o
                imagen. Luego descarga PNG para Canva.
              </p>
            </header>

            <div className="flex flex-wrap gap-2">
              {state.highlightCovers.map((cover) => (
                <button
                  key={cover.id}
                  type="button"
                  onClick={() => {
                    setActiveHighlight(cover.id)
                    setActiveSlideId(null)
                  }}
                  className={`rounded-full px-3 py-2 font-ui text-sm font-bold ${
                    activeHighlight === cover.id ? "bg-deep text-cream" : "bg-white text-deep"
                  }`}
                >
                  {cover.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveSlideId(null)}
                className={`rounded-full px-3 py-1.5 font-ui text-xs font-bold ${
                  !activeSlideId ? "bg-sky text-cream" : "bg-cream text-deep"
                }`}
              >
                Portada
              </button>
              {activeSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlideId(slide.id)}
                  className={`rounded-full px-3 py-1.5 font-ui text-xs font-bold ${
                    activeSlideId === slide.id ? "bg-sky text-cream" : "bg-cream text-deep"
                  }`}
                >
                  Slide {index + 1}
                </button>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
              <div>
                <div>
                  <FrameSurface item={editingHighlightItem} aspect="story">
                    <div>
                      <p className="font-ui text-[10px] font-bold uppercase tracking-[0.16em] opacity-80">
                        {editingHighlightItem.eyebrow || editingHighlightItem.subtitle}
                      </p>
                      <p className="mt-2 whitespace-pre-line font-display text-2xl font-bold leading-tight">
                        {editingHighlightItem.title}
                      </p>
                    </div>
                    <div>
                      {editingHighlightItem.body ? (
                        <p className="text-sm leading-relaxed opacity-90">{editingHighlightItem.body}</p>
                      ) : null}
                      {editingHighlightItem.cta ? (
                        <p className="mt-3 font-ui text-xs font-bold">{editingHighlightItem.cta}</p>
                      ) : (
                        <p className="font-ui text-xs opacity-70">{brandTokens.handle}</p>
                      )}
                    </div>
                  </FrameSurface>
                </div>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() =>
                    downloadPng({
                      item: editingHighlightItem,
                      aspect: "story",
                      filename: `${editingHighlightItem.id || "highlight"}.png`,
                      content: {
                        eyebrow: editingHighlightItem.eyebrow || editingHighlightItem.subtitle,
                        title: editingHighlightItem.title,
                        body: editingHighlightItem.body,
                        footer: editingHighlightItem.cta || brandTokens.handle,
                        footerMuted: !editingHighlightItem.cta,
                      },
                    })
                  }
                  className="mt-3 w-full rounded-full bg-yellow px-3 py-2 font-ui text-sm font-bold text-deep disabled:opacity-60"
                >
                  {exporting ? "Exportando…" : "Descargar PNG (Canva / IG)"}
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
                  <p className="font-display text-sm font-bold">Cajas de texto</p>
                  {editingHighlightKind === "cover" ? (
                    <>
                      <Field label="Etiqueta / subtítulo">
                        <TextBox
                          value={activeCover.subtitle}
                          onChange={(subtitle) => patchHighlightItem({ subtitle })}
                        />
                      </Field>
                      <Field label="Título">
                        <TextBox
                          value={activeCover.title}
                          onChange={(title) => patchHighlightItem({ title })}
                          multiline
                          rows={3}
                        />
                      </Field>
                      <Field label="Nombre del highlight">
                        <TextBox
                          value={activeCover.label}
                          onChange={(label) => patchHighlightItem({ label })}
                        />
                      </Field>
                    </>
                  ) : activeSlide ? (
                    <>
                      <Field label="Eyebrow">
                        <TextBox
                          value={activeSlide.eyebrow}
                          onChange={(eyebrow) => patchHighlightItem({ eyebrow })}
                        />
                      </Field>
                      <Field label="Título">
                        <TextBox
                          value={activeSlide.title}
                          onChange={(title) => patchHighlightItem({ title })}
                          multiline
                          rows={2}
                        />
                      </Field>
                      <Field label="Cuerpo">
                        <TextBox
                          value={activeSlide.body}
                          onChange={(body) => patchHighlightItem({ body })}
                          multiline
                          rows={5}
                        />
                      </Field>
                      <Field label="CTA (opcional)">
                        <TextBox
                          value={activeSlide.cta || ""}
                          onChange={(cta) => patchHighlightItem({ cta })}
                        />
                      </Field>
                    </>
                  ) : null}
                </div>
                <BrandControls item={editingHighlightItem} onChange={patchHighlightItem} />
                <BackgroundControls item={editingHighlightItem} onChange={patchHighlightItem} />
              </div>
            </div>
          </section>
        ) : null}

        {section === "posts" && activePost ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Posts de Instagram</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Edita las cajas, cambia fondo a imagen si quieres, descarga PNG 1:1 y copia el
                caption.
              </p>
            </header>
            <div className="flex flex-wrap gap-2">
              {state.feedPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setActivePostId(post.id)}
                  className={`rounded-full px-3 py-2 font-ui text-xs font-bold ${
                    activePostId === post.id ? "bg-deep text-cream" : "bg-white text-deep"
                  }`}
                >
                  {formatDate(post.date)}
                </button>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
              <div>
                <div>
                  <FrameSurface item={activePost} aspect="post">
                    <div>
                      <p className="font-ui text-xs font-bold uppercase tracking-[0.16em] opacity-75">
                        {activePost.eyebrow}
                      </p>
                      <p className="mt-3 font-display text-4xl font-bold leading-none">{activePost.title}</p>
                    </div>
                    <p className="text-base leading-relaxed opacity-90">{activePost.body}</p>
                    <p className="font-ui text-xs opacity-70">{brandTokens.handle}</p>
                  </FrameSurface>
                </div>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() =>
                    downloadPng({
                      item: activePost,
                      aspect: "post",
                      filename: `${activePost.id}.png`,
                      content: {
                        eyebrow: activePost.eyebrow,
                        title: activePost.title,
                        body: activePost.body,
                        footer: brandTokens.handle,
                        footerMuted: true,
                      },
                    })
                  }
                  className="mt-3 w-full rounded-full bg-yellow px-3 py-2 font-ui text-sm font-bold text-deep disabled:opacity-60"
                >
                  {exporting ? "Exportando…" : "Descargar PNG (Canva / IG)"}
                </button>
              </div>
              <div className="space-y-4">
                <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold">Cajas de texto</p>
                    <button
                      type="button"
                      onClick={() => copyText(`${activePost.caption}\n\n${activePost.hashtags}`)}
                      className="rounded-full bg-sky px-3 py-1.5 font-ui text-xs font-bold text-cream"
                    >
                      Copiar caption
                    </button>
                  </div>
                  <Field label="Eyebrow">
                    <TextBox
                      value={activePost.eyebrow}
                      onChange={(eyebrow) => updatePost(activePost.id, { eyebrow })}
                    />
                  </Field>
                  <Field label="Título">
                    <TextBox
                      value={activePost.title}
                      onChange={(title) => updatePost(activePost.id, { title })}
                    />
                  </Field>
                  <Field label="Cuerpo en imagen">
                    <TextBox
                      value={activePost.body}
                      onChange={(body) => updatePost(activePost.id, { body })}
                      multiline
                      rows={3}
                    />
                  </Field>
                  <Field label="Caption">
                    <TextBox
                      value={activePost.caption}
                      onChange={(caption) => updatePost(activePost.id, { caption })}
                      multiline
                      rows={8}
                    />
                  </Field>
                  <Field label="Hashtags">
                    <TextBox
                      value={activePost.hashtags}
                      onChange={(hashtags) => updatePost(activePost.id, { hashtags })}
                      multiline
                      rows={2}
                    />
                  </Field>
                  <Field label="Nota visual">
                    <TextBox
                      value={activePost.visualNote}
                      onChange={(visualNote) => updatePost(activePost.id, { visualNote })}
                      multiline
                      rows={2}
                    />
                  </Field>
                </div>
                <BrandControls
                  item={activePost}
                  onChange={(patch) => updatePost(activePost.id, patch)}
                />
                <BackgroundControls
                  item={activePost}
                  onChange={(patch) => updatePost(activePost.id, patch)}
                />
              </div>
            </div>
          </section>
        ) : null}

        {section === "stories" && activeStory ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Stories de la semana</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Misma lógica: cajas editables + fondo color/imagen + PNG.
              </p>
            </header>
            <div className="flex flex-wrap gap-2">
              {state.weeklyStories.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveStoryId(story.id)}
                  className={`rounded-full px-3 py-2 font-ui text-xs font-bold ${
                    activeStoryId === story.id ? "bg-deep text-cream" : "bg-white text-deep"
                  }`}
                >
                  {formatDate(story.date)}
                </button>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
              <div>
                <div>
                  <FrameSurface item={activeStory} aspect="story">
                    <div>
                      <p className="font-ui text-[10px] font-bold uppercase tracking-[0.16em] opacity-75">
                        {activeStory.eyebrow}
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold leading-tight">
                        {activeStory.title}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm leading-relaxed opacity-90">{activeStory.body}</p>
                      {activeStory.cta ? (
                        <p className="mt-3 font-ui text-xs font-bold">{activeStory.cta}</p>
                      ) : null}
                    </div>
                  </FrameSurface>
                </div>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() =>
                    downloadPng({
                      item: activeStory,
                      aspect: "story",
                      filename: `${activeStory.id}.png`,
                      content: {
                        eyebrow: activeStory.eyebrow,
                        title: activeStory.title,
                        body: activeStory.body,
                        footer: activeStory.cta || "",
                      },
                    })
                  }
                  className="mt-3 w-full rounded-full bg-yellow px-3 py-2 font-ui text-sm font-bold text-deep disabled:opacity-60"
                >
                  {exporting ? "Exportando…" : "Descargar PNG (Canva / IG)"}
                </button>
              </div>
              <div className="space-y-4">
                <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
                  <p className="font-display text-sm font-bold">Cajas de texto</p>
                  <Field label="Eyebrow">
                    <TextBox
                      value={activeStory.eyebrow}
                      onChange={(eyebrow) => updateWeeklyStory(activeStory.id, { eyebrow })}
                    />
                  </Field>
                  <Field label="Título">
                    <TextBox
                      value={activeStory.title}
                      onChange={(title) => updateWeeklyStory(activeStory.id, { title })}
                      multiline
                      rows={2}
                    />
                  </Field>
                  <Field label="Cuerpo">
                    <TextBox
                      value={activeStory.body}
                      onChange={(body) => updateWeeklyStory(activeStory.id, { body })}
                      multiline
                      rows={4}
                    />
                  </Field>
                  <Field label="CTA">
                    <TextBox
                      value={activeStory.cta || ""}
                      onChange={(cta) => updateWeeklyStory(activeStory.id, { cta })}
                    />
                  </Field>
                </div>
                <BrandControls
                  item={activeStory}
                  onChange={(patch) => updateWeeklyStory(activeStory.id, patch)}
                />
                <BackgroundControls
                  item={activeStory}
                  onChange={(patch) => updateWeeklyStory(activeStory.id, patch)}
                />
              </div>
            </div>
          </section>
        ) : null}

        {section === "tiktok" ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">TikTok / Reels</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Guiones editables. En Canva o CapCut usas el texto; no hay frame fijo obligatorio.
              </p>
            </header>
            <div className="grid gap-4 lg:grid-cols-2">
              {state.tiktokScripts.map((item) => (
                <article
                  key={item.id}
                  className="space-y-3 rounded-[1.5rem] border border-base-300/70 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-ui text-xs font-bold uppercase tracking-wider text-deep/50">
                      {formatDate(item.date)} · {item.duration}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyText(item.caption)}
                      className="rounded-full bg-sky px-3 py-1.5 font-ui text-xs font-bold text-cream"
                    >
                      Copiar caption
                    </button>
                  </div>
                  <Field label="Hook">
                    <TextBox
                      value={item.hook}
                      onChange={(hook) => updateTiktok(item.id, { hook })}
                      multiline
                      rows={2}
                      className="font-display text-base font-bold"
                    />
                  </Field>
                  <Field label="Texto en pantalla">
                    <TextBox
                      value={item.onScreenText}
                      onChange={(onScreenText) => updateTiktok(item.id, { onScreenText })}
                      multiline
                      rows={2}
                    />
                  </Field>
                  <Field label="Beats (uno por línea)">
                    <TextBox
                      value={(item.beats || []).join("\n")}
                      onChange={(value) =>
                        updateTiktok(item.id, {
                          beats: value
                            .split("\n")
                            .map((line) => line.trim())
                            .filter(Boolean),
                        })
                      }
                      multiline
                      rows={5}
                    />
                  </Field>
                  <Field label="Caption">
                    <TextBox
                      value={item.caption}
                      onChange={(caption) => updateTiktok(item.id, { caption })}
                      multiline
                      rows={4}
                    />
                  </Field>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {section === "canva" ? (
          <section className="space-y-5">
            <header>
              <h2 className="font-display text-3xl font-bold">JSON y Canva</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Canva no abre este JSON. El archivo es un respaldo del studio para seguir editando
                aquí.
              </p>
            </header>

            <div className="grid gap-4 md:grid-cols-2">
              <article className="rounded-[1.5rem] border border-base-300/70 bg-white p-5">
                <p className="font-display text-lg font-bold">Qué hacer con el JSON</p>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-deep/80">
                  <li>Guárdalo como respaldo de tus textos y ajustes.</li>
                  <li>
                    Para volver a cargar: botón <strong>Importar JSON</strong> en este studio.
                  </li>
                  <li>No lo subas a Canva: no es una plantilla de Canva.</li>
                </ol>
              </article>
              <article className="rounded-[1.5rem] border border-base-300/70 bg-white p-5">
                <p className="font-display text-lg font-bold">Cómo editarlo en Canva</p>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-deep/80">
                  <li>
                    En el studio: edita cajas + fondo → <strong>Descargar PNG</strong>.
                  </li>
                  <li>
                    Canva → Crear diseño → tamaño personalizado: stories <strong>1080×1920</strong>,
                    posts <strong>1080×1080</strong>.
                  </li>
                  <li>Sube el PNG (como fondo o elemento) y ajusta tipografía/fotos.</li>
                  <li>
                    Pega el caption con <strong>Copiar caption</strong> al publicar en IG/TikTok.
                  </li>
                  <li>
                    Tip: crea un Brand Kit en Canva con {brandTokens.cream}, {brandTokens.sky},{" "}
                    {brandTokens.deep}, {brandTokens.yellow}, {brandTokens.orange},{" "}
                    {brandTokens.coral}.
                  </li>
                </ol>
              </article>
            </div>

            <article className="rounded-[1.5rem] bg-deep p-5 text-cream">
              <p className="font-display text-lg font-bold">Flujo recomendado</p>
              <p className="mt-2 text-sm leading-relaxed text-cream/85">
                Studio (copy + composición) → PNG → Canva (retoque final / brand kit / animación) →
                publicar. El JSON solo cierra el círculo si cambias de computadora y quieres
                recuperar ediciones.
              </p>
            </article>
          </section>
        ) : null}

        {section === "brand" ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Lineamientos usados</h2>
            </header>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {Object.entries(brandTokens)
                .filter(([, value]) => typeof value === "string" && value.startsWith("#"))
                .map(([name, hex]) => (
                  <div key={name} className="rounded-[1.25rem] border border-base-300/70 bg-white p-3">
                    <div className="h-16 rounded-xl" style={{ backgroundColor: hex }} />
                    <p className="mt-2 font-display text-sm font-bold capitalize">{name}</p>
                    <p className="font-ui text-xs text-deep/55">{hex}</p>
                  </div>
                ))}
            </div>
            <div className="rounded-[1.5rem] border border-base-300/70 bg-white p-5 text-sm text-deep/75">
              <p>
                <span className="font-brand text-base text-deep">Basique</span> — logo ·{" "}
                <span className="font-display font-bold">Pally</span> — títulos ·{" "}
                <span className="font-ui font-bold">Bahnschrift</span> — UI
              </p>
              <p className="mt-3 font-display text-xl font-bold text-deep">{brandTokens.claim}</p>
              <p className="font-display text-lg font-bold text-sky">{brandTokens.tagline}</p>
            </div>
          </section>
        ) : null}
      </main>

      {exportResult ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Imagen lista para descargar"
          onClick={closeExportResult}
        >
          <div
            className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-[1.5rem] bg-cream p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-bold">Tu imagen está lista</p>
                <p className="font-ui text-xs text-deep/60">
                  {exportResult.filename} · {exportResult.width}×{exportResult.height}
                </p>
              </div>
              <button
                type="button"
                onClick={closeExportResult}
                className="rounded-full bg-white px-3 py-1.5 font-ui text-xs font-bold text-deep"
              >
                Cerrar
              </button>
            </div>

            <img
              src={exportResult.url}
              alt="Vista previa de la imagen exportada"
              className="mx-auto max-h-[55vh] w-auto rounded-xl border border-deep/10"
            />

            <div className="flex flex-wrap gap-2">
              <a
                href={exportResult.url}
                download={exportResult.filename}
                className="flex-1 rounded-full bg-yellow px-4 py-2 text-center font-ui text-sm font-bold text-deep"
              >
                Descargar PNG
              </a>
              <a
                href={exportResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-full bg-sky px-4 py-2 text-center font-ui text-sm font-bold text-cream"
              >
                Abrir en pestaña nueva
              </a>
            </div>

            <p className="text-xs leading-relaxed text-deep/65">
              Si el botón no descarga (Safari, iPhone o iPad): haz clic derecho sobre la imagen y
              elige «Guardar imagen», o mantén presionada la imagen y toca «Guardar en Fotos».
            </p>
            {exportResult.imageSkipped ? (
              <p className="text-xs font-bold text-coral">
                La imagen de fondo no se pudo cargar, así que se exportó con el color de fondo.
                Usa una imagen del banco o súbela desde tu dispositivo.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
