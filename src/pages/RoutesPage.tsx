import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight } from 'lucide-react'
import TopoMap from '../components/viz/TopoMap'
import RouteCard from '../components/routes/RouteCard'
import Reveal from '../components/ui/Reveal'
import Dots from '../components/ui/Dots'
import PageHeader from '../components/ui/PageHeader'
import { ROUTES } from '../data/routes'
import { breadcrumbs, Seo, absoluteUrl } from '../seo/head'

export default function RoutesPage() {
  const [hover, setHover] = useState<string | null>(null)
  const navigate = useNavigate()
  const shown = ROUTES.find((r) => r.slug === hover)

  return (
    <>
      <Seo
        title="Kilimanjaro Climbing Routes: All 7 Routes Explained"
        description="Every Kilimanjaro route on an interactive map: Lemosho, Machame, Northern Circuit, Marangu, Rongai, Umbwe and Shira. Days, distance, difficulty and success rates."
        path="/routes"
        jsonLd={[
          breadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Routes', path: '/routes' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: ROUTES.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: absoluteUrl(`/routes/${r.slug}`) })),
          },
        ]}
      />
      <PageHeader eyebrow="Climbing routes" title="Seven routes to Uhuru Peak.">
        Kilimanjaro&rsquo;s routes start from gates on every side of the mountain and converge on the summit cone. They differ in length, scenery, crowding and above all in how well they help you acclimatise.
      </PageHeader>

      <section className="pb-20">
        <div className="container-x grid gap-8 lg:grid-cols-12">
          <div className="relative lg:col-span-8">
            <TopoMap routes={ROUTES} activeSlug={hover} onHover={setHover} onSelect={(s) => navigate(`/routes/${s}`)} showCampsFor={shown ?? null} className="border border-snow-100/10" />
          </div>
          <aside className="lg:col-span-4">
            <div className="border border-snow-100/10 bg-ink-850 p-6 lg:sticky lg:top-28" aria-live="polite">
              {shown ? (
                <>
                  <span className="block h-1 w-12" style={{ background: shown.color }} />
                  <h2 className="mt-5 text-3xl text-snow-50">{shown.name}</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-snow-100/70">{shown.summary}</p>
                  <dl className="mt-6 space-y-3 text-sm">
                    {[
                      ['Duration', shown.dayRange],
                      ['Distance', `${shown.distanceKm} km`],
                      ['Approach', shown.approach],
                      ['Sleeping', shown.accommodation],
                      ['Descent', `${shown.descent} route`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between border-b border-snow-100/5 pb-2">
                        <dt className="text-snow-100/50">{k}</dt>
                        <dd className="text-snow-50">{v}</dd>
                      </div>
                    ))}
                    <div className="flex items-center justify-between pt-1">
                      <dt className="text-snow-100/50">Difficulty</dt>
                      <dd>
                        <Dots value={shown.difficulty} color={shown.color} label="Difficulty" />
                      </dd>
                    </div>
                  </dl>
                </>
              ) : (
                <>
                  <p className="eyebrow">How to read the map</p>
                  <p className="mt-4 text-[15px] leading-relaxed text-snow-100/70">
                    Contour lines are drawn every 200 m from our terrain model. The dashed ring is Kibo&rsquo;s crater; Uhuru Peak sits on its southern rim. Hover or tap a trail to see its camps and key facts, and click to open the full 3D route explorer.
                  </p>
                  <p className="mt-4 text-[15px] leading-relaxed text-snow-100/70">
                    Most southern routes (Lemosho, Machame, Shira and Umbwe) merge on the Southern Circuit and descend via Mweka. Rongai and Marangu reach the summit via Gilman&rsquo;s Point from Kibo Hut.
                  </p>
                </>
              )}
            </div>
          </aside>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-x">
          <div className="grid gap-px bg-snow-100/10 sm:grid-cols-2 lg:grid-cols-3">
            {ROUTES.map((r, i) => (
              <Reveal key={r.slug} delay={(i % 3) * 80} className="bg-ink-900">
                <RouteCard route={r} index={i} />
              </Reveal>
            ))}
            <div className="flex flex-col justify-between bg-forest-800 p-7 sm:col-span-1 lg:col-span-2">
              <div>
                <p className="eyebrow">Still deciding?</p>
                <h2 className="mt-3 text-3xl text-snow-50">Compare every route side by side.</h2>
              </div>
              <Link to="/compare" className="btn-primary mt-8 self-start">
                Open the comparison <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <p className="mt-4 text-xs text-snow-100/40">* Estimated summit success for the recommended itinerary length; varies by operator and season.</p>
        </div>
      </section>
    </>
  )
}
