import { useMemo } from 'react'
import { contours, type ContourSet } from '../../lib/terrain'
import { place } from '../../data/places'
import { routeLegs, type Route } from '../../data/routes'

const B = { minX: -23, maxX: 17, minY: -19.5, maxY: 15 }
const W = 800
const S = W / (B.maxX - B.minX)
const H = Math.round((B.maxY - B.minY) * S)

export const proj = (x: number, y: number): [number, number] => [(x - B.minX) * S, (B.maxY - y) * S]

let CACHE: ContourSet[] | null = null
function topo(): ContourSet[] {
  if (!CACHE) {
    const levels: number[] = []
    for (let l = 1800; l <= 5800; l += 200) levels.push(l)
    CACHE = contours(levels, B, 120, proj)
  }
  return CACHE
}

/** Smooth path through points (Catmull-Rom to cubic Bezier). */
export function smoothPath(pts: [number, number][]): string {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

export function routeSvgPath(route: Route): string {
  const legs = routeLegs(route)
  const ids = [legs[0].from, ...legs.map((l) => l.to)]
  return smoothPath(ids.map((id) => proj(place(id).x, place(id).y)))
}

interface Props {
  routes: Route[]
  activeSlug?: string | null
  onHover?: (slug: string | null) => void
  onSelect?: (slug: string) => void
  showCampsFor?: Route | null
  className?: string
}

export default function TopoMap({ routes, activeSlug, onHover, onSelect, showCampsFor, className = '' }: Props) {
  const sets = topo()
  const paths = useMemo(() => routes.map((r) => ({ r, d: routeSvgPath(r) })), [routes])
  const kibo = proj(0, 0)
  const camps = useMemo(() => {
    if (!showCampsFor) return []
    const s = new Set<string>()
    showCampsFor.itinerary.forEach((d) => d.path.forEach((id) => s.add(id)))
    return [...s].map(place)
  }, [showCampsFor])

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`h-auto w-full ${className}`}
      role="img"
      aria-label="Topographic map of Mount Kilimanjaro showing the climbing routes from their gates to Uhuru Peak"
    >
      <rect width={W} height={H} className="fill-ink-850" />
      {sets.map((c) => {
        const major = c.level % 1000 === 0
        const t = (c.level - 1800) / 4000
        return (
          <path
            key={c.level}
            d={c.path}
            fill="none"
            stroke={c.level >= 5600 ? '#eef1f3' : `rgb(${Math.round(120 + t * 110)} ${Math.round(130 + t * 80)} ${Math.round(105 + t * 60)})`}
            strokeOpacity={major ? 0.42 : 0.16}
            strokeWidth={major ? 1 : 0.6}
          />
        )
      })}

      {/* crater */}
      <circle cx={kibo[0]} cy={kibo[1]} r={0.95 * S} fill="none" stroke="#eef1f3" strokeOpacity={0.6} strokeDasharray="2 3" />

      {/* north arrow & scale */}
      <g transform={`translate(${W - 44} 36)`} className="text-snow-100/50">
        <path d="M0 -18 L6 4 L0 0 L-6 4 Z" fill="currentColor" />
        <text y={20} textAnchor="middle" className="fill-snow-100/50 text-[11px] font-semibold">N</text>
      </g>
      <g transform={`translate(24 ${H - 24})`}>
        <line x1={0} x2={5 * S} y1={0} y2={0} stroke="#f4efe6" strokeOpacity={0.5} />
        <line x1={0} x2={0} y1={-4} y2={4} stroke="#f4efe6" strokeOpacity={0.5} />
        <line x1={5 * S} x2={5 * S} y1={-4} y2={4} stroke="#f4efe6" strokeOpacity={0.5} />
        <text x={(5 * S) / 2} y={-8} textAnchor="middle" className="fill-snow-100/50 text-[10px]">5 km</text>
      </g>

      {paths.map(({ r, d }) => {
        const isActive = activeSlug === r.slug
        const dim = activeSlug && !isActive
        return (
          <g
            key={r.slug}
            className={onSelect ? 'cursor-pointer' : ''}
            onMouseEnter={() => onHover?.(r.slug)}
            onMouseLeave={() => onHover?.(null)}
            onClick={() => onSelect?.(r.slug)}
          >
            <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
            <path
              d={d}
              fill="none"
              stroke={r.color}
              strokeWidth={isActive ? 3.4 : 2}
              strokeOpacity={dim ? 0.22 : 0.95}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transition: 'stroke-opacity .3s, stroke-width .3s' }}
            />
          </g>
        )
      })}

      {camps.map((p) => {
        const [x, y] = proj(p.x, p.y)
        return (
          <g key={p.id} pointerEvents="none">
            <circle cx={x} cy={y} r={3.2} className="fill-snow-50" stroke="#111513" strokeWidth={1.2} />
            <text x={x + 6} y={y + 3.5} className="fill-snow-100/80 text-[10px]" style={{ paintOrder: 'stroke', stroke: '#151a17', strokeWidth: 3 }}>
              {p.name}
            </text>
          </g>
        )
      })}

      {/* peak markers */}
      {[
        { id: 'uhuru', label: 'Uhuru Peak 5,895 m' },
        { id: 'mawenzi', label: 'Mawenzi 5,149 m' },
      ].map(({ id, label }) => {
        const [x, y] = proj(place(id).x, place(id).y)
        return (
          <g key={id} pointerEvents="none">
            <path d={`M${x} ${y - 6} L${x + 5} ${y + 3} L${x - 5} ${y + 3} Z`} fill="#e5ad55" />
            <text x={x + 8} y={y - 4} className="fill-sun-300 text-[11px] font-semibold" style={{ paintOrder: 'stroke', stroke: '#151a17', strokeWidth: 3 }}>
              {label}
            </text>
          </g>
        )
      })}
      {(() => {
        const [x, y] = proj(-11, 1.6)
        return (
          <text x={x} y={y} textAnchor="middle" className="fill-snow-100/45 text-[11px] uppercase tracking-[0.2em]" pointerEvents="none">
            Shira Plateau
          </text>
        )
      })()}
    </svg>
  )
}
