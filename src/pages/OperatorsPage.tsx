import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Check, Info, X } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import { OPERATORS } from '../data/operators'
import { ROUTES, getRoute } from '../data/routes'
import { breadcrumbs, Seo } from '../seo/head'

const CHECKLIST = [
  ['Licensed', 'Holds a current Tanzania Tourism (TALA) mountaineering licence and uses Kilimanjaro National Park registered guides.'],
  ['Trained guides', 'Lead guides hold Wilderness First Responder (or equivalent) certification and many summits of experience.'],
  ['Safety equipment', 'Carries bottled emergency oxygen, a pulse oximeter and a first-aid kit, with twice-daily health checks.'],
  ['Porter welfare', 'Pays fair wages, respects load limits, and provides proper gear and food. KPAP partnership is a good sign.'],
  ['Clear pricing', 'Quotes itemise park fees, crew, food, equipment and transfers so you can compare like with like.'],
  ['Evacuation plan', 'Can explain its evacuation procedure and whether helicopter rescue is covered by your insurance.'],
]

function Flag({ on, label }: { on: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-2 ${on ? 'text-snow-100/80' : 'text-snow-100/35'}`}>
      {on ? <Check size={14} className="text-forest-400" /> : <X size={14} />} {label}
    </li>
  )
}

export default function OperatorsPage() {
  const [tier, setTier] = useState<string>('all')
  const [route, setRoute] = useState<string>('all')
  const [kpap, setKpap] = useState(false)
  const [priv, setPriv] = useState(false)

  const list = useMemo(
    () =>
      OPERATORS.filter(
        (o) =>
          (tier === 'all' || o.tier === tier) &&
          (route === 'all' || o.routes.includes(route)) &&
          (!kpap || o.kpapPartner) &&
          (!priv || o.privateClimbs),
      ),
    [tier, route, kpap, priv],
  )

  return (
    <>
      <Seo
        title="Kilimanjaro Tour Operators: How to Choose a Safe, Ethical Climb"
        description="Find a Kilimanjaro tour operator by route, budget and style, with a checklist for licensing, guide training, safety equipment and porter welfare."
        path="/operators"
        jsonLd={[breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tour operators', path: '/operators' }])]}
      />
      <PageHeader eyebrow="Tour operators" title="Climb with people you can trust.">
        Every Kilimanjaro climb must be led by a licensed operator. Your choice affects your safety, your comfort and the wellbeing of the crew who carry the mountain on their backs.
      </PageHeader>

      <section className="pb-20">
        <div className="container-x">
          <div className="mb-8 flex gap-3 border border-sun-400/30 bg-sun-400/[0.06] p-4 text-sm text-snow-100/80">
            <Info size={18} className="mt-0.5 shrink-0 text-sun-400" />
            <p>
              <strong className="font-semibold text-snow-50">Directory preview.</strong> The listings below are sample placeholders that show how the directory works. They are not real companies, and no reviews or ratings are shown. Verified, licensed operators will be listed here before launch.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-6 border-y border-snow-100/10 py-5">
            <label className="text-sm">
              <span className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-snow-100/45">Budget</span>
              <select value={tier} onChange={(e) => setTier(e.target.value)} className="border border-snow-100/15 bg-ink-850 px-3 py-2 text-snow-50">
                <option value="all">All budgets</option>
                <option>Budget</option>
                <option>Mid-range</option>
                <option>Premium</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-snow-100/45">Route</span>
              <select value={route} onChange={(e) => setRoute(e.target.value)} className="border border-snow-100/15 bg-ink-850 px-3 py-2 text-snow-50">
                <option value="all">Any route</option>
                {ROUTES.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex cursor-pointer items-center gap-2 py-2 text-sm text-snow-100/80">
              <input type="checkbox" checked={kpap} onChange={(e) => setKpap(e.target.checked)} className="accent-sun-400" /> KPAP partner
            </label>
            <label className="flex cursor-pointer items-center gap-2 py-2 text-sm text-snow-100/80">
              <input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} className="accent-sun-400" /> Private climbs
            </label>
            <span className="ml-auto py-2 text-sm text-snow-100/45" aria-live="polite">
              {list.length} of {OPERATORS.length} shown
            </span>
          </div>

          <ul className="mt-8 grid gap-px bg-snow-100/10 md:grid-cols-2">
            {list.map((o) => (
              <li key={o.id} className="flex flex-col bg-ink-900 p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="mb-2 inline-block border border-snow-100/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-snow-100/55">Sample listing</span>
                    <h2 className="text-2xl text-snow-50">{o.name}</h2>
                    <p className="mt-1 text-sm text-snow-100/50">
                      {o.tier} · Based in {o.base}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] uppercase tracking-wider text-snow-100/40">From</div>
                    <div className="font-display text-2xl text-snow-50">${o.priceFrom.toLocaleString('en-US')}</div>
                  </div>
                </div>
                <p className="mt-4 text-[15px] leading-relaxed text-snow-100/65">{o.description}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {o.routes.map((s) => {
                    const r = getRoute(s)!
                    return (
                      <Link key={s} to={`/routes/${s}`} className="flex items-center gap-1.5 border border-snow-100/10 px-2 py-1 text-xs text-snow-100/70 hover:border-snow-100/30">
                        <span className="h-1.5 w-1.5" style={{ background: r.color }} /> {r.name.replace(' Route', '')}
                      </Link>
                    )
                  })}
                </div>
                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                  <Flag on={o.kpapPartner} label="KPAP partner" />
                  <Flag on={o.oxygen} label="Emergency oxygen" />
                  <Flag on={o.oximeter} label="Pulse oximeter" />
                  <Flag on={o.toiletTent} label="Private toilet tent" />
                  <Flag on={o.privateClimbs} label="Private climbs" />
                  <Flag on={o.groupDepartures} label="Group departures" />
                </ul>
                <p className="mt-4 text-sm text-snow-100/45">Guide ratio: {o.guideRatio}</p>
                <Link to={`/quote?route=${o.routes[0]}`} className="btn-ghost mt-6 self-start">
                  Request a quote <ArrowRight size={15} />
                </Link>
              </li>
            ))}
            {list.length === 0 && <li className="bg-ink-900 p-10 text-snow-100/60 md:col-span-2">No listings match these filters. Try widening your search.</li>}
          </ul>
        </div>
      </section>

      <section className="paper py-24">
        <div className="container-x">
          <SectionHeading dark={false} eyebrow="Before you book" title="Six questions to ask any operator." />
          <ol className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {CHECKLIST.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={(i % 3) * 70}>
                <span className="font-display text-sm text-earth-700">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-2xl text-ink-900">{t}</h3>
                <p className="mt-2 leading-relaxed text-ink-700">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
