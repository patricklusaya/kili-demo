import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { ROUTES, type Route } from '../../data/routes'

type Days = '6' | '7' | '8' | '9'
type Exp = 'none' | 'some' | 'high'
type Priority = 'success' | 'scenery' | 'quiet' | 'budget' | 'huts'
type Season = 'dry' | 'wet'

const Q = {
  days: [
    { v: '6', l: '5 to 6 days' },
    { v: '7', l: '7 days' },
    { v: '8', l: '8 days' },
    { v: '9', l: '9 days or more' },
  ],
  exp: [
    { v: 'none', l: 'Never above 3,000 m' },
    { v: 'some', l: 'Some high-altitude hiking' },
    { v: 'high', l: 'Experienced above 4,500 m' },
  ],
  priority: [
    { v: 'success', l: 'Best chance of the summit' },
    { v: 'scenery', l: 'The most beautiful scenery' },
    { v: 'quiet', l: 'Fewer people' },
    { v: 'budget', l: 'Lowest cost' },
    { v: 'huts', l: 'Sleeping in huts, not tents' },
  ],
  season: [
    { v: 'dry', l: 'Dry season (Jan to Mar, Jun to Oct)' },
    { v: 'wet', l: 'Rainy season (Apr, May, Nov)' },
  ],
} as const

function score(r: Route, days: Days, exp: Exp, pr: Priority, season: Season) {
  let s = 0
  const reasons: string[] = []
  const avail = Number(days)
  const minDays = Number(r.dayRange.split(' ')[0])
  if (minDays > avail) s -= 8
  else if (r.days <= avail) {
    s += 3
    reasons.push(`Fits your ${days === '9' ? '9+' : days} days`)
  } else s += 1

  if (exp === 'none') {
    if (r.difficulty >= 5) s -= 6
    s += r.acclimatization * 0.8
    if (r.acclimatization >= 4) reasons.push('Gentle, well-paced acclimatisation')
  } else if (exp === 'high') {
    if (r.slug === 'umbwe') {
      s += 2
      reasons.push('Rewards strong, acclimatised hikers')
    }
  } else s += r.acclimatization * 0.4

  switch (pr) {
    case 'success':
      s += (r.successRate - 60) / 6
      reasons.push(`~${r.successRate}% estimated summit rate`)
      break
    case 'scenery':
      s += r.scenery * 1.3
      if (r.scenery >= 5) reasons.push('Among the most scenic routes')
      break
    case 'quiet':
      s += (6 - r.traffic) * 1.3
      if (r.traffic <= 2) reasons.push('Low trail traffic')
      break
    case 'budget':
      s += (4 - r.priceTier) * 2
      if (r.priceTier === 1) reasons.push('Usually the most affordable')
      break
    case 'huts':
      if (r.accommodation === 'Huts') {
        s += 8
        reasons.push('The only route with huts')
      } else s -= 2
      break
  }
  if (season === 'wet') {
    if (r.slug === 'rongai') {
      s += 3
      reasons.push('Driest side of the mountain')
    }
    if (r.slug === 'marangu') s += 1
  }
  return { r, s, reasons: reasons.slice(0, 3) }
}

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { v: T; l: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-snow-100/45">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onChange(o.v)}
            className={`border px-3.5 py-2 text-sm transition-colors ${
              value === o.v ? 'border-sun-400 bg-sun-400/10 text-snow-50' : 'border-snow-100/15 text-snow-100/65 hover:border-snow-100/40'
            }`}
          >
            {o.l}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export default function RouteFinder() {
  const [days, setDays] = useState<Days>('8')
  const [exp, setExp] = useState<Exp>('none')
  const [pr, setPr] = useState<Priority>('success')
  const [season, setSeason] = useState<Season>('dry')

  const ranked = useMemo(
    () => ROUTES.map((r) => score(r, days, exp, pr, season)).sort((a, b) => b.s - a.s),
    [days, exp, pr, season],
  )
  const [best, second] = ranked

  return (
    <div className="grid gap-10 border border-snow-100/10 bg-ink-850 p-6 sm:p-10 lg:grid-cols-12">
      <div className="space-y-7 lg:col-span-7">
        <Choice label="How many days can you spend on the mountain?" options={Q.days} value={days} onChange={setDays} />
        <Choice label="Your altitude experience" options={Q.exp} value={exp} onChange={setExp} />
        <Choice label="What matters most?" options={Q.priority} value={pr} onChange={setPr} />
        <Choice label="When are you going?" options={Q.season} value={season} onChange={setSeason} />
      </div>
      <div className="lg:col-span-5" aria-live="polite">
        <p className="eyebrow mb-4">Our suggestion</p>
        <AnimatePresence mode="wait">
          <motion.div
            key={best.r.slug + second.r.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="border-l-2 pl-5" style={{ borderColor: best.r.color }}>
              <h3 className="text-4xl font-light text-snow-50">{best.r.name}</h3>
              <p className="mt-2 text-snow-100/60">
                {best.r.dayRange} · {best.r.distanceKm} km · {best.r.difficultyLabel}
              </p>
              <ul className="mt-5 space-y-2">
                {best.reasons.map((x) => (
                  <li key={x} className="flex items-start gap-2.5 text-[15px] text-snow-100/80">
                    <Check size={16} className="mt-1 shrink-0 text-sun-400" /> {x}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={`/routes/${best.r.slug}`} className="btn-primary">
                  Explore in 3D <ArrowRight size={16} />
                </Link>
                <Link to={`/quote?route=${best.r.slug}`} className="btn-ghost">
                  Get a quote
                </Link>
              </div>
            </div>
            <p className="mt-8 text-sm text-snow-100/50">
              Also worth a look:{' '}
              <Link to={`/routes/${second.r.slug}`} className="text-snow-100/85 underline decoration-snow-100/30 underline-offset-4 hover:text-sun-300">
                {second.r.name}
              </Link>
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
