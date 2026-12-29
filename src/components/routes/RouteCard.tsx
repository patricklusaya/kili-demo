import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import type { Route } from '../../data/routes'
import { sleepAltitudes } from '../../data/routes'
import Dots from '../ui/Dots'
import { place } from '../../data/places'

/** Small sparkline: starting altitude, then where you sleep each night. */
function Spark({ route }: { route: Route }) {
  const alts = [place(route.itinerary[0].path[0]).alt, ...sleepAltitudes(route)]
  const w = 120
  const h = 34
  const xs = (i: number) => (i / (alts.length - 1)) * w
  const ys = (a: number) => h - 2 - ((a - 1500) / (5000 - 1500)) * (h - 4)
  const d = alts.map((a, i) => `${i ? 'L' : 'M'}${xs(i).toFixed(1)} ${ys(a).toFixed(1)}`).join('')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-28" aria-hidden="true">
      <path d={d} fill="none" stroke={route.color} strokeWidth={1.6} />
    </svg>
  )
}

export default function RouteCard({ route, index }: { route: Route; index?: number }) {
  return (
    <Link
      to={`/routes/${route.slug}`}
      className="group relative flex h-full flex-col border border-snow-100/10 bg-ink-850 p-6 transition-colors duration-300 hover:border-snow-100/25 hover:bg-ink-800 sm:p-7"
    >
      <span className="absolute left-0 top-0 h-px w-0 transition-all duration-500 group-hover:w-full" style={{ background: route.color }} />
      <div className="flex items-start justify-between gap-4">
        <div>
          {index != null && <span className="text-xs tabular-nums text-snow-100/35">{String(index + 1).padStart(2, '0')}</span>}
          <h3 className="mt-1 text-2xl font-normal text-snow-50">{route.name}</h3>
          <p className="mt-1 text-sm text-snow-100/50">{route.nickname}</p>
        </div>
        <ArrowUpRight className="shrink-0 text-snow-100/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sun-400" size={20} />
      </div>
      <p className="mt-5 flex-1 text-[15px] leading-relaxed text-snow-100/70">{route.tagline}</p>
      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-snow-100/10 pt-5 text-sm">
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-snow-100/40">Days</dt>
          <dd className="mt-1 tabular-nums text-snow-50">{route.dayRange.replace(' days', '')}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-snow-100/40">Distance</dt>
          <dd className="mt-1 tabular-nums text-snow-50">{route.distanceKm} km</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-snow-100/40">Success*</dt>
          <dd className="mt-1 tabular-nums text-snow-50">~{route.successRate}%</dd>
        </div>
      </dl>
      <div className="mt-5 flex items-end justify-between">
        <div>
          <div className="mb-1.5 text-[11px] uppercase tracking-wider text-snow-100/40">Difficulty</div>
          <Dots value={route.difficulty} color={route.color} label="Difficulty" />
        </div>
        <Spark route={route} />
      </div>
    </Link>
  )
}
