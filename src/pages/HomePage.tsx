import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Compass, Mountain, MousePointer2, ShieldCheck, Tent, Thermometer } from 'lucide-react'
import Mountain3D from '../components/three/Mountain3D'
import TopoMap from '../components/viz/TopoMap'
import RouteFinder from '../components/routes/RouteFinder'
import RouteCard from '../components/routes/RouteCard'
import Reveal from '../components/ui/Reveal'
import SectionHeading from '../components/ui/SectionHeading'
import Dots from '../components/ui/Dots'
import { ROUTES } from '../data/routes'
import { ZONES } from '../data/places'
import { Seo } from '../seo/head'
import { SITE } from '../config/site'

const ORDER = ['lemosho', 'machame', 'northern-circuit', 'marangu', 'rongai', 'umbwe', 'shira']
const ORDERED = ORDER.map((s) => ROUTES.find((r) => r.slug === s)!)

function Hero() {
  const [active, setActive] = useState<string | null>(null)
  const [touch, setTouch] = useState(false)
  const [wide, setWide] = useState(true)
  const navigate = useNavigate()
  useEffect(() => {
    setTouch(window.matchMedia('(pointer: coarse)').matches)
    setWide(window.matchMedia('(min-width: 768px)').matches)
  }, [])
  const route = ROUTES.find((r) => r.slug === active)

  return (
    <section className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink-950" aria-label="Interactive 3D model of Mount Kilimanjaro">
      <Mountain3D
        className="absolute inset-0"
        routes={ROUTES}
        activeSlug={active}
        autoRotate
        intro
        showPeakLabels={!active && wide}
        enableZoom={false}
        interactive={!touch}
        viewOffset={0.2}
        onSelectRoute={(s) => setActive((a) => (a === s ? null : s))}
      />
      {/* legibility gradients */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-950/80 via-ink-950/25 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-900 via-ink-900/60 to-transparent" />

      <div className="pointer-events-none relative z-10 flex h-full flex-col">
        <div className="container-x flex flex-1 items-end pb-8 pt-20 lg:items-center lg:pb-0">
          <div className="max-w-xl">
            <p className="eyebrow rise">Mount Kilimanjaro · Tanzania · 5,895 m</p>
            <h1 className="rise rise-1 mt-5 text-[2.75rem] leading-[1.02] font-light text-snow-50 sm:text-6xl lg:text-[4.6rem]">
              Your Journey to the Roof of Africa <em className="font-normal text-sun-300 not-italic">Starts Here.</em>
            </h1>
            <p className="rise rise-2 mt-6 max-w-md text-[17px] leading-relaxed text-snow-100/75">
              Explore every Kilimanjaro climbing route, discover what awaits at each camp, and find the way to the summit that suits you.
            </p>
            <div className="rise rise-3 pointer-events-auto mt-9 flex flex-wrap gap-3">
              <Link to="/routes" className="btn-primary">
                Explore the routes <ArrowRight size={16} />
              </Link>
              <Link to="/quote" className="btn-ghost backdrop-blur-sm">
                Get a climbing quote
              </Link>
            </div>
          </div>
        </div>

        {/* route selector */}
        <div className="container-x pointer-events-auto pb-8 lg:pb-10">
          <AnimatePresence>
            {route && (
              <motion.div
                key={route.slug}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="mb-4 max-w-md border border-snow-100/10 bg-ink-950/80 p-5 backdrop-blur-md"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-2xl text-snow-50">{route.name}</h2>
                  <span className="text-xs text-snow-100/50">{route.dayRange}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-snow-100/70">{route.tagline}</p>
                <div className="mt-4 flex items-center justify-between">
                  <Dots value={route.difficulty} color={route.color} label="Difficulty" />
                  <button type="button" onClick={() => navigate(`/routes/${route.slug}`)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-sun-300 hover:text-sun-400">
                    Climb it in 3D <ArrowRight size={15} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="rise rise-4 flex items-end justify-between gap-6">
            <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Highlight a route on the 3D mountain">
              {ORDERED.map((r) => (
                <button
                  key={r.slug}
                  type="button"
                  aria-pressed={active === r.slug}
                  onClick={() => setActive((a) => (a === r.slug ? null : r.slug))}
                  className={`flex shrink-0 items-center gap-2 border px-3 py-2 text-[13px] backdrop-blur-sm transition-colors ${
                    active === r.slug ? 'border-snow-100/50 bg-snow-100/10 text-snow-50' : 'border-snow-100/12 bg-ink-950/40 text-snow-100/70 hover:text-snow-50'
                  }`}
                >
                  <span className="h-2 w-2" style={{ background: r.color }} />
                  {r.name.replace(' Route', '')}
                </button>
              ))}
            </div>
            <p className="hidden shrink-0 items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-snow-100/45 lg:flex">
              <MousePointer2 size={13} /> Drag to orbit · click a trail
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Facts() {
  const facts = [
    { k: '5,895 m', v: 'Uhuru Peak, the highest point in Africa' },
    { k: '7', v: 'established routes to the summit' },
    { k: '5', v: 'climate zones, from rainforest to glacier' },
    { k: '0', v: 'technical climbing skills required' },
  ]
  return (
    <section className="border-b border-snow-100/10 bg-ink-900">
      <div className="container-x grid grid-cols-2 gap-y-10 py-14 lg:grid-cols-4">
        {facts.map((f, i) => (
          <Reveal key={f.k} delay={i * 80} className="border-l border-snow-100/10 pl-5">
            <div className="font-display text-4xl font-light text-snow-50 sm:text-5xl">{f.k}</div>
            <p className="mt-2 max-w-[14rem] text-sm text-snow-100/55">{f.v}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function RoutesMapSection() {
  const [hover, setHover] = useState<string | null>(null)
  const navigate = useNavigate()
  return (
    <section className="py-24 lg:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="Seven ways up" title={<>Every route, <em className="text-sun-300 not-italic">mapped</em> on the mountain.</>}>
          Each route has its own character: where it starts, how fast it gains height, how busy it is and what you see along the way. Hover a trail to trace it, or open any route to climb it in 3D, day by day.
        </SectionHeading>
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <TopoMap routes={ROUTES} activeSlug={hover} onHover={setHover} onSelect={(s) => navigate(`/routes/${s}`)} className="border border-snow-100/10" />
          </Reveal>
          <div className="lg:col-span-4">
            <ul className="divide-y divide-snow-100/10 border-y border-snow-100/10">
              {ORDERED.map((r) => (
                <li key={r.slug}>
                  <Link
                    to={`/routes/${r.slug}`}
                    onMouseEnter={() => setHover(r.slug)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(r.slug)}
                    onBlur={() => setHover(null)}
                    className={`group flex items-center justify-between gap-4 py-4 transition-colors ${hover === r.slug ? 'text-snow-50' : 'text-snow-100/75'}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="h-3 w-3" style={{ background: r.color }} />
                      <span className="font-display text-xl">{r.name}</span>
                    </span>
                    <span className="text-xs tabular-nums text-snow-100/45">
                      {r.dayRange.replace(' days', ' d')} · {r.distanceKm} km
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/compare" className="btn-ghost mt-6 w-full">
              Compare all routes side by side
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function Zones() {
  const zones = [...ZONES].reverse()
  return (
    <section className="paper grain py-24 lg:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading dark={false} eyebrow="From equator to arctic" title="Five worlds in a single climb.">
              Walking from the gate to the summit is like travelling from the equator to Antarctica in under a week. Every few hundred metres the plants, temperature and air change around you.
            </SectionHeading>
          </div>
        </div>
        <ol className="lg:col-span-7">
          {zones.map((z, i) => (
            <Reveal as="li" key={z.id} delay={i * 60} className="grid grid-cols-[6px_1fr] gap-6 border-t border-ink-900/10 py-8 first:border-t-0 sm:grid-cols-[6px_9rem_1fr]">
              <span className="h-full w-1.5" style={{ background: z.color }} />
              <div className="text-sm tabular-nums text-ink-700/70">
                {z.from.toLocaleString('en-US')} to {z.to.toLocaleString('en-US')} m
                <div className="mt-1 flex items-center gap-1.5 text-xs">
                  <Thermometer size={13} /> {z.temp}
                </div>
              </div>
              <div className="col-start-2 sm:col-start-3">
                <h3 className="text-2xl text-ink-900">{z.name}</h3>
                <p className="mt-2 leading-relaxed text-ink-700">{z.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Finder() {
  return (
    <section className="py-24 lg:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="Route finder" title="Not sure which route is right for you?">
          Answer four quick questions. The suggestion updates as you go and explains its reasoning.
        </SectionHeading>
        <Reveal className="mt-12">
          <RouteFinder />
        </Reveal>
      </div>
    </section>
  )
}

function SuccessByDays() {
  const data = [
    { d: '5 days', v: 55 },
    { d: '6 days', v: 70 },
    { d: '7 days', v: 82 },
    { d: '8 days', v: 90 },
    { d: '9 days', v: 94 },
  ]
  return (
    <section className="border-y border-snow-100/10 bg-ink-950 py-24 lg:py-32">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        <SectionHeading eyebrow="Acclimatisation" title="More days on the mountain, more people at the top.">
          Altitude, not fitness, is the main reason climbers turn back. Each extra day lets your body make more red blood cells and adjust to thinner air. That is why longer routes with a climb-high, sleep-low profile have markedly higher summit rates.
        </SectionHeading>
        <Reveal>
          <figure>
            <div className="space-y-4">
              {data.map((r) => (
                <div key={r.d} className="grid grid-cols-[5rem_1fr_3rem] items-center gap-4">
                  <span className="text-sm text-snow-100/60">{r.d}</span>
                  <div className="h-8 bg-snow-100/5">
                    <div className="flex h-full items-center bg-gradient-to-r from-forest-600 to-forest-400" style={{ width: `${r.v}%` }} />
                  </div>
                  <span className="text-right font-display text-xl tabular-nums text-snow-50">{r.v}%</span>
                </div>
              ))}
            </div>
            <figcaption className="mt-5 text-xs text-snow-100/45">
              Approximate summit success by itinerary length, all routes. Industry estimates; actual rates vary by operator, season and group.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  )
}

function AllRoutes() {
  return (
    <section className="py-24 lg:py-32">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="The routes" title="Choose your line to the summit." />
          <Link to="/routes" className="btn-ghost">
            View all routes <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-12 grid gap-px bg-snow-100/10 sm:grid-cols-2 lg:grid-cols-3">
          {ORDERED.slice(0, 6).map((r, i) => (
            <Reveal key={r.slug} delay={(i % 3) * 80} className="bg-ink-900">
              <RouteCard route={r} index={i} />
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-xs text-snow-100/40">* Estimated summit success for the recommended itinerary length.</p>
      </div>
    </section>
  )
}

function Trust() {
  const items = [
    { icon: Compass, t: 'Independent route data', d: 'Altitudes, distances and day-by-day itineraries for all seven routes, shown visually rather than buried in text.' },
    { icon: ShieldCheck, t: 'Ethical operator checklist', d: 'What to ask before you book: licensing, guide training, emergency oxygen, porter welfare and transparent park fees.' },
    { icon: Tent, t: 'One request, tailored quotes', d: 'Tell us your dates, route and group once. We pass it on to suitable licensed operators.' },
  ]
  return (
    <section className="paper py-24 lg:py-28">
      <div className="container-x grid gap-12 md:grid-cols-3">
        {items.map(({ icon: Icon, t, d }, i) => (
          <Reveal key={t} delay={i * 80}>
            <Icon className="text-forest-600" size={28} strokeWidth={1.4} />
            <h3 className="mt-5 text-2xl text-ink-900">{t}</h3>
            <p className="mt-3 leading-relaxed text-ink-700">{d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Cta() {
  return (
    <section className="relative overflow-hidden py-28 lg:py-36">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_120%,rgba(217,150,58,0.28),transparent_60%)]" />
      <div className="container-x relative text-center">
        <Mountain className="mx-auto text-sun-400" size={30} strokeWidth={1.3} />
        <h2 className="mx-auto mt-6 max-w-3xl text-5xl leading-[1.05] font-light text-snow-50 sm:text-6xl">Ready to stand on the Roof of Africa?</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-snow-100/65">
          Tell us when you want to climb and which route you are considering. You will receive tailored, no-obligation quotes.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/quote" className="btn-primary">
            Request a climbing quote <ArrowRight size={16} />
          </Link>
          <Link to="/climbing-guide" className="btn-ghost">
            Read the climbing guide
          </Link>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <>
      <Seo
        title={SITE.name}
        description="Explore every Mount Kilimanjaro climbing route in interactive 3D. Compare Lemosho, Machame, Marangu, Rongai, Northern Circuit, Umbwe and Shira, then request a climbing quote."
        path="/"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE.name,
            url: SITE.url,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'TouristAttraction',
            name: 'Mount Kilimanjaro',
            description: 'The highest mountain in Africa (5,895 m) and the world’s tallest free-standing mountain, in Kilimanjaro National Park, Tanzania.',
            geo: { '@type': 'GeoCoordinates', latitude: -3.0674, longitude: 37.3556, elevation: 5895 },
            address: { '@type': 'PostalAddress', addressCountry: 'TZ', addressRegion: 'Kilimanjaro' },
            isAccessibleForFree: false,
          },
        ]}
      />
      <Hero />
      <Facts />
      <RoutesMapSection />
      <Zones />
      <Finder />
      <SuccessByDays />
      <AllRoutes />
      <Trust />
      <Cta />
    </>
  )
}
