import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Loader2, Mail } from 'lucide-react'
import { ROUTES, getRoute } from '../data/routes'
import { SITE } from '../config/site'
import { breadcrumbs, Seo } from '../seo/head'

type Tier = 'budget' | 'mid' | 'premium'

interface Form {
  route: string
  days: number
  month: string
  flexible: boolean
  climbers: number
  style: 'private' | 'group'
  experience: string
  tier: Tier
  addons: string[]
  message: string
  name: string
  email: string
  country: string
  phone: string
  consent: boolean
}

const ADDONS = [
  { id: 'meru', label: 'Mount Meru acclimatisation trek', pp: [1300, 1700] },
  { id: 'safari', label: 'Wildlife safari (2 to 4 days)', pp: [800, 1800] },
  { id: 'zanzibar', label: 'Zanzibar beach extension', pp: [600, 1400] },
  { id: 'hotel', label: 'Extra hotel nights in Moshi or Arusha', pp: [100, 300] },
  { id: 'transfer', label: 'Airport transfers (JRO)', pp: [30, 80] },
]

const TIERS: { id: Tier; label: string; perDay: number; desc: string }[] = [
  { id: 'budget', label: 'Budget', perDay: 260, desc: 'Reliable essentials' },
  { id: 'mid', label: 'Mid-range', perDay: 350, desc: 'Better gear & guide ratio' },
  { id: 'premium', label: 'Premium', perDay: 540, desc: 'Private, extra comfort' },
]

const STEPS = ['Your climb', 'Your group', 'Extras', 'Contact']

function estimate(f: Form) {
  const tier = TIERS.find((t) => t.id === f.tier)!
  let factor = 1
  if (f.style === 'group') factor = 0.9
  else if (f.climbers === 1) factor = 1.35
  else if (f.climbers === 2) factor = 1.15
  else if (f.climbers <= 4) factor = 1.05
  const base = tier.perDay * f.days * factor
  let lo = base * 0.88
  let hi = base * 1.12
  for (const a of f.addons) {
    const ad = ADDONS.find((x) => x.id === a)
    if (ad) {
      lo += ad.pp[0]
      hi += ad.pp[1]
    }
  }
  const r = (n: number) => Math.round(n / 50) * 50
  return [r(lo), r(hi)] as const
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-snow-100/50">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-snow-100/40">{hint}</span>}
    </label>
  )
}

const input = 'w-full border border-snow-100/15 bg-ink-850 px-4 py-3 text-snow-50 placeholder:text-snow-100/30 focus:border-sun-400 focus:outline-none'

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`border px-4 py-3 text-left text-sm transition-colors ${on ? 'border-sun-400 bg-sun-400/10 text-snow-50' : 'border-snow-100/15 text-snow-100/70 hover:border-snow-100/40'}`}
    >
      {children}
    </button>
  )
}

