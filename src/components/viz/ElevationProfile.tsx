import { useMemo, useRef, useState } from 'react'
import { place, ZONES } from '../../data/places'
import { routeLegs, routeProfile, type Route } from '../../data/routes'

interface Props {
  route: Route
  progressKm?: number | null
  onScrub?: (km: number) => void
  height?: number
  compact?: boolean
}

const W = 1000
const PAD = { l: 52, r: 18, t: 26, b: 34 }

export function altitudeAtKm(route: Route, km: number): number {
  const pts = routeProfile(route)
  if (km <= 0) return pts[0].alt
  for (let i = 1; i < pts.length; i++) {
    if (km <= pts[i].km) {
      const a = pts[i - 1]
      const b = pts[i]
      return a.alt + ((b.alt - a.alt) * (km - a.km)) / Math.max(1e-6, b.km - a.km)
    }
  }
  return pts[pts.length - 1].alt
}

export function dayAtKm(route: Route, km: number): number {
  const legs = routeLegs(route)
  for (const l of legs) if (km < l.startKm + l.km) return l.day
  return route.itinerary.length
}

export default function ElevationProfile({ route, progressKm = null, onScrub, height = 260, compact = false }: Props) {
  const H = height
  const svgRef = useRef<SVGSVGElement>(null)
  const [hoverKm, setHoverKm] = useState<number | null>(null)
  const dragging = useRef(false)

  const { pts, total, sx, sy, line, area, dayMarks } = useMemo(() => {
    const pts = routeProfile(route)
    const total = pts[pts.length - 1].km
    const minAlt = 1000
    const maxAlt = 6200
    const sx = (km: number) => PAD.l + (km / total) * (W - PAD.l - PAD.r)
    const sy = (alt: number) => PAD.t + (1 - (alt - minAlt) / (maxAlt - minAlt)) * (H - PAD.t - PAD.b)
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.km).toFixed(1)} ${sy(p.alt).toFixed(1)}`).join('')
    const area = `${line}L${sx(total)} ${H - PAD.b}L${sx(0)} ${H - PAD.b}Z`
    const legs = routeLegs(route)
    const dayMarks = route.itinerary.map((d) => {
      const dl = legs.filter((l) => l.day === d.day)
      const start = dl[0].startKm
      const end = dl[dl.length - 1].startKm + dl[dl.length - 1].km
      return { day: d.day, start, end, sleep: place(d.path[d.path.length - 1]) }
    })
    return { pts, total, sx, sy, line, area, dayMarks }
  }, [route, H])

  const kmFromEvent = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return 0
    const r = svg.getBoundingClientRect()
    const x = ((clientX - r.left) / r.width) * W
    return Math.max(0, Math.min(total, ((x - PAD.l) / (W - PAD.l - PAD.r)) * total))
  }

  const cursorKm = hoverKm ?? progressKm
  const cursorAlt = cursorKm != null ? altitudeAtKm(route, cursorKm) : null
  const summit = pts.reduce((a, b) => (b.alt > a.alt ? b : a))
  const gridAlts = [2000, 3000, 4000, 5000, 6000]

  return (
    <figure className="w-full select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className={`w-full ${onScrub ? 'cursor-ew-resize touch-none' : ''}`}
        role="img"
        aria-label={`Elevation profile of the ${route.name}: ${Math.round(total)} km, from ${pts[0].alt.toLocaleString('en-US')} m to ${summit.alt.toLocaleString('en-US')} m at ${place(summit.id).name}.`}
        onPointerMove={(e) => {
          const km = kmFromEvent(e.clientX)
          setHoverKm(km)
          if (dragging.current) onScrub?.(km)
        }}
        onPointerLeave={() => {
          setHoverKm(null)
          dragging.current = false
        }}
        onPointerDown={(e) => {
          if (!onScrub) return
          dragging.current = true
          ;(e.target as Element).setPointerCapture?.(e.pointerId)
          onScrub(kmFromEvent(e.clientX))
        }}
        onPointerUp={() => (dragging.current = false)}
      >
        <defs>
          <linearGradient id={`ep-fill-${route.slug}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={route.color} stopOpacity="0.45" />
            <stop offset="1" stopColor={route.color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* ecological zone bands */}
        {ZONES.map((z) => {
          const y1 = sy(Math.min(z.to, 6200))
          const y2 = sy(Math.max(z.from, 1000))
          return (
            <g key={z.id}>
              <rect x={PAD.l} y={y1} width={W - PAD.l - PAD.r} height={y2 - y1} fill={z.color} opacity={0.07} />
              {!compact && (
                <text x={W - PAD.r - 6} y={y1 + 13} textAnchor="end" className="fill-snow-100/35 text-[10px] uppercase tracking-[0.15em]">
                  {z.name}
                </text>
              )}
            </g>
          )
        })}

        {gridAlts.map((a) => (
          <g key={a}>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(a)} y2={sy(a)} stroke="currentColor" className="text-snow-100/10" strokeDasharray="2 4" />
            <text x={PAD.l - 8} y={sy(a) + 4} textAnchor="end" className="fill-snow-100/45 text-[11px] tabular-nums">
              {a.toLocaleString('en-US')}
            </text>
          </g>
        ))}

        {/* day separators */}
        {dayMarks.map((d) => (
          <g key={d.day}>
            <line x1={sx(d.start)} x2={sx(d.start)} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" className="text-snow-100/8" />
            <text x={(sx(d.start) + sx(d.end)) / 2} y={H - PAD.b + 20} textAnchor="middle" className="fill-snow-100/50 text-[11px]">
              {compact ? d.day : `Day ${d.day}`}
            </text>
          </g>
        ))}

        <path d={area} fill={`url(#ep-fill-${route.slug})`} />
        <path d={line} fill="none" stroke={route.color} strokeWidth={2.2} strokeLinejoin="round" />

        {/* sleeping camps */}
        {dayMarks.map((d) => (
          <g key={`s${d.day}`}>
            <circle cx={sx(d.end)} cy={sy(d.sleep.alt)} r={3.6} className="fill-ink-900" stroke={route.color} strokeWidth={2} />
            {!compact && d.day < route.itinerary.length && (
              <text x={sx(d.end)} y={sy(d.sleep.alt) + 18} textAnchor="middle" className="fill-snow-100/60 text-[10px]">
                {d.sleep.name.replace(' Camp', '').replace(' Hut', '')}
              </text>
            )}
          </g>
        ))}

        {/* summit */}
        <g>
          <circle cx={sx(summit.km)} cy={sy(summit.alt)} r={5} fill="#e5ad55" />
          <text x={sx(summit.km)} y={sy(summit.alt) - 11} textAnchor="middle" className="fill-sun-300 text-[11px] font-semibold">
            {place(summit.id).name} · {summit.alt.toLocaleString('en-US')} m
          </text>
        </g>

        {cursorKm != null && cursorAlt != null && (
          <g pointerEvents="none">
            <line x1={sx(cursorKm)} x2={sx(cursorKm)} y1={PAD.t} y2={H - PAD.b} stroke="#f4efe6" strokeOpacity={0.5} />
            <circle cx={sx(cursorKm)} cy={sy(cursorAlt)} r={5.5} fill="#fff6e0" stroke={route.color} strokeWidth={2.5} />
            <g transform={`translate(${Math.min(W - 150, Math.max(PAD.l, sx(cursorKm) + 10))} ${Math.max(PAD.t + 4, sy(cursorAlt) - 44)})`}>
              <rect width={130} height={36} className="fill-ink-950/85" />
              <text x={10} y={15} className="fill-snow-50 text-[12px] font-semibold tabular-nums">
                {Math.round(cursorAlt).toLocaleString('en-US')} m
              </text>
              <text x={10} y={29} className="fill-snow-100/55 text-[10px] tabular-nums">
                Day {dayAtKm(route, cursorKm)} · {cursorKm.toFixed(1)} km
              </text>
            </g>
          </g>
        )}
      </svg>
      {!compact && (
        <figcaption className="mt-2 text-xs text-snow-100/45">
          Altitude (m) against walking distance. Circles mark where you sleep each night.{onScrub ? ' Drag across the chart to move the climber.' : ''}
        </figcaption>
      )}
    </figure>
  )
}
