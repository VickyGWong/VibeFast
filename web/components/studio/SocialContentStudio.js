"use client"

import { useEffect, useMemo, useState } from "react"
import {
  brandTokens,
  getDefaultStudioState,
  monthMeta,
} from "@/data/social-content-month"

const STORAGE_KEY = "tgc-social-studio-2026-12"

const TONE_CLASSES = {
  cream: "bg-cream text-deep",
  sky: "bg-sky text-cream",
  deep: "bg-deep text-cream",
  yellow: "bg-yellow text-deep",
  orange: "bg-orange text-cream",
  coral: "bg-coral text-cream",
}

const SECTIONS = [
  { id: "calendario", label: "Calendario" },
  { id: "highlights", label: "Historias destacadas" },
  { id: "posts", label: "Posts" },
  { id: "stories", label: "Stories de la semana" },
  { id: "tiktok", label: "TikTok / Reels" },
  { id: "brand", label: "Brandbook" },
]

function toneClass(tone) {
  return TONE_CLASSES[tone] || TONE_CLASSES.cream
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

function Editable({
  value,
  onChange,
  className = "",
  multiline = false,
  as: As = "div",
  panel = false,
}) {
  if (multiline) {
    return (
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={panel ? 4 : 5}
        spellCheck={false}
        className={
          panel
            ? `w-full resize-y rounded-xl border border-deep/15 bg-cream px-3 py-2 text-sm leading-relaxed text-deep outline-none focus:border-sky ${className}`
            : `w-full resize-none border-0 bg-transparent p-0 text-sm leading-relaxed text-inherit outline-none opacity-90 ${className}`
        }
      />
    )
  }

  return (
    <As
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onBlur={(event) => onChange(event.currentTarget.textContent || "")}
      className={`outline-none focus:ring-2 focus:ring-sky/40 ${className}`}
    >
      {value}
    </As>
  )
}

function FrameStory({ children, className = "" }) {
  return (
    <div
      className={`relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-[1.75rem] border border-deep/10 shadow-sm ${className}`}
    >
      {children}
    </div>
  )
}

function FramePost({ children, className = "" }) {
  return (
    <div
      className={`relative mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-[1.5rem] border border-deep/10 shadow-sm ${className}`}
    >
      {children}
    </div>
  )
}

function BrandMark({ light = false }) {
  return (
    <p className={`font-brand text-[11px] tracking-tight ${light ? "text-cream/90" : "text-deep/80"}`}>
      THE GOOD CO.
    </p>
  )
}

export default function SocialContentStudio() {
  const [section, setSection] = useState("calendario")
  const [state, setState] = useState(null)
  const [activeHighlight, setActiveHighlight] = useState(highlightDefaultId())
  const [activePostId, setActivePostId] = useState(null)
  const [status, setStatus] = useState("")

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        setState(JSON.parse(raw))
      } else {
        setState(getDefaultStudioState())
      }
    } catch {
      setState(getDefaultStudioState())
    }
  }, [])

  useEffect(() => {
    if (!state) return
    if (!activePostId && state.feedPosts?.[0]) {
      setActivePostId(state.feedPosts[0].id)
    }
  }, [state, activePostId])

  function persist(next) {
    setState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setStatus("Guardado en este navegador")
    } catch {
      setStatus("No se pudo guardar en localStorage")
    }
  }

  function updateHighlightCover(id, patch) {
    const next = {
      ...state,
      highlightCovers: state.highlightCovers.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }
    persist(next)
  }

  function updateHighlightSlide(highlightId, slideId, patch) {
    const slides = state.highlightStories[highlightId] || []
    const next = {
      ...state,
      highlightStories: {
        ...state.highlightStories,
        [highlightId]: slides.map((slide) =>
          slide.id === slideId ? { ...slide, ...patch } : slide
        ),
      },
    }
    persist(next)
  }

  function updatePost(id, patch) {
    const next = {
      ...state,
      feedPosts: state.feedPosts.map((post) => (post.id === id ? { ...post, ...patch } : post)),
    }
    persist(next)
  }

  function updateWeeklyStory(id, patch) {
    const next = {
      ...state,
      weeklyStories: state.weeklyStories.map((story) =>
        story.id === id ? { ...story, ...patch } : story
      ),
    }
    persist(next)
  }

  function updateTiktok(id, patch) {
    const next = {
      ...state,
      tiktokScripts: state.tiktokScripts.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }
    persist(next)
  }

  function resetAll() {
    const fresh = getDefaultStudioState()
    persist(fresh)
    setActiveHighlight(fresh.highlightCovers[0]?.id)
    setActivePostId(fresh.feedPosts[0]?.id)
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
    setStatus("JSON exportado")
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      setStatus("Copiado al portapapeles")
    } catch {
      setStatus("No se pudo copiar")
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
  const activePost = state.feedPosts.find((post) => post.id === activePostId) || state.feedPosts[0]

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-sky">
          {monthMeta.label}
        </p>
        <h1 className="font-display mt-2 text-2xl font-bold leading-tight">Studio editable</h1>
        <p className="mt-2 text-sm leading-relaxed text-deep/65">{monthMeta.objective}</p>

        <nav className="mt-6 flex flex-wrap gap-2 lg:flex-col">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`rounded-full px-3 py-2 text-left font-ui text-sm font-bold transition ${
                section === item.id
                  ? "bg-deep text-cream"
                  : "bg-white text-deep hover:bg-sky/10"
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
                Vista rápida de posts, stories semanales y TikToks. Los highlights son evergreen:
                cárgalos una vez en Instagram y ajústalos cuando cambie el punto de venta.
              </p>
            </header>

            <div className="flex flex-wrap gap-2">
              {monthMeta.pillars.map((pillar) => (
                <span
                  key={pillar.id}
                  className={`rounded-full px-3 py-1 font-ui text-xs font-bold ${toneClass(pillar.color)}`}
                >
                  {pillar.label}
                </span>
              ))}
            </div>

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
                      <td className="p-3 uppercase tracking-wide text-xs text-deep/55">{row.pillar}</td>
                      <td className="p-3 font-display font-bold">{row.title}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="space-y-2 text-sm text-deep/65">
              {monthMeta.notes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {section === "highlights" ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Historias destacadas</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Portadas + slides editables (9:16). Haz clic en el texto de la plantilla para
                ajustar copy. Los campos con [EDITAR] son para tu punto de venta real.
              </p>
            </header>

            <div className="flex flex-wrap gap-2">
              {state.highlightCovers.map((cover) => (
                <button
                  key={cover.id}
                  type="button"
                  onClick={() => setActiveHighlight(cover.id)}
                  className={`rounded-full px-3 py-2 font-ui text-sm font-bold ${
                    activeHighlight === cover.id ? "bg-deep text-cream" : "bg-white text-deep"
                  }`}
                >
                  {cover.label}
                </button>
              ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
              <div>
                <p className="mb-3 font-ui text-xs font-bold uppercase tracking-wider text-deep/50">
                  Portada highlight
                </p>
                <FrameStory className={toneClass(activeCover.tone)}>
                  <div className="flex h-full flex-col justify-between p-6">
                    <BrandMark light={!["cream", "yellow"].includes(activeCover.tone)} />
                    <div>
                      <Editable
                        value={activeCover.subtitle}
                        onChange={(subtitle) => updateHighlightCover(activeCover.id, { subtitle })}
                        className="font-ui text-xs font-bold uppercase tracking-[0.16em] opacity-80"
                      />
                      <Editable
                        value={activeCover.title}
                        onChange={(title) => updateHighlightCover(activeCover.id, { title })}
                        multiline
                        className="mt-3 min-h-[7rem] font-display text-3xl font-bold leading-tight opacity-100"
                      />
                    </div>
                    <p className="font-ui text-xs opacity-70">{brandTokens.handle}</p>
                  </div>
                </FrameStory>
                <label className="mt-3 block font-ui text-xs font-bold text-deep/55">
                  Tono de portada
                  <select
                    value={activeCover.tone}
                    onChange={(event) =>
                      updateHighlightCover(activeCover.id, { tone: event.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-deep/15 bg-white px-3 py-2 text-sm"
                  >
                    {Object.keys(TONE_CLASSES).map((tone) => (
                      <option key={tone} value={tone}>
                        {tone}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {activeSlides.map((slide, index) => (
                  <div key={slide.id}>
                    <p className="mb-2 font-ui text-xs font-bold uppercase tracking-wider text-deep/50">
                      Slide {index + 1}
                    </p>
                    <FrameStory className={toneClass(slide.tone)}>
                      <div className="flex h-full flex-col justify-between p-5">
                        <div>
                          <BrandMark light={!["cream", "yellow"].includes(slide.tone)} />
                          <Editable
                            value={slide.eyebrow}
                            onChange={(eyebrow) =>
                              updateHighlightSlide(activeCover.id, slide.id, { eyebrow })
                            }
                            className="mt-4 font-ui text-[10px] font-bold uppercase tracking-[0.16em] opacity-75"
                          />
                          <Editable
                            value={slide.title}
                            onChange={(title) =>
                              updateHighlightSlide(activeCover.id, slide.id, { title })
                            }
                            className="mt-2 font-display text-2xl font-bold leading-tight"
                          />
                        </div>
                        <div>
                          <Editable
                            value={slide.body}
                            onChange={(body) =>
                              updateHighlightSlide(activeCover.id, slide.id, { body })
                            }
                            multiline
                          />
                          {slide.cta != null ? (
                            <Editable
                              value={slide.cta || ""}
                              onChange={(cta) =>
                                updateHighlightSlide(activeCover.id, slide.id, { cta })
                              }
                              className="mt-3 font-ui text-xs font-bold"
                            />
                          ) : null}
                        </div>
                      </div>
                    </FrameStory>
                    <label className="mt-2 block font-ui text-xs font-bold text-deep/55">
                      Tono
                      <select
                        value={slide.tone}
                        onChange={(event) =>
                          updateHighlightSlide(activeCover.id, slide.id, {
                            tone: event.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-deep/15 bg-white px-3 py-2 text-sm"
                      >
                        {Object.keys(TONE_CLASSES).map((tone) => (
                          <option key={tone} value={tone}>
                            {tone}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {section === "posts" ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Posts de Instagram</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Plantilla 1:1 + caption editable. Copia el caption cuando lo vayas a publicar.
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

            {activePost ? (
              <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
                <div>
                  <FramePost className={toneClass(activePost.tone)}>
                    <div className="flex h-full flex-col justify-between p-7">
                      <div>
                        <BrandMark light={!["cream", "yellow"].includes(activePost.tone)} />
                        <Editable
                          value={activePost.eyebrow}
                          onChange={(eyebrow) => updatePost(activePost.id, { eyebrow })}
                          className="mt-6 font-ui text-xs font-bold uppercase tracking-[0.16em] opacity-75"
                        />
                        <Editable
                          value={activePost.title}
                          onChange={(title) => updatePost(activePost.id, { title })}
                          className="mt-3 font-display text-4xl font-bold leading-none"
                        />
                      </div>
                      <Editable
                        value={activePost.body}
                        onChange={(body) => updatePost(activePost.id, { body })}
                        multiline
                        className="text-base opacity-100"
                      />
                      <p className="font-ui text-xs opacity-70">{brandTokens.handle}</p>
                    </div>
                  </FramePost>
                  <label className="mt-3 block font-ui text-xs font-bold text-deep/55">
                    Tono
                    <select
                      value={activePost.tone}
                      onChange={(event) => updatePost(activePost.id, { tone: event.target.value })}
                      className="mt-1 w-full rounded-xl border border-deep/15 bg-white px-3 py-2 text-sm"
                    >
                      {Object.keys(TONE_CLASSES).map((tone) => (
                        <option key={tone} value={tone}>
                          {tone}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="space-y-4 rounded-[1.5rem] border border-base-300/70 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-ui text-xs font-bold uppercase tracking-wider text-deep/50">
                        {activePost.format} · semana {activePost.week} · {activePost.pillar}
                      </p>
                      <p className="font-display text-lg font-bold">{formatDate(activePost.date)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(`${activePost.caption}\n\n${activePost.hashtags}`)
                      }
                      className="rounded-full bg-yellow px-4 py-2 font-ui text-sm font-bold text-deep"
                    >
                      Copiar caption
                    </button>
                  </div>

                  <label className="block text-sm font-bold text-deep">Caption</label>
                  <Editable
                    value={activePost.caption}
                    onChange={(caption) => updatePost(activePost.id, { caption })}
                    multiline
                    panel
                    className="min-h-[180px]"
                  />

                  <label className="block text-sm font-bold text-deep">Hashtags</label>
                  <Editable
                    value={activePost.hashtags}
                    onChange={(hashtags) => updatePost(activePost.id, { hashtags })}
                    multiline
                    panel
                    className="min-h-[72px]"
                  />

                  <label className="block text-sm font-bold text-deep">Nota visual</label>
                  <Editable
                    value={activePost.visualNote}
                    onChange={(visualNote) => updatePost(activePost.id, { visualNote })}
                    multiline
                    panel
                    className="min-h-[72px]"
                  />
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {section === "stories" ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Stories de la semana</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Piezas cortas además de las destacadas. Ideales para recordatorios de entrega y
                pop-ups.
              </p>
            </header>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {state.weeklyStories.map((story) => (
                <div key={story.id}>
                  <p className="mb-2 font-ui text-xs font-bold text-deep/50">
                    {formatDate(story.date)}
                  </p>
                  <FrameStory className={toneClass(story.tone)}>
                    <div className="flex h-full flex-col justify-between p-5">
                      <div>
                        <BrandMark light={!["cream", "yellow"].includes(story.tone)} />
                        <Editable
                          value={story.eyebrow}
                          onChange={(eyebrow) => updateWeeklyStory(story.id, { eyebrow })}
                          className="mt-4 font-ui text-[10px] font-bold uppercase tracking-[0.16em] opacity-75"
                        />
                        <Editable
                          value={story.title}
                          onChange={(title) => updateWeeklyStory(story.id, { title })}
                          className="mt-2 font-display text-2xl font-bold leading-tight"
                        />
                      </div>
                      <div>
                        <Editable
                          value={story.body}
                          onChange={(body) => updateWeeklyStory(story.id, { body })}
                          multiline
                        />
                        {story.cta != null ? (
                          <Editable
                            value={story.cta || ""}
                            onChange={(cta) => updateWeeklyStory(story.id, { cta })}
                            className="mt-3 font-ui text-xs font-bold"
                          />
                        ) : null}
                      </div>
                    </div>
                  </FrameStory>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {section === "tiktok" ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">TikTok / Reels</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Guiones listos para grabar. Edita hook, beats y caption según el lote de la semana.
              </p>
            </header>
            <div className="grid gap-4 lg:grid-cols-2">
              {state.tiktokScripts.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[1.5rem] border border-base-300/70 bg-white p-5"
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
                  <label className="mt-3 block text-sm font-bold">Hook</label>
                  <Editable
                    value={item.hook}
                    onChange={(hook) => updateTiktok(item.id, { hook })}
                    multiline
                    panel
                    className="min-h-[64px] font-display text-lg font-bold"
                  />
                  <label className="mt-3 block text-sm font-bold">Texto en pantalla</label>
                  <Editable
                    value={item.onScreenText}
                    onChange={(onScreenText) => updateTiktok(item.id, { onScreenText })}
                    multiline
                    panel
                    className="min-h-[56px]"
                  />
                  <label className="mt-3 block text-sm font-bold">Beats</label>
                  <Editable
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
                    panel
                    className="min-h-[120px]"
                  />
                  <label className="mt-3 block text-sm font-bold">Caption</label>
                  <Editable
                    value={item.caption}
                    onChange={(caption) => updateTiktok(item.id, { caption })}
                    multiline
                    panel
                    className="min-h-[100px]"
                  />
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {section === "brand" ? (
          <section className="space-y-6">
            <header>
              <h2 className="font-display text-3xl font-bold">Lineamientos usados</h2>
              <p className="mt-2 max-w-2xl text-deep/70">
                Tomados de los tokens del Brandbook ya integrados en el sitio. Si el PDF de iCloud
                tiene reglas extra, las podemos sumar en una siguiente pasada.
              </p>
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

            <div className="rounded-[1.5rem] border border-base-300/70 bg-white p-5">
              <p className="font-display text-lg font-bold">Tipografía</p>
              <ul className="mt-3 space-y-2 text-sm text-deep/75">
                <li>
                  <span className="font-brand text-base">Basique</span> — solo logotipo THE GOOD CO.
                </li>
                <li>
                  <span className="font-display text-base font-bold">Pally</span> — títulos y números.
                </li>
                <li>
                  <span className="font-ui text-base font-bold">Bahnschrift</span> — UI, botones y
                  etiquetas.
                </li>
              </ul>
              <p className="mt-4 font-display text-xl font-bold">{brandTokens.claim}</p>
              <p className="font-display text-lg font-bold text-sky">{brandTokens.tagline}</p>
              <p className="mt-2 text-sm text-deep/60">
                Contacto en piezas: {brandTokens.whatsapp} · {brandTokens.handle} ·{" "}
                {brandTokens.city}
              </p>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  )
}

function highlightDefaultId() {
  return "highlight-compra"
}
