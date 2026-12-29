import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AlertTriangle, ArrowRight, Check, HeartPulse, Sun, Users } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import { ZONES } from '../data/places'
import { breadcrumbs, Seo } from '../seo/head'

const MONTHS = [
  { m: 'Jan', rain: 3, rating: 4, note: 'Warm and mostly dry. Good visibility.' },
  { m: 'Feb', rain: 3, rating: 4, note: 'Warm, clear mornings. Popular.' },
  { m: 'Mar', rain: 6, rating: 2, note: 'Long rains begin late in the month.' },
  { m: 'Apr', rain: 10, rating: 1, note: 'Wettest month. Muddy forest, few climbers.' },
  { m: 'May', rain: 7, rating: 1, note: 'Rain easing; snow possible higher up.' },
  { m: 'Jun', rain: 2, rating: 4, note: 'Dry season starts. Cold nights.' },
  { m: 'Jul', rain: 1.5, rating: 5, note: 'Dry, clear and busy.' },
  { m: 'Aug', rain: 1.5, rating: 5, note: 'Peak season. Book early.' },
  { m: 'Sep', rain: 1, rating: 5, note: 'Driest month, excellent conditions.' },
  { m: 'Oct', rain: 2.5, rating: 4, note: 'Warm, dry and quieter.' },
  { m: 'Nov', rain: 5, rating: 2, note: 'Short rains, mostly afternoon showers.' },
  { m: 'Dec', rain: 4, rating: 3, note: 'Improving; busy over the holidays.' },
]

const PACKING: { group: string; items: string[] }[] = [
  { group: 'Clothing layers', items: ['Moisture-wicking base layers (top & bottom)', 'Fleece or synthetic mid layer', 'Insulated down jacket', 'Waterproof shell jacket & trousers', 'Trekking trousers (2 pairs)', 'Warm hat, sun hat & buff', 'Liner gloves + insulated mittens'] },
  { group: 'Footwear', items: ['Broken-in waterproof hiking boots', 'Camp shoes or sandals', 'Wool hiking socks (4 to 5 pairs)', 'Gaiters'] },
  { group: 'Sleeping', items: ['Sleeping bag rated to -10°C or colder', 'Sleeping bag liner', 'Inflatable pillow'] },
  { group: 'Gear', items: ['Daypack, 30 to 35 litres, with rain cover', 'Trekking poles', 'Headlamp + spare batteries', '3 litres of water capacity (bottles or bladder)', 'Insulated bottle cover for summit night', 'Category 3 to 4 sunglasses'] },
  { group: 'Health', items: ['Personal medication & first-aid basics', 'High-SPF sunscreen and lip balm', 'Water purification tablets', 'Hand sanitiser & wet wipes', 'Altitude medication, if prescribed by your doctor'] },
  { group: 'Documents', items: ['Passport & visa', 'Travel insurance covering trekking up to 6,000 m', 'Yellow fever certificate, if required', 'Cash in USD for tips'] },
]

