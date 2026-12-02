"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { renderStudioPng } from "@/components/studio/renderStudioPng"
import {
  COLOR_OPTIONS,
  FONT_OPTIONS,
  FONT_STACKS,
  TONE_HEX,
  buildDefaultLayers,
  createImageLayer,
  createTextLayer,
  isLightText,
  layerSummary,
  newLayerId,
  resolveLayerColor,
} from "@/components/studio/studioLayers"
import {
  brandTokens,
  getDefaultStudioState,
  imagePresets,
  logoPresets,
  monthMeta,
  normalizeStudioState,
} from "@/data/social-content-month"

const STORAGE_KEY = "tgc-social-studio-2026-12-v3"

const SECTIONS = [
  { id: "calendario", label: "Calendario" },
  { id: "highlights", label: "Historias destacadas" },
  { id: "posts", label: "Posts" },
  { id: "stories", label: "Stories de la semana" },
  { id: "tiktok", label: "TikTok / Reels" },
  { id: "canva", label: "JSON y Canva" },
  { id: "brand", label: "Brandbook" },
]

function formatDate(iso) {
  if (!iso) return ""
  const date = new Date(`${iso}T12:00:00`)
  return date.toLocaleDateString("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function round(value, digits = 2) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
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

function SelectBox({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm text-deep"
    >
      {children}
    </select>
  )
}

function RangeField({ label, value, min, max, step = 1, onChange, suffix = "" }) {
  return (
    <label className="block space-y-1">
      <span className="flex items-center justify-between font-ui text-xs font-bold uppercase tracking-wider text-deep/55">
        <span>{label}</span>
        <span className="normal-case tracking-normal text-deep/70">
          {round(Number(value), 2)}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-sky"
      />
    </label>
  )
}

function backgroundStyleFor(item) {
  if (item.backgroundMode === "image" && item.backgroundImage) {
    return {
      backgroundImage: `url(${item.backgroundImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundColor: TONE_HEX[item.tone] || TONE_HEX.cream,
    }
  }
  return { backgroundColor: TONE_HEX[item.tone] || TONE_HEX.cream }
}

function LayerFrame({ item, aspect, selectedId, onSelect, onLayerChange }) {
  const frameRef = useRef(null)
  const dragRef = useRef(null)
  const isStory = aspect === "story"
  const light = isLightText(item)

  function begin(event, layer, mode) {
    event.stopPropagation()
    event.preventDefault()
    onSelect(layer.id)
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect) return
    dragRef.current = {
      id: layer.id,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      x: Number(layer.x),
      y: Number(layer.y),
      w: Number(layer.w),
      width: rect.width,
      height: rect.height,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function move(event) {
    const drag = dragRef.current
    if (!drag) return
    const dx = ((event.clientX - drag.startX) / drag.width) * 100
    const dy = ((event.clientY - drag.startY) / drag.height) * 100
    if (drag.mode === "resize") {
      onLayerChange(drag.id, { w: round(clamp(drag.w + dx, 5, 100), 1) })
    } else {
      onLayerChange(drag.id, {
        x: round(clamp(drag.x + dx, -20, 100), 1),
        y: round(clamp(drag.y + dy, -10, 110), 1),
      })
    }
  }

  function end(event) {
    dragRef.current = null
    event.currentTarget.releasePointerCapture?.(event.pointerId)
  }

  return (
    <div
      ref={frameRef}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onSelect(null)
      }}
      className={`relative mx-auto w-full select-none overflow-hidden rounded-[1.5rem] border border-deep/10 ${
        isStory ? "aspect-[9/16] max-w-[300px]" : "aspect-square max-w-[400px]"
      }`}
      style={{ ...backgroundStyleFor(item), containerType: "inline-size" }}
    >
      {item.backgroundMode === "image" && item.backgroundImage && item.overlay !== false ? (
        <div
          className={`pointer-events-none absolute inset-0 ${light ? "bg-deep/55" : "bg-cream/55"}`}
          aria-hidden
        />
      ) : null}

      {(item.layers || []).map((layer) => {
        const selected = layer.id === selectedId
        const wrapperStyle = {
          left: `${layer.x}%`,
          top: `${layer.y}%`,
          width: `${layer.w}%`,
          transform: layer.anchor === "bottom" ? "translateY(-100%)" : undefined,
          opacity: layer.opacity ?? 1,
          outline: selected ? "2px dashed #FFFFFF" : undefined,
          boxShadow: selected ? "0 0 0 1px #1B4268" : undefined,
        }

        return (
          <div
            key={layer.id}
            role="button"
            tabIndex={-1}
            aria-label={`Mover ${layerSummary(layer)}`}
            onPointerDown={(event) => begin(event, layer, "move")}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            className="absolute cursor-move touch-none hover:outline hover:outline-1 hover:outline-dashed hover:outline-white/80"
            style={wrapperStyle}
          >
            {layer.type === "image" ? (
              <img
                src={layer.src}
                alt={layer.label || "Imagen"}
                draggable={false}
                className="pointer-events-none block h-auto w-full"
              />
            ) : (
              <div
                className="pointer-events-none"
                style={{
                  fontFamily: FONT_STACKS[layer.font] || FONT_STACKS.display,
                  fontWeight: layer.weight,
                  fontSize: `${Number(layer.size) / 10.8}cqw`,
                  lineHeight: layer.lineHeight,
                  letterSpacing: `${layer.tracking || 0}em`,
                  textAlign: layer.align,
                  textTransform: layer.upper ? "uppercase" : "none",
                  color: resolveLayerColor(layer, item),
                  whiteSpace: "pre-wrap",
                }}
              >
                {layer.text || "\u00a0"}
              </div>
            )}
            {selected ? (
              <span
                role="separator"
                aria-label="Cambiar ancho"
                onPointerDown={(event) => begin(event, layer, "resize")}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={end}
                className="absolute -right-2 top-1/2 size-4 -translate-y-1/2 cursor-ew-resize touch-none rounded-full border-2 border-deep bg-yellow"
              />
            ) : null}
          </div>
        )
      })}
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
        <SelectBox value={item.tone} onChange={(tone) => onChange({ tone })}>
          {Object.keys(TONE_HEX).map((tone) => (
            <option key={tone} value={tone}>
              {tone}
            </option>
          ))}
        </SelectBox>
      </Field>

      {item.backgroundMode === "image" ? (
        <>
          <Field label="Preset del banco de fotos">
            <SelectBox
              value={imagePresets.some((preset) => preset.src === item.backgroundImage) ? item.backgroundImage : ""}
              onChange={(backgroundImage) =>
                onChange({ backgroundMode: "image", backgroundImage })
              }
            >
              <option value="">Elegir…</option>
              {imagePresets.map((preset) => (
                <option key={preset.src} value={preset.src}>
                  {preset.label}
                </option>
              ))}
            </SelectBox>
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
        </>
      ) : null}
    </div>
  )
}

/**
 * Vista previa con capas arrastrables + panel de capas (agregar, quitar, editar)
 * + fondo + botón de PNG. `children` se renderiza entre el panel de capas y el fondo.
 */
function PieceEditor({ item, kind, aspect, onItemChange, onExport, exporting, children }) {
  const [selectedId, setSelectedId] = useState(null)
  const layers = useMemo(() => item.layers || [], [item.layers])
  const selected = layers.find((layer) => layer.id === selectedId) || null

  useEffect(() => {
    setSelectedId(null)
  }, [item.id])

  function commit(nextLayers, extra = {}) {
    onItemChange({ layers: nextLayers, ...extra })
  }

  function updateLayer(id, patch) {
    const target = layers.find((layer) => layer.id === id)
    if (!target) return
    const extra = {}
    if (patch.text !== undefined && target.bind) extra[target.bind] = patch.text
    commit(
      layers.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer)),
      extra
    )
  }

  function addText() {
    const layer = createTextLayer({
      label: "Texto",
      text: "Nuevo texto",
      x: 10,
      y: aspect === "story" ? 40 : 45,
      w: 80,
    })
    commit([...layers, layer])
    setSelectedId(layer.id)
  }

  function addImage() {
    const layer = createImageLayer({ x: 30, y: aspect === "story" ? 40 : 45, w: 40 })
    commit([...layers, layer])
    setSelectedId(layer.id)
  }

  function removeLayer(id) {
    commit(layers.filter((layer) => layer.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  function duplicateLayer(id) {
    const source = layers.find((layer) => layer.id === id)
    if (!source) return
    const copy = {
      ...source,
      id: newLayerId(source.type === "image" ? "img" : "txt"),
      bind: null,
      x: round(clamp(Number(source.x) + 3, -20, 100), 1),
      y: round(clamp(Number(source.y) + 3, -10, 110), 1),
    }
    commit([...layers, copy])
    setSelectedId(copy.id)
  }

  function resetLayers() {
    commit(buildDefaultLayers({ ...item, layers: undefined }, kind))
    setSelectedId(null)
  }

  function moveInOrder(id, direction) {
    const index = layers.findIndex((layer) => layer.id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= layers.length) return
    const next = [...layers]
    ;[next[index], next[target]] = [next[target], next[index]]
    commit(next)
  }

  function readLayerImage(file) {
    if (!file || !selected) return
    const reader = new FileReader()
    reader.onload = () => updateLayer(selected.id, { src: String(reader.result || "") })
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    function onKey(event) {
      if (!selected) return
      const target = event.target
      const tag = target?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault()
        removeLayer(selected.id)
        return
      }
      const step = event.shiftKey ? 2 : 0.5
      const moves = {
        ArrowLeft: { x: -step },
        ArrowRight: { x: step },
        ArrowUp: { y: -step },
        ArrowDown: { y: step },
      }
      const delta = moves[event.key]
      if (!delta) return
      event.preventDefault()
      updateLayer(selected.id, {
        x: round(Number(selected.x) + (delta.x || 0), 1),
        y: round(Number(selected.y) + (delta.y || 0), 1),
      })
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div>
        <LayerFrame
          item={item}
          aspect={aspect}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onLayerChange={updateLayer}
        />
        <p className="mt-2 text-center text-xs text-deep/55">
          Arrastra cualquier elemento para moverlo · punto amarillo = ancho · flechas para ajustar ·
          Supr para borrar
        </p>
        <button
          type="button"
          disabled={exporting}
          onClick={onExport}
          className="mt-3 w-full rounded-full bg-yellow px-3 py-2 font-ui text-sm font-bold text-deep disabled:opacity-60"
        >
          {exporting ? "Exportando…" : "Descargar PNG (Canva / IG)"}
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-sm font-bold">Capas (texto, @ y logos)</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={addText}
                className="rounded-full bg-sky px-3 py-1.5 font-ui text-xs font-bold text-cream"
              >
                + Texto
              </button>
              <button
                type="button"
                onClick={addImage}
                className="rounded-full bg-deep px-3 py-1.5 font-ui text-xs font-bold text-cream"
              >
                + Logo / imagen
              </button>
            </div>
          </div>

          {layers.length ? (
            <ul className="space-y-1">
              {layers.map((layer, index) => (
                <li
                  key={layer.id}
                  className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${
                    layer.id === selectedId
                      ? "border-sky bg-sky/10"
                      : "border-base-300/70 bg-cream/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(layer.id)}
                    className="min-w-0 flex-1 truncate text-left text-sm text-deep"
                  >
                    <span className="mr-2 font-ui text-[10px] font-bold uppercase tracking-wider text-deep/45">
                      {layer.type === "image" ? "Img" : "Txt"}
                    </span>
                    {layerSummary(layer)}
                  </button>
                  <button
                    type="button"
                    aria-label="Subir capa"
                    disabled={index === layers.length - 1}
                    onClick={() => moveInOrder(layer.id, 1)}
                    className="rounded-full px-2 py-1 font-ui text-xs font-bold text-deep/70 hover:bg-white disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Bajar capa"
                    disabled={index === 0}
                    onClick={() => moveInOrder(layer.id, -1)}
                    className="rounded-full px-2 py-1 font-ui text-xs font-bold text-deep/70 hover:bg-white disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLayer(layer.id)}
                    className="rounded-full bg-coral/10 px-2 py-1 font-ui text-xs font-bold text-coral hover:bg-coral/20"
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-deep/60">
              No hay capas. Usa «+ Texto» o «+ Logo / imagen» para empezar.
            </p>
          )}

          <button
            type="button"
            onClick={resetLayers}
            className="font-ui text-xs font-bold text-deep/55 underline underline-offset-2"
          >
            Restablecer capas originales de esta pieza
          </button>
        </div>

        {selected ? (
          <div className="space-y-3 rounded-[1.25rem] border border-sky/40 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-sm font-bold">
                {selected.type === "image" ? "Logo / imagen" : "Texto"} seleccionado
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => duplicateLayer(selected.id)}
                  className="rounded-full bg-cream px-3 py-1.5 font-ui text-xs font-bold text-deep"
                >
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={() => removeLayer(selected.id)}
                  className="rounded-full bg-coral px-3 py-1.5 font-ui text-xs font-bold text-cream"
                >
                  Eliminar
                </button>
              </div>
            </div>

            {selected.type === "text" ? (
              <>
                <Field label="Texto">
                  <TextBox
                    value={selected.text}
                    onChange={(text) => updateLayer(selected.id, { text })}
                    multiline
                    rows={4}
                  />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Fuente">
                    <SelectBox
                      value={selected.font}
                      onChange={(font) => updateLayer(selected.id, { font })}
                    >
                      {FONT_OPTIONS.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </SelectBox>
                  </Field>
                  <Field label="Grosor">
                    <SelectBox
                      value={String(selected.weight)}
                      onChange={(weight) => updateLayer(selected.id, { weight: Number(weight) })}
                    >
                      <option value="400">Normal</option>
                      <option value="500">Medio</option>
                      <option value="700">Negrita</option>
                    </SelectBox>
                  </Field>
                  <Field label="Color">
                    <SelectBox
                      value={selected.color || "auto"}
                      onChange={(color) => updateLayer(selected.id, { color })}
                    >
                      {COLOR_OPTIONS.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </SelectBox>
                  </Field>
                  <Field label="Alineación">
                    <SelectBox
                      value={selected.align}
                      onChange={(align) => updateLayer(selected.id, { align })}
                    >
                      <option value="left">Izquierda</option>
                      <option value="center">Centro</option>
                      <option value="right">Derecha</option>
                    </SelectBox>
                  </Field>
                </div>
                <RangeField
                  label="Tamaño de letra"
                  value={selected.size}
                  min={16}
                  max={260}
                  onChange={(size) => updateLayer(selected.id, { size })}
                  suffix=" px"
                />
                <RangeField
                  label="Interlineado"
                  value={selected.lineHeight}
                  min={0.9}
                  max={2.2}
                  step={0.05}
                  onChange={(lineHeight) => updateLayer(selected.id, { lineHeight })}
                />
                <RangeField
                  label="Espaciado entre letras"
                  value={selected.tracking || 0}
                  min={-0.05}
                  max={0.4}
                  step={0.01}
                  onChange={(tracking) => updateLayer(selected.id, { tracking })}
                  suffix=" em"
                />
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(selected.upper)}
                    onChange={(event) => updateLayer(selected.id, { upper: event.target.checked })}
                  />
                  MAYÚSCULAS
                </label>
              </>
            ) : (
              <>
                <Field label="Logo del banco de marca">
                  <SelectBox
                    value={logoPresets.some((preset) => preset.src === selected.src) ? selected.src : ""}
                    onChange={(src) => updateLayer(selected.id, { src })}
                  >
                    <option value="">Elegir…</option>
                    {logoPresets.map((preset) => (
                      <option key={preset.src} value={preset.src}>
                        {preset.label}
                      </option>
                    ))}
                  </SelectBox>
                </Field>
                <Field label="URL o ruta de imagen">
                  <TextBox
                    value={selected.src?.startsWith("data:") ? "" : selected.src || ""}
                    onChange={(src) => updateLayer(selected.id, { src })}
                  />
                </Field>
                <Field label="Subir logo o imagen (PNG recomendado)">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => readLayerImage(event.target.files?.[0])}
                    className="block w-full text-xs"
                  />
                </Field>
              </>
            )}

            <RangeField
              label="Ancho"
              value={selected.w}
              min={5}
              max={100}
              step={0.5}
              onChange={(w) => updateLayer(selected.id, { w })}
              suffix=" %"
            />
            <RangeField
              label="Opacidad"
              value={selected.opacity ?? 1}
              min={0.1}
              max={1}
              step={0.05}
              onChange={(opacity) => updateLayer(selected.id, { opacity })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <RangeField
                label="Posición horizontal"
                value={selected.x}
                min={-20}
                max={100}
                step={0.5}
                onChange={(x) => updateLayer(selected.id, { x })}
                suffix=" %"
              />
              <RangeField
                label="Posición vertical"
                value={selected.y}
                min={-10}
                max={110}
                step={0.5}
                onChange={(y) => updateLayer(selected.id, { y })}
                suffix=" %"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  updateLayer(selected.id, { x: round((100 - Number(selected.w)) / 2, 1) })
                }
                className="rounded-full bg-cream px-3 py-1.5 font-ui text-xs font-bold text-deep"
              >
                Centrar horizontal
              </button>
              <label className="inline-flex items-center gap-2 text-sm">
                Anclar a
                <select
                  value={selected.anchor || "top"}
                  onChange={(event) => updateLayer(selected.id, { anchor: event.target.value })}
                  className="rounded-lg border border-deep/15 bg-cream px-2 py-1 text-xs"
                >
                  <option value="top">borde superior</option>
                  <option value="bottom">borde inferior</option>
                </select>
              </label>
            </div>
          </div>
        ) : (
          <p className="rounded-[1.25rem] border border-dashed border-deep/20 bg-white/60 p-4 text-sm text-deep/60">
            Haz clic en un elemento de la vista previa o en la lista para editarlo, moverlo o
            quitarlo (por ejemplo el @ de Instagram o el logo).
          </p>
        )}

        {children}

        <BackgroundControls item={item} onChange={onItemChange} />
      </div>
    </div>
  )
}

function stripDataUrls(state) {
  const strip = (item) => {
    let next = item
    if (item?.backgroundImage?.startsWith?.("data:")) {
      next = { ...next, backgroundImage: "" }
    }
    if (Array.isArray(item?.layers)) {
      next = {
        ...next,
        layers: item.layers.map((layer) =>
          layer.type === "image" && layer.src?.startsWith?.("data:")
            ? { ...layer, src: "/brand/logotipo-horizontal.png" }
            : layer
        ),
      }
    }
    return next
  }
  return {
    ...state,
    highlightCovers: state.highlightCovers.map(strip),
    feedPosts: state.feedPosts.map(strip),
    weeklyStories: state.weeklyStories.map(strip),
    highlightStories: Object.fromEntries(
      Object.entries(state.highlightStories).map(([key, slides]) => [key, slides.map(strip)])
    ),
  }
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
  const saveTimer = useRef(null)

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
      setState(getDefaultStudioState())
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

  useEffect(() => () => clearTimeout(saveTimer.current), [])

  function saveToBrowser(next) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setStatus("Guardado en este navegador")
    } catch {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stripDataUrls(next)))
        setStatus("Guardado (las imágenes subidas no caben; usa PNG o JSON)")
      } catch {
        setStatus("No se pudo guardar en el navegador; exporta el JSON")
      }
    }
  }

  function persist(next) {
    setState(next)
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => saveToBrowser(next), 350)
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

  async function downloadPng({ item, aspect, filename }) {
    setExporting(true)
    setStatus("Generando PNG…")
    try {
      const { blob, width, height, imageSkipped } = await renderStudioPng({ item, aspect })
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
          Mueve, agrega o quita textos y logos libremente; cambia el fondo (color o imagen). El JSON
          es respaldo del studio; para Canva usa PNG + copy.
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
                Vista rápida. En cada sección arrastras los elementos de la plantilla, agregas o
                quitas textos y logos, y cambias el fondo a imagen.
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
                Elige portada o slide. Arrastra los elementos en la vista previa, quita los que no
                quieras (como el @ de Instagram) y descarga el PNG para Canva.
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

            <PieceEditor
              item={editingHighlightItem}
              kind={editingHighlightKind}
              aspect="story"
              onItemChange={patchHighlightItem}
              exporting={exporting}
              onExport={() =>
                downloadPng({
                  item: editingHighlightItem,
                  aspect: "story",
                  filename: `${editingHighlightItem.id || "highlight"}.png`,
                })
              }
            >
              {editingHighlightKind === "cover" ? (
                <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
                  <Field label="Nombre del highlight (para tu referencia)">
                    <TextBox
                      value={activeCover.label}
                      onChange={(label) => patchHighlightItem({ label })}
                    />
                  </Field>
                </div>
              ) : null}
            </PieceEditor>
          </section>
        ) : null}

        {section === "posts" && activePost ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Posts de Instagram</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Mueve y edita los elementos del cuadro 1:1, descarga el PNG y copia el caption.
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

            <PieceEditor
              item={activePost}
              kind="post"
              aspect="post"
              onItemChange={(patch) => updatePost(activePost.id, patch)}
              exporting={exporting}
              onExport={() =>
                downloadPng({
                  item: activePost,
                  aspect: "post",
                  filename: `${activePost.id}.png`,
                })
              }
            >
              <div className="space-y-3 rounded-[1.25rem] border border-base-300/70 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold">Caption y notas</p>
                  <button
                    type="button"
                    onClick={() => copyText(`${activePost.caption}\n\n${activePost.hashtags}`)}
                    className="rounded-full bg-sky px-3 py-1.5 font-ui text-xs font-bold text-cream"
                  >
                    Copiar caption
                  </button>
                </div>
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
            </PieceEditor>
          </section>
        ) : null}

        {section === "stories" && activeStory ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Stories de la semana</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Misma lógica: arrastra, agrega o quita elementos, cambia el fondo y descarga PNG.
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

            <PieceEditor
              item={activeStory}
              kind="weekly"
              aspect="story"
              onItemChange={(patch) => updateWeeklyStory(activeStory.id, patch)}
              exporting={exporting}
              onExport={() =>
                downloadPng({
                  item: activeStory,
                  aspect: "story",
                  filename: `${activeStory.id}.png`,
                })
              }
            />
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
                  <li>Guárdalo como respaldo de tus textos, capas y ajustes.</li>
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
                    En el studio: acomoda textos, logos y fondo → <strong>Descargar PNG</strong>.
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
                Una imagen (fondo o logo) no se pudo cargar y se omitió en la exportación. Usa una
                imagen del banco o súbela desde tu dispositivo.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
