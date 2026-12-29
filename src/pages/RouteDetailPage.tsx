import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowRight, Check, Clock, Footprints, Minus, Mountain, Plus } from 'lucide-react'
import ClimbExplorer from '../components/routes/ClimbExplorer'
import RouteCard from '../components/routes/RouteCard'
import Reveal from '../components/ui/Reveal'
import Dots from '../components/ui/Dots'
import NotFoundPage from './NotFoundPage'
import { getRoute, ROUTES } from '../data/routes'
import { place, zoneFor } from '../data/places'
import { breadcrumbs, Seo } from '../seo/head'

export default function RouteDetailPage() {
  const { slug = '' } = useParams()
  const route = getRoute(slug)
  const [jump, setJump] = useState<{ day: number; nonce: number } | null>(null)
  if (!route) return <NotFoundPage />

  const others = ROUTES.filter((r) => r.slug !== route.slug).slice(0, 3)
  const start = place(route.itinerary[0].path[0])
  const stats = [
    { k: 'Duration', v: route.dayRange },
    { k: 'Distance', v: `${route.distanceKm} km` },
    { k: 'Start', v: `${start.name.split(' (')[0]} · ${start.alt.toLocaleString('en-US')} m` },
    { k: 'Sleeping', v: route.accommodation },
    { k: 'Success*', v: `~${route.successRate}%` },
  ]

  return (
    <>
      <Seo
        title={`${route.name}: ${route.dayRange} Itinerary, Map & Elevation Profile`}
        description={`${route.summary} Day-by-day itinerary, 3D route explorer and elevation profile.`.slice(0, 300)}
        path={`/routes/${route.slug}`}
        type="article"
        jsonLd={[
          breadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Routes', path: '/routes' },
            { name: route.name, path: `/routes/${route.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'TouristTrip',
            name: `${route.name}, Mount Kilimanjaro`,
            description: route.summary,
            touristType: route.bestFor,
            itinerary: {
              '@type': 'ItemList',
              numberOfItems: route.itinerary.length,
              itemListElement: route.itinerary.map((d) => ({
                '@type': 'ListItem',
                position: d.day,
                item: {
                  '@type': 'TouristAttraction',
                  name: place(d.path[d.path.length - 1]).name,
                  description: `Day ${d.day}: ${d.title}. ${d.distanceKm} km, ${d.hours}.`,
                },
              })),
            },
          },
        ]}
      />

      <header className="relative overflow-hidden pb-10 pt-28 lg:pt-36">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: `radial-gradient(ellipse at 90% -20%, ${route.color}33, transparent 55%)` }} />
        <div className="container-x relative">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-snow-100/45">
            <ol className="flex gap-2">
              <li><Link to="/" className="hover:text-snow-100">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/routes" className="hover:text-snow-100">Routes</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-snow-100/75">{route.name}</li>
            </ol>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-3xl">
              <p className="eyebrow rise" style={{ color: route.color }}>{route.nickname}</p>
              <h1 className="rise rise-1 mt-3 text-5xl leading-none font-light text-snow-50 sm:text-7xl">{route.name}</h1>
              <p className="rise rise-2 mt-5 max-w-2xl text-lg leading-relaxed text-snow-100/70">{route.tagline}</p>
            </div>
            <Link to={`/quote?route=${route.slug}`} className="btn-primary rise rise-3">
              Get a quote for this route <ArrowRight size={16} />
            </Link>
          </div>
          <dl className="rise rise-3 mt-10 grid grid-cols-2 gap-px border border-snow-100/10 bg-snow-100/10 sm:grid-cols-3 lg:grid-cols-6">
            {stats.map((s) => (
              <div key={s.k} className="bg-ink-900 p-4">
                <dt className="text-[10px] uppercase tracking-[0.18em] text-snow-100/45">{s.k}</dt>
                <dd className="mt-1.5 text-[15px] text-snow-50">{s.v}</dd>
              </div>
            ))}
            <div className="bg-ink-900 p-4">
              <dt className="text-[10px] uppercase tracking-[0.18em] text-snow-100/45">Difficulty</dt>
              <dd className="mt-2.5">
                <Dots value={route.difficulty} color={route.color} label="Difficulty" />
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <section aria-label="3D climb explorer" id="explorer" className="scroll-mt-24 pb-20">
        <div className="container-x">
          <ClimbExplorer route={route} jumpTo={jump} />
          <p className="mt-3 text-xs text-snow-100/40">
            Press play to follow the climb, or drag the mountain to look around. Terrain is a stylised model; camp positions and altitudes are approximate.
          </p>
        </div>
      </section>

      <section className="paper py-20 lg:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow !text-earth-700">About the route</p>
            <h2 className="mt-4 text-4xl font-light text-ink-900 sm:text-5xl">What to expect on the {route.name.replace(' Route', '')}</h2>
            <div className="prose-k mt-8 text-[17px]">
              {route.intro.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
          <div className="space-y-10 lg:col-span-5">
            <div>
              <h3 className="text-xl text-ink-900">Highlights</h3>
              <ul className="mt-4 grid gap-2">
                {route.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 border-b border-ink-900/10 pb-2 text-ink-700">
                    <Mountain size={16} className="mt-1 shrink-0 text-forest-600" /> {h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="text-xl text-ink-900">Pros</h3>
                <ul className="mt-4 space-y-2.5 text-[15px] text-ink-700">
                  {route.pros.map((p) => (
                    <li key={p} className="flex gap-2.5"><Plus size={16} className="mt-1 shrink-0 text-forest-600" /> {p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xl text-ink-900">Cons</h3>
                <ul className="mt-4 space-y-2.5 text-[15px] text-ink-700">
                  {route.cons.map((p) => (
                    <li key={p} className="flex gap-2.5"><Minus size={16} className="mt-1 shrink-0 text-earth-700" /> {p}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="bg-ink-900 p-6 text-snow-100">
              <h3 className="text-xl text-snow-50">Best for</h3>
              <ul className="mt-4 space-y-2 text-[15px]">
                {route.bestFor.map((b) => (
                  <li key={b} className="flex gap-2.5"><Check size={16} className="mt-1 shrink-0 text-sun-400" /> {b}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container-x">
          <p className="eyebrow">Itinerary</p>
          <h2 className="mt-4 text-4xl font-light text-snow-50 sm:text-5xl">Day by day, camp by camp.</h2>
          <ol className="mt-12 border-t border-snow-100/10">
            {route.itinerary.map((d) => {
              const end = place(d.path[d.path.length - 1])
              const high = Math.max(...d.path.map((id) => place(id).alt))
              const z = zoneFor(end.alt)
              return (
                <Reveal as="li" key={d.day} className="grid gap-4 border-b border-snow-100/10 py-8 md:grid-cols-12 md:gap-8">
                  <div className="md:col-span-2">
                    <span className="font-display text-5xl font-light tabular-nums" style={{ color: route.color }}>
                      {String(d.day).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="md:col-span-6">
                    <h3 className="text-2xl text-snow-50">{d.title}</h3>
                    <p className="mt-3 leading-relaxed text-snow-100/70">{d.description}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setJump({ day: d.day, nonce: Date.now() })
                        document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' })
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sun-300 hover:text-sun-400"
                    >
                      Watch day {d.day} in 3D <ArrowRight size={14} />
                    </button>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:col-span-4">
                    <div>
                      <dt className="text-snow-100/45">Sleep at</dt>
                      <dd className="text-snow-50">{d.day === route.itinerary.length ? 'Hotel' : `${end.alt.toLocaleString('en-US')} m`}</dd>
                    </div>
                    <div>
                      <dt className="text-snow-100/45">Highest point</dt>
                      <dd className="text-snow-50">{high.toLocaleString('en-US')} m</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-snow-100/45"><Footprints size={13} /> Distance</dt>
                      <dd className="text-snow-50">{d.distanceKm} km</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-snow-100/45"><Clock size={13} /> Walking</dt>
                      <dd className="text-snow-50">{d.hours}</dd>
                    </div>
                    <div className="col-span-2 flex items-center gap-2 text-snow-100/55">
                      <span className="h-2 w-2" style={{ background: z.color }} /> {z.name}
                    </div>
                  </dl>
                </Reveal>
              )
            })}
          </ol>
          <p className="mt-4 text-xs text-snow-100/40">
            * Success rate is an industry estimate for the recommended itinerary. Distances and walking times are typical values and vary with conditions and pace.
          </p>
        </div>
      </section>

      <section className="border-t border-snow-100/10 bg-forest-900 py-20">
        <div className="container-x flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-light text-snow-50">Climb the {route.name.replace(' Route', '')} with a licensed operator.</h2>
            <p className="mt-4 text-snow-100/70">Send one request with your dates and group size and receive tailored, no-obligation quotes.</p>
          </div>
          <Link to={`/quote?route=${route.slug}`} className="btn-primary">
            Request a quote <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="py-20">
        <div className="container-x">
          <h2 className="text-3xl font-light text-snow-50">Other routes to consider</h2>
          <div className="mt-8 grid gap-px bg-snow-100/10 md:grid-cols-3">
            {others.map((r) => (
              <div key={r.slug} className="bg-ink-900">
                <RouteCard route={r} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