function Months() {
  const [sel, setSel] = useState(8)
  const max = 10
  return (
    <div>
      <div className="grid grid-cols-12 items-end gap-1.5 sm:gap-3" role="group" aria-label="Climbing conditions by month">
        {MONTHS.map((m, i) => (
          <button key={m.m} type="button" onClick={() => setSel(i)} aria-pressed={sel === i} className="group flex flex-col items-center gap-2">
            <div className="relative flex h-44 w-full items-end bg-snow-100/[0.04]">
              <div
                className="w-full transition-all duration-500"
                style={{
                  height: `${(m.rain / max) * 100}%`,
                  background: sel === i ? '#e5ad55' : m.rating >= 4 ? '#5f8a6b' : m.rating >= 3 ? '#a08a4a' : '#6b5137',
                }}
              />
            </div>
            <span className={`text-[11px] uppercase tracking-wider ${sel === i ? 'text-sun-300' : 'text-snow-100/50 group-hover:text-snow-100'}`}>{m.m}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-snow-100/10 pt-5" aria-live="polite">
        <p className="text-snow-100/80">
          <span className="font-display text-2xl text-snow-50">{MONTHS[sel].m}</span>
          <span className="ml-3">{MONTHS[sel].note}</span>
        </p>
        <p className="text-sm text-snow-100/50">
          Conditions: <span className="text-sun-300">{'●'.repeat(MONTHS[sel].rating)}</span>
          <span className="text-snow-100/20">{'●'.repeat(5 - MONTHS[sel].rating)}</span>
        </p>
      </div>
      <p className="mt-3 text-xs text-snow-100/40">Bar height shows relative rainfall on the mountain&rsquo;s southern slopes. Green bars mark the main climbing seasons.</p>
    </div>
  )
}

function Packing() {
  const total = PACKING.reduce((s, g) => s + g.items.length, 0)
  const [done, setDone] = useState<Set<string>>(new Set())
  useEffect(() => {
    try {
      const raw = localStorage.getItem('kili-packing')
      if (raw) setDone(new Set(JSON.parse(raw)))
    } catch {
      /* ignore */
    }
  }, [])
  const toggle = (k: string) =>
    setDone((d) => {
      const n = new Set(d)
      if (n.has(k)) n.delete(k)
      else n.add(k)
      try {
        localStorage.setItem('kili-packing', JSON.stringify([...n]))
      } catch {
        /* ignore */
      }
      return n
    })

  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        <div className="h-1.5 flex-1 bg-ink-900/10">
          <div className="h-full bg-forest-600 transition-all duration-500" style={{ width: `${(done.size / total) * 100}%` }} />
        </div>
        <span className="text-sm tabular-nums text-ink-700">
          {done.size} / {total} packed
        </span>
      </div>
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {PACKING.map((g) => (
          <fieldset key={g.group}>
            <legend className="mb-3 font-display text-xl text-ink-900">{g.group}</legend>
            <ul className="space-y-1">
              {g.items.map((it) => {
                const k = `${g.group}:${it}`
                const on = done.has(k)
                return (
                  <li key={it}>
                    <label className="flex cursor-pointer items-start gap-3 py-1.5 text-[15px] text-ink-700">
                      <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggle(k)} />
                      <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-sun-500 ${on ? 'border-forest-600 bg-forest-600 text-snow-50' : 'border-ink-900/30'}`}>
                        {on && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className={on ? 'text-ink-700/50 line-through' : ''}>{it}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </fieldset>
        ))}
      </div>
      <p className="mt-8 text-xs text-ink-700/60">Your progress is saved in this browser only.</p>
    </div>
  )
}

export default function GuidePage() {
  return (
    <>
      <Seo
        title="Kilimanjaro Climbing Guide: Best Time, Altitude, Training & Packing"
        description="Everything to know before climbing Kilimanjaro: the best months to climb, climate zones, altitude sickness, training, an interactive packing list and typical costs."
        path="/climbing-guide"
        type="article"
        jsonLd={[
          breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Climbing guide', path: '/climbing-guide' }]),
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: 'Kilimanjaro Climbing Guide',
            about: { '@type': 'Mountain', name: 'Mount Kilimanjaro' },
          },
        ]}
      />
      <PageHeader eyebrow="Climbing guide" title="Prepare for the climb of a lifetime.">
        No ropes or technical skills are needed to climb Kilimanjaro, but the altitude, the cold and a long summit night are serious. Here is what to know before you go.
      </PageHeader>

      <nav aria-label="On this page" className="container-x -mt-4 mb-16 flex flex-wrap gap-2 text-sm">
        {[
          ['#best-time', 'Best time'],
          ['#altitude', 'Altitude'],
          ['#training', 'Training'],
          ['#packing', 'Packing list'],
          ['#costs', 'Costs'],
        ].map(([h, l]) => (
          <a key={h} href={h} className="border border-snow-100/15 px-3.5 py-1.5 text-snow-100/70 hover:border-snow-100/40 hover:text-snow-50">
            {l}
          </a>
        ))}
      </nav>

      <section id="best-time" className="scroll-mt-24 pb-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Best time to climb" title="Two dry seasons.">
              <p>
                The best conditions are from late June to October, the main dry season, and from January to early March, which is warmer with occasional showers. April, May and November bring rain, emptier trails and lower prices.
              </p>
            </SectionHeading>
          </div>
          <Reveal className="lg:col-span-8">
            <Months />
          </Reveal>
        </div>
      </section>

      <section className="border-y border-snow-100/10 bg-ink-950 py-20">
        <div className="container-x">
          <p className="eyebrow">Climate zones</p>
          <div className="mt-8 grid gap-px bg-snow-100/10 sm:grid-cols-2 lg:grid-cols-5">
            {ZONES.map((z) => (
              <div key={z.id} className="bg-ink-950 p-6">
                <span className="block h-1 w-10" style={{ background: z.color }} />
                <h3 className="mt-4 text-xl text-snow-50">{z.name}</h3>
                <p className="mt-1 text-xs tabular-nums text-snow-100/45">
                  {z.from.toLocaleString('en-US')} to {z.to.toLocaleString('en-US')} m · {z.temp}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-snow-100/65">{z.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="altitude" className="scroll-mt-24 py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Altitude" title="Altitude is the real challenge.">
              <p>
                At Uhuru Peak each breath holds roughly half the oxygen it would at sea level. Most climbers feel some effects of altitude. Acute mountain sickness (AMS) can affect anyone, whatever their fitness.
              </p>
            </SectionHeading>
          </div>
          <div className="grid gap-px bg-snow-100/10 sm:grid-cols-2 lg:col-span-7">
            <div className="bg-ink-900 p-7">
              <HeartPulse className="text-sun-400" strokeWidth={1.4} />
              <h3 className="mt-4 text-xl text-snow-50">Common symptoms</h3>
              <ul className="mt-3 space-y-1.5 text-[15px] text-snow-100/70">
                <li>Headache</li>
                <li>Nausea or loss of appetite</li>
                <li>Fatigue and poor sleep</li>
                <li>Dizziness</li>
              </ul>
            </div>
            <div className="bg-ink-900 p-7">
              <Sun className="text-sun-400" strokeWidth={1.4} />
              <h3 className="mt-4 text-xl text-snow-50">Prevention</h3>
              <ul className="mt-3 space-y-1.5 text-[15px] text-snow-100/70">
                <li>Choose a longer itinerary</li>
                <li>Walk slowly: &ldquo;pole pole&rdquo;</li>
                <li>Drink 3 to 4 litres of water a day</li>
                <li>Climb high, sleep low</li>
              </ul>
            </div>
            <div className="bg-earth-700/30 p-7 sm:col-span-2">
              <AlertTriangle className="text-sun-300" strokeWidth={1.4} />
              <h3 className="mt-4 text-xl text-snow-50">Danger signs: descend immediately</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-snow-100/75">
                Confusion, loss of coordination, breathlessness at rest or a persistent wet cough can signal HACE or HAPE, which are life-threatening. Descent is the most effective treatment. Choose an operator whose guides check oxygen saturation twice daily and carry emergency oxygen. Ask your doctor about altitude medication before travelling.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="training" className="scroll-mt-24 border-t border-snow-100/10 py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Training" title="Train for long days, not speed." />
          </div>
          <ol className="space-y-6 lg:col-span-7">
            {[
              ['8 to 12 weeks before', 'Build aerobic fitness with 3 to 4 sessions a week: brisk walking, cycling, swimming or stair climbing.'],
              ['Every weekend', 'Hike 4 to 6 hours on hilly terrain carrying a 6 to 8 kg daypack, wearing the boots you will climb in.'],
              ['Back-to-back days', 'Do consecutive long hikes to get used to walking on tired legs, which is the reality on the mountain.'],
              ['Optional altitude', 'A prior trek above 3,000 m, or climbing Mount Meru (4,566 m) first, helps a lot with acclimatisation.'],
            ].map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 70} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-snow-100/10 pb-6">
                <span className="font-display text-3xl font-light text-sun-400">{i + 1}</span>
                <div>
                  <h3 className="text-xl text-snow-50">{t}</h3>
                  <p className="mt-2 leading-relaxed text-snow-100/65">{d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="packing" className="paper scroll-mt-16 py-24">
        <div className="container-x">
          <SectionHeading dark={false} eyebrow="Interactive packing list" title="Pack for four seasons in a week." />
          <div className="mt-12">
            <Packing />
          </div>
        </div>
      </section>

      <section id="costs" className="scroll-mt-24 py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Costs" title="What a climb typically costs.">
              <p>
                Most climbs cost roughly US$2,000 to $6,000+ per person. A large share goes on Kilimanjaro National Park fees (conservation, camping or hut, and rescue fees, charged per day), so longer routes cost more. Very cheap offers often mean underpaid porters or cut corners on safety.
              </p>
            </SectionHeading>
          </div>
          <div className="lg:col-span-7">
            <div className="grid gap-px bg-snow-100/10 sm:grid-cols-3">
              {[
                ['Budget', '$2,000 to $2,800', 'Larger groups, basic equipment and meals.'],
                ['Mid-range', '$2,800 to $4,000', 'Quality tents, experienced guides, oxygen and oximeters.'],
                ['Premium', '$4,000 to $6,500+', 'Private climbs, toilet tent, higher guide ratios.'],
              ].map(([t, p, d]) => (
                <div key={t} className="bg-ink-900 p-6">
                  <h3 className="text-sm uppercase tracking-[0.16em] text-snow-100/50">{t}</h3>
                  <p className="mt-3 font-display text-2xl text-snow-50">{p}</p>
                  <p className="mt-3 text-sm text-snow-100/60">{d}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-4 border border-snow-100/10 p-6">
              <Users className="shrink-0 text-sun-400" strokeWidth={1.4} />
              <p className="text-[15px] leading-relaxed text-snow-100/70">
                <strong className="font-semibold text-snow-50">Tipping is customary.</strong> Budget roughly 10 to 15% of the climb cost for the crew. Ask your operator for their recommended amounts per guide, cook and porter, and hand tips over directly to each crew member.
              </p>
            </div>
            <p className="mt-4 text-xs text-snow-100/40">Indicative ranges per person for 7 to 8 day climbs, excluding flights. Park fees change: confirm current fees with your operator.</p>
            <Link to="/quote" className="btn-primary mt-8">
              Get a tailored quote <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
