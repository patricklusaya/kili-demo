import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowUp } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import RouteFinder from '../components/routes/RouteFinder'
import SectionHeading from '../components/ui/SectionHeading'
import Dots from '../components/ui/Dots'
import Reveal from '../components/ui/Reveal'
import { maxAltitudes, ROUTES, sleepAltitudes, type Route } from '../data/routes'
import { place } from '../data/places'
import { breadcrumbs, Seo } from '../seo/head'

type Key = 'name' | 'days' | 'distanceKm' | 'difficulty' | 'successRate' | 'scenery' | 'traffic' | 'acclimatization' | 'priceTier'

const COLS: { key: Key; label: string; num?: boolean; dots?: boolean; hint?: string }[] = [
  { key: 'name', label: 'Route' },
  { key: 'days', label: 'Days', num: true },
  { key: 'distanceKm', label: 'Distance', num: true },
  { key: 'difficulty', label: 'Difficulty', dots: true },
  { key: 'acclimatization', label: 'Acclimatisation', dots: true, hint: 'How well the profile supports climb high, sleep low' },
  { key: 'scenery', label: 'Scenery', dots: true },
  { key: 'traffic', label: 'Crowds', dots: true, hint: 'Higher means busier' },
  { key: 'successRate', label: 'Success*', num: true },
  { key: 'priceTier', label: 'Cost', num: true },
]

function Cell({ r, c }: { r: Route; c: (typeof COLS)[number] }) {
  switch (c.key) {
    case 'name':
      return (
        <Link to={`/routes/${r.slug}`} className="flex items-center gap-3 font-display text-lg text-snow-50 hover:text-sun-300">
          <span className="h-3 w-3 shrink-0" style={{ background: r.color }} />
          {r.name}
        </Link>
      )
    case 'days':
      return <span>{r.dayRange.replace(' days', '')}</span>
    case 'distanceKm':
      return <span>{r.distanceKm} km</span>
    case 'successRate':
      return <span>~{r.successRate}%</span>
    case 'priceTier':
      return <span aria-label={['', 'Lower', 'Mid', 'Higher'][r.priceTier]}>{'$'.repeat(r.priceTier)}<span className="text-snow-100/20">{'$'.repeat(3 - r.priceTier)}</span></span>
    default:
      return <Dots value={r[c.key] as number} color={r.color} label={c.label} />
  }
}