export default function QuotePage() {
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [ref, setRef] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [f, setF] = useState<Form>({
    route: 'lemosho',
    days: 8,
    month: '',
    flexible: true,
    climbers: 2,
    style: 'private',
    experience: 'none',
    tier: 'mid',
    addons: [],
    message: '',
    name: '',
    email: '',
    country: '',
    phone: '',
    consent: false,
  })
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }))

  // read ?route= after hydration so the prerendered HTML matches the first client render
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('route')
    const r = s ? getRoute(s) : undefined
    if (r) setF((p) => ({ ...p, route: r.slug, days: r.days }))
  }, [])

  const [lo, hi] = useMemo(() => estimate(f), [f])
  const route = getRoute(f.route)

  const validate = (s: number) => {
    const e: Record<string, string> = {}
    if (s === 0 && !f.month) e.month = 'Choose an approximate month'
    if (s === 1 && (f.climbers < 1 || f.climbers > 30)) e.climbers = 'Enter between 1 and 30 climbers'
    if (s === 3) {
      if (!f.name.trim()) e.name = 'Please enter your name'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Please enter a valid email address'
      if (!f.consent) e.consent = 'Please agree so we can share your request with operators'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => validate(step) && setStep((s) => Math.min(STEPS.length - 1, s + 1))

  const submit = async () => {
    if (!validate(3)) return
    const id = 'KX-' + Date.now().toString(36).toUpperCase().slice(-6)
    setRef(id)
    const payload = { reference: id, ...f, routeName: route?.name ?? 'Help me choose', estimateUSD: `${lo}-${hi} per person` }
    if (SITE.quoteEndpoint) {
      setStatus('sending')
      try {
        const res = await fetch(SITE.quoteEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error(String(res.status))
        setStatus('sent')
      } catch {
        setStatus('error')
      }
    } else {
      // No endpoint configured: hand over to the visitor's email client with the request pre-filled.
      const body = Object.entries(payload)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
        .join('\n')
      window.location.href = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`Kilimanjaro quote request ${id}`)}&body=${encodeURIComponent(body)}`
      setStatus('sent')
    }
  }

  return (
    <>
      <Seo
        title="Request a Kilimanjaro Climbing Quote"
        description="Tell us your route, dates and group size to receive tailored, no-obligation Kilimanjaro climbing quotes, with an instant indicative price estimate."
        path="/quote"
        jsonLd={[breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Request a quote', path: '/quote' }])]}
      />
      <section className="pb-24 pt-32 lg:pt-40">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Request a quote</p>
            <h1 className="mt-4 text-5xl leading-[1.02] font-light text-snow-50 sm:text-6xl">Plan your climb in four steps.</h1>

            {status === 'sent' ? (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-12 border border-forest-400/40 bg-forest-800/40 p-8">
                <Check className="text-forest-400" size={32} />
                <h2 className="mt-4 text-3xl text-snow-50">Thank you, {f.name.split(' ')[0]}.</h2>
                <p className="mt-3 leading-relaxed text-snow-100/75">
                  {SITE.quoteEndpoint
                    ? 'Your request has been received. Expect tailored quotes by email within 1 to 2 working days.'
                    : 'Your email app should have opened with your request filled in. Press send to deliver it.'}{' '}
                  Your reference is <strong className="text-snow-50">{ref}</strong>.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/climbing-guide" className="btn-primary">
                    Read the climbing guide
                  </Link>
                  {route && (
                    <Link to={`/routes/${route.slug}`} className="btn-ghost">
                      Revisit the {route.name}
                    </Link>
                  )}
                </div>
              </motion.div>
            ) : (
              <form
                className="mt-12"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault()
                  if (step < STEPS.length - 1) next()
                  else submit()
                }}
              >
                <ol className="mb-10 grid grid-cols-4 gap-2" aria-label="Progress">
                  {STEPS.map((s, i) => (
                    <li key={s} aria-current={i === step ? 'step' : undefined}>
                      <div className={`h-0.5 ${i <= step ? 'bg-sun-400' : 'bg-snow-100/15'}`} />
                      <span className={`mt-2 block text-[11px] uppercase tracking-[0.14em] ${i === step ? 'text-snow-50' : 'text-snow-100/40'}`}>
                        <span className="hidden sm:inline">{i + 1}. </span>
                        {s}
                      </span>
                    </li>
                  ))}
                </ol>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-7"
                  >
                    {step === 0 && (
                      <>
                        <Field label="Route">
                          <select
                            className={input}
                            value={f.route}
                            onChange={(e) => {
                              const r = getRoute(e.target.value)
                              setF((p) => ({ ...p, route: e.target.value, days: r ? r.days : p.days }))
                            }}
                          >
                            {ROUTES.map((r) => (
                              <option key={r.slug} value={r.slug}>
                                {r.name} ({r.dayRange})
                              </option>
                            ))}
                            <option value="unsure">Not sure yet: please advise me</option>
                          </select>
                        </Field>
                        <Field label={`Days on the mountain: ${f.days}`} hint="Longer itineraries give better acclimatisation and higher summit rates.">
                          <input type="range" min={5} max={10} value={f.days} onChange={(e) => set('days', Number(e.target.value))} className="k-range w-full" />
                        </Field>
                        <div className="grid gap-6 sm:grid-cols-2">
                          <Field label="Preferred month">
                            <input type="month" className={input} value={f.month} onChange={(e) => set('month', e.target.value)} aria-invalid={!!errors.month} />
                            {errors.month && <span className="mt-1.5 block text-xs text-sun-300">{errors.month}</span>}
                          </Field>
                          <label className="flex items-center gap-3 self-end pb-3 text-sm text-snow-100/80">
                            <input type="checkbox" checked={f.flexible} onChange={(e) => set('flexible', e.target.checked)} className="accent-sun-400" />
                            My dates are flexible
                          </label>
                        </div>
                      </>
                    )}

                    {step === 1 && (
                      <>
                        <Field label="Number of climbers">
                          <input type="number" min={1} max={30} className={input} value={f.climbers} onChange={(e) => set('climbers', Number(e.target.value))} aria-invalid={!!errors.climbers} />
                          {errors.climbers && <span className="mt-1.5 block text-xs text-sun-300">{errors.climbers}</span>}
                        </Field>
                        <fieldset>
                          <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-snow-100/50">Climb style</legend>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <Pill on={f.style === 'private'} onClick={() => set('style', 'private')}>
                              Private climb<span className="block text-xs text-snow-100/50">Just your group, your dates</span>
                            </Pill>
                            <Pill on={f.style === 'group'} onClick={() => set('style', 'group')}>
                              Join a group<span className="block text-xs text-snow-100/50">Fixed departure, shared costs</span>
                            </Pill>
                          </div>
                        </fieldset>
                        <fieldset>
                          <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-snow-100/50">Comfort level</legend>
                          <div className="grid gap-2 sm:grid-cols-3">
                            {TIERS.map((t) => (
                              <Pill key={t.id} on={f.tier === t.id} onClick={() => set('tier', t.id)}>
                                {t.label}
                                <span className="block text-xs text-snow-100/50">{t.desc}</span>
                              </Pill>
                            ))}
                          </div>
                        </fieldset>
                        <Field label="Altitude experience">
                          <select className={input} value={f.experience} onChange={(e) => set('experience', e.target.value)}>
                            <option value="none">Never above 3,000 m</option>
                            <option value="some">Some high-altitude trekking</option>
                            <option value="high">Experienced above 4,500 m</option>
                          </select>
                        </Field>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <fieldset>
                          <legend className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-snow-100/50">Add to your trip</legend>
                          <div className="space-y-2">
                            {ADDONS.map((a) => {
                              const on = f.addons.includes(a.id)
                              return (
                                <label key={a.id} className={`flex cursor-pointer items-center justify-between gap-4 border px-4 py-3 text-sm ${on ? 'border-sun-400 bg-sun-400/10' : 'border-snow-100/15'}`}>
                                  <span className="flex items-center gap-3 text-snow-100/85">
                                    <input
                                      type="checkbox"
                                      checked={on}
                                      onChange={() => set('addons', on ? f.addons.filter((x) => x !== a.id) : [...f.addons, a.id])}
                                      className="accent-sun-400"
                                    />
                                    {a.label}
                                  </span>
                                  <span className="text-xs tabular-nums text-snow-100/45">
                                    +${a.pp[0].toLocaleString('en-US')} to {a.pp[1].toLocaleString('en-US')}
                                  </span>
                                </label>
                              )
                            })}
                          </div>
                        </fieldset>
                        <Field label="Anything else we should know?">
                          <textarea rows={4} className={input} value={f.message} onChange={(e) => set('message', e.target.value)} placeholder="Dietary needs, celebrations, questions about the route…" />
                        </Field>
                      </>
                    )}

                    {step === 3 && (
                      <>
                        <div className="grid gap-6 sm:grid-cols-2">
                          <Field label="Full name">
                            <input className={input} autoComplete="name" value={f.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} />
                            {errors.name && <span className="mt-1.5 block text-xs text-sun-300">{errors.name}</span>}
                          </Field>
                          <Field label="Email">
                            <input type="email" className={input} autoComplete="email" value={f.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} />
                            {errors.email && <span className="mt-1.5 block text-xs text-sun-300">{errors.email}</span>}
                          </Field>
                          <Field label="Country of residence">
                            <input className={input} autoComplete="country-name" value={f.country} onChange={(e) => set('country', e.target.value)} />
                          </Field>
                          <Field label="Phone / WhatsApp (optional)">
                            <input type="tel" className={input} autoComplete="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} />
                          </Field>
                        </div>
                        <label className="flex items-start gap-3 text-sm text-snow-100/75">
                          <input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-1 accent-sun-400" aria-invalid={!!errors.consent} />
                          I agree that my request may be shared with up to three licensed operators so they can send me quotes.
                        </label>
                        {errors.consent && <span className="block text-xs text-sun-300">{errors.consent}</span>}
                        {status === 'error' && (
                          <p className="border border-sun-400/40 p-3 text-sm text-sun-300">
                            Sorry, we could not send your request. Please try again, or email us at{' '}
                            <a className="underline" href={`mailto:${SITE.contactEmail}`}>
                              {SITE.contactEmail}
                            </a>
                            .
                          </p>
                        )}
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-10 flex items-center justify-between gap-4 border-t border-snow-100/10 pt-6">
                  <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} className={`btn-ghost ${step === 0 ? 'invisible' : ''}`}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button type="submit" className="btn-primary" disabled={status === 'sending'}>
                    {step < STEPS.length - 1 ? (
                      <>
                        Continue <ArrowRight size={16} />
                      </>
                    ) : status === 'sending' ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Sending
                      </>
                    ) : (
                      <>
                        Send my request <Mail size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-snow-100/10 bg-ink-850 lg:sticky lg:top-28">
              <div className="border-b border-snow-100/10 p-7">
                <p className="eyebrow">Your trip</p>
                <h2 className="mt-3 text-3xl text-snow-50">{route ? route.name : 'Route to be advised'}</h2>
                <p className="mt-2 text-sm text-snow-100/55">
                  {f.days} days · {f.climbers} {f.climbers === 1 ? 'climber' : 'climbers'} · {f.style === 'private' ? 'Private' : 'Group'} · {TIERS.find((t) => t.id === f.tier)!.label}
                </p>
                {route && <span className="mt-4 block h-1 w-12" style={{ background: route.color }} />}
              </div>
              <div className="p-7">
                <p className="text-[11px] uppercase tracking-[0.16em] text-snow-100/45">Indicative price per person</p>
                <p className="mt-2 font-display text-4xl font-light tabular-nums text-snow-50">
                  ${lo.toLocaleString('en-US')} <span className="text-snow-100/40">to</span> ${hi.toLocaleString('en-US')}
                </p>
                <p className="mt-4 text-xs leading-relaxed text-snow-100/45">
                  A rough guide, including typical park fees, crew, meals and camping equipment. It is not an offer: operators will quote exact prices. Excludes flights, visas, insurance and tips.
                </p>
                <ul className="mt-6 space-y-2 border-t border-snow-100/10 pt-6 text-sm text-snow-100/70">
                  {['Free and no obligation', 'Licensed operators only', 'Your details are never sold'].map((x) => (
                    <li key={x} className="flex items-center gap-2.5">
                      <Check size={15} className="text-forest-400" /> {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
