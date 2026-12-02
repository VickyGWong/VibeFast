"use client"

import { useEffect, useRef } from "react"
import { DELIVERY_HUB, DELIVERY_RINGS } from "@/lib/delivery/zones"

/**
 * Mapa de zonas de entrega. Opcionalmente muestra puntos de entrega seleccionables.
 *
 * @param {{
 *   destination?: { lat: number, lng: number, label?: string } | null,
 *   status?: 'idle' | 'free' | 'paid' | 'out_of_zone',
 *   markers?: Array<{ id: string, name: string, detail?: string, lat: number, lng: number, approximate?: boolean }>,
 *   selectedMarkerId?: string | null,
 *   onMarkerSelect?: (id: string) => void,
 * }} props
 */
export default function DeliveryMap({
  destination = null,
  status = "idle",
  markers = [],
  selectedMarkerId = null,
  onMarkerSelect,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const leafletRef = useRef(null)
  const overlayRef = useRef({ dest: null, line: null, markers: null })
  const latestRef = useRef({ destination, status, markers, selectedMarkerId, onMarkerSelect })
  const paintRef = useRef(() => {})
  const markersFittedRef = useRef(false)

  latestRef.current = { destination, status, markers, selectedMarkerId, onMarkerSelect }

  useEffect(() => {
    let cancelled = false

    function clearOverlays(map) {
      const { dest, line, markers: markersLayer } = overlayRef.current
      if (dest) map.removeLayer(dest)
      if (line) map.removeLayer(line)
      if (markersLayer) map.removeLayer(markersLayer)
      overlayRef.current = { dest: null, line: null, markers: null }
    }

    function paint() {
      const map = mapRef.current
      const L = leafletRef.current
      if (!map || !L) return

      const {
        destination: nextDestination,
        status: nextStatus,
        markers: nextMarkers,
        selectedMarkerId: nextSelectedId,
      } = latestRef.current

      clearOverlays(map)

      if (nextMarkers.length) {
        const layer = L.layerGroup().addTo(map)
        nextMarkers.forEach((point) => {
          const selected = point.id === nextSelectedId
          const marker = L.circleMarker([point.lat, point.lng], {
            radius: selected ? 12 : 8,
            color: "#1b4268",
            weight: selected ? 3 : 2,
            fillColor: selected ? "#ff4a4a" : "#ffb636",
            fillOpacity: 1,
          })
          marker.bindTooltip(point.name, {
            direction: "top",
            offset: [0, -6],
            permanent: selected,
          })
          marker.bindPopup(
            `<strong>${point.name}</strong>${point.detail ? `<br/>${point.detail}` : ""}`
          )
          marker.on("click", () => latestRef.current.onMarkerSelect?.(point.id))
          marker.addTo(layer)
          if (selected) marker.bringToFront()
        })
        overlayRef.current.markers = layer

        if (!markersFittedRef.current) {
          const bounds = L.latLngBounds(nextMarkers.map((point) => [point.lat, point.lng]))
          map.fitBounds(bounds.pad(0.25), { maxZoom: 13, animate: false })
          markersFittedRef.current = true
        }

        const selected = nextMarkers.find((point) => point.id === nextSelectedId)
        if (selected && !map.getBounds().contains([selected.lat, selected.lng])) {
          map.panTo([selected.lat, selected.lng], { animate: false })
        }
        return
      }

      markersFittedRef.current = false

      if (!nextDestination?.lat || !nextDestination?.lng) {
        map.setView([DELIVERY_HUB.lat, DELIVERY_HUB.lng], 11, { animate: false })
        return
      }

      const color =
        nextStatus === "free" ? "#16a34a" : nextStatus === "paid" ? "#fb6a40" : "#ff4a4a"

      const dest = L.circleMarker([nextDestination.lat, nextDestination.lng], {
        radius: 9,
        color: "#1b4268",
        weight: 2,
        fillColor: color,
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup(nextDestination.label || "Tu ubicación")

      const line = L.polyline(
        [
          [DELIVERY_HUB.lat, DELIVERY_HUB.lng],
          [nextDestination.lat, nextDestination.lng],
        ],
        {
          color,
          weight: 3,
          dashArray: "6 8",
          opacity: 0.85,
        }
      ).addTo(map)

      overlayRef.current = { dest, line, markers: null }

      if (nextStatus === "out_of_zone") {
        // Keep focus on Chihuahua coverage; far cities only get a pin if nearby enough.
        map.setView([DELIVERY_HUB.lat, DELIVERY_HUB.lng], 11, { animate: false })
      } else {
        const bounds = L.latLngBounds([
          [DELIVERY_HUB.lat, DELIVERY_HUB.lng],
          [nextDestination.lat, nextDestination.lng],
        ])
        map.fitBounds(bounds.pad(0.35), { maxZoom: 13, animate: false })
      }
      dest.openPopup()
    }

    paintRef.current = paint

    async function init() {
      const L = (await import("leaflet")).default
      await import("leaflet/dist/leaflet.css")
      if (cancelled || !containerRef.current || mapRef.current) return

      // Fix default marker icons under Next bundling.
      // @ts-ignore
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      })

      const map = L.map(containerRef.current, {
        scrollWheelZoom: false,
        zoomControl: true,
        zoomAnimation: false,
      }).setView([DELIVERY_HUB.lat, DELIVERY_HUB.lng], 11)

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map)

      ;[...DELIVERY_RINGS].reverse().forEach((ring) => {
        L.circle([DELIVERY_HUB.lat, DELIVERY_HUB.lng], {
          radius: ring.km * 1000,
          color: ring.color,
          weight: 1.5,
          fillColor: ring.color,
          fillOpacity: ring.fillOpacity,
          interactive: false,
        }).addTo(map)
      })

      L.circleMarker([DELIVERY_HUB.lat, DELIVERY_HUB.lng], {
        radius: 8,
        color: "#1b4268",
        weight: 2,
        fillColor: "#4c9ff2",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup(`<strong>The Good Co.</strong><br/>Centro de entrega · ${DELIVERY_HUB.label}`)

      leafletRef.current = L
      mapRef.current = map
      paint()
    }

    init()

    return () => {
      cancelled = true
      if (mapRef.current) {
        mapRef.current.stop()
        mapRef.current.remove()
        mapRef.current = null
      }
      leafletRef.current = null
      overlayRef.current = { dest: null, line: null, markers: null }
    }
  }, [])

  useEffect(() => {
    paintRef.current()
  }, [destination, status, markers, selectedMarkerId])

  const hasMarkers = markers.length > 0

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-deep/10 bg-cream shadow-sm">
      <div
        ref={containerRef}
        className="h-72 w-full md:h-[22rem]"
        role="group"
        aria-label={
          hasMarkers
            ? "Mapa de puntos de entrega. Usa las flechas para moverte y más o menos para acercar."
            : `Mapa de zonas de entrega The Good Co. desde ${DELIVERY_HUB.label}. Usa las flechas para moverte y más o menos para acercar.`
        }
      />
      <div className="flex flex-wrap gap-3 border-t border-deep/10 bg-white px-4 py-3 text-xs text-deep/70">
        {DELIVERY_RINGS.map((ring) => (
          <span key={ring.km} className="inline-flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: ring.color }}
              aria-hidden
            />
            {ring.label}
          </span>
        ))}
        {hasMarkers && (
          <>
            <span className="inline-flex items-center gap-1.5 font-bold text-deep">
              <span
                className="size-2.5 rounded-full border border-deep bg-yellow"
                aria-hidden
              />
              Punto de entrega
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-deep">
              <span className="size-2.5 rounded-full border border-deep bg-coral" aria-hidden />
              Seleccionado
            </span>
          </>
        )}
      </div>
    </div>
  )
}