function SleepChart({ routes, hidden, toggle }: { routes: Route[]; hidden: Set<string>; toggle: (s: string) => void }) {
  const W = 1000
  const H = 420
  const P = { l: 56, r: 20, t: 20, b: 40 }
  const maxDays = Math.max(...routes.map((r) => r.itinerary.length))
  const sx = (d: number) => P.l + (d / maxDays) * (W - P.l - P.r)
  const sy = (a: number) => P.t + (1 - (a - 1500) / (6000 - 1500)) * (H - P.t - P.b)
  const [hover, setHover] = useState<string | null>(null)

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Sleeping altitude and highest point each day for every route">
        {[2000, 3000, 4000, 5000, 6000].map((a) => (
          <g key={a}>
            <line x1={P.l} x2={W - P.r} y1={sy(a)} y2={sy(a)} className="stroke-snow-100/10" strokeDasharray="2 4" />
            <text x={P.l - 8} y={sy(a) + 4} textAnchor="end" className="fill-snow-100/45 text-[11px]">{a.toLocaleString('en-US')}</text>
          </g>
        ))}
        {Array.from({ length: maxDays + 1 }, (_, d) => (
          <text key={d} x={sx(d)} y={H - P.b + 22} textAnchor="middle" className="fill-snow-100/45 text-[11px]">
            {d === 0 ? 'Start' : `Day ${d}`}
          </text>
        ))}
        {routes.map((r) => {
          if (hidden.has(r.slug)) return null
          const sleep = [place(r.itinerary[0].path[0]).alt, ...sleepAltitudes(r)]
          const high = maxAltitudes(r)
          const dim = hover && hover !== r.slug
          const d = sleep.map((a, i) => `${i ? 'L' : 'M'}${sx(i)} ${sy(a)}`).join('')
          return (
            <g key={r.slug} opacity={dim ? 0.15 : 1} style={{ transition: 'opacity .25s' }} onMouseEnter={() => setHover(r.slug)} onMouseLeave={() => setHover(null)}>
              {/* highest point each day, drawn as a vertical tick to show climb-high, sleep-low */}
              {high.map((h, i) => (
                <line key={i} x1={sx(i + 1) - 3 + routes.indexOf(r)} x2={sx(i + 1) - 3 + routes.indexOf(r)} y1={sy(h)} y2={sy(sleep[i + 1])} stroke={r.color} strokeOpacity={0.45} strokeWidth={1.5} />
              ))}
              <path d={d} fill="none" stroke={r.color} strokeWidth={hover === r.slug ? 3 : 2} strokeLinejoin="round" />
              <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
              {sleep.map((a, i) => (
                <circle key={i} cx={sx(i)} cy={sy(a)} r={3} fill={r.color} />
              ))}
            </g>
          )
        })}
      </svg>
      <div className="mt-4 flex flex-wrap gap-2">
        {routes.map((r) => (
          <button
            key={r.slug}
            type="button"
            aria-pressed={!hidden.has(r.slug)}
            onClick={() => toggle(r.slug)}
            onMouseEnter={() => setHover(r.slug)}
            onMouseLeave={() => setHover(null)}
            className={`flex items-center gap-2 border px-3 py-1.5 text-xs transition-opacity ${hidden.has(r.slug) ? 'border-snow-100/10 opacity-40' : 'border-snow-100/20'}`}
          >
            <span className="h-2 w-2" style={{ background: r.color }} /> {r.name.replace(' Route', '')}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ComparePage() {
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: 'successRate', dir: -1 })
  const [hidden, setHidden] = useState<Set<string>>(new Set(['shira', 'umbwe']))
  const sorted = useMemo(
    () =>
      [...ROUTES].sort((a, b) => {
        const va = a[sort.key]
        const vb = b[sort.key]
        return (typeof va === 'string' ? va.localeCompare(vb as string) : (va as number) - (vb as number)) * sort.dir
      }),
    [sort],
  )

  return (
    <>
      <Seo
        title="Compare Kilimanjaro Routes: Difficulty, Days & Success Rates"
        description="Compare all seven Kilimanjaro routes side by side: duration, distance, difficulty, scenery, crowds, estimated success rates and acclimatisation profiles."
        path="/compare"
        jsonLd={[breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Compare routes', path: '/compare' }])]}
      />
      <PageHeader eyebrow="Compare routes" title="Find the route that fits you.">
        Sort the table by what matters most to you, then see how each route&rsquo;s sleeping altitudes rise day by day.
      </PageHeader>

      <section className="pb-20">
        <div className="container-x">
          <div className="overflow-x-auto border border-snow-100/10">
            <table className="w-full min-w-[920px] text-left text-sm">
              <caption className="sr-only">Kilimanjaro routes compared. Select a column header to sort.</caption>
              <thead className="bg-ink-850">
                <tr>
                  {COLS.map((c) => {
                    const activeCol = sort.key === c.key
                    return (
                      <th key={c.key} scope="col" className="px-4 py-4 font-medium" aria-sort={activeCol ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                        <button
                          type="button"
                          title={c.hint}
                          onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? (s.dir === 1 ? -1 : 1) : c.key === 'name' ? 1 : -1 }))}
                          className={`inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] ${activeCol ? 'text-sun-300' : 'text-snow-100/50 hover:text-snow-100'}`}
                        >
                          {c.label}
                          {activeCol && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                        </button>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.slug} className="border-t border-snow-100/10 transition-colors hover:bg-snow-100/[0.03]">
                    {COLS.map((c) =>
                      c.key === 'name' ? (
                        <th key={c.key} scope="row" className="px-4 py-4 font-normal">
                          <Cell r={r} c={c} />
                        </th>
                      ) : (
                        <td key={c.key} className="px-4 py-4 tabular-nums text-snow-100/85">
                          <Cell r={r} c={c} />
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-snow-100/40">* Estimated summit success for the recommended itinerary length. Ratings are editorial, on a 1 to 5 scale.</p>
        </div>
      </section>

      <section className="border-y border-snow-100/10 bg-ink-950 py-20 lg:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Acclimatisation profiles" title="Where you sleep each night.">
            Lines show the altitude of each night&rsquo;s camp; thin vertical ticks reach the highest point walked that day. Routes that climb high and then sleep lower, such as the Lava Tower day on Lemosho and Machame, help the body adapt. Toggle routes below to compare.
          </SectionHeading>
          <Reveal className="mt-12">
            <SleepChart
              routes={ROUTES}
              hidden={hidden}
              toggle={(s) =>
                setHidden((h) => {
                  const n = new Set(h)
                  if (n.has(s)) n.delete(s)
                  else n.add(s)
                  return n
                })
              }
            />
          </Reveal>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Route finder" title="Let us suggest a route." />
          <Reveal className="mt-10">
            <RouteFinder />
          </Reveal>
        </div>
      </section>
    </>
  )
}
