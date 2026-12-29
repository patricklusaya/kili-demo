import { Link } from 'react-router'
import { ArrowRight, Plus } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import { FAQ } from '../data/faq'
import { breadcrumbs, Seo } from '../seo/head'

export default function FaqPage() {
  return (
    <>
      <Seo
        title="Kilimanjaro FAQ: Height, Cost, Best Time, Routes & Altitude"
        description="Answers to the most common questions about climbing Mount Kilimanjaro: which route to choose, how long it takes, costs, the best time to go and altitude sickness."
        path="/faq"
        jsonLd={[
          breadcrumbs([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }]),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
        ]}
      />
      <PageHeader eyebrow="Frequently asked questions" title="Questions climbers ask." />
      <section className="pb-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="divide-y divide-snow-100/10 border-y border-snow-100/10 lg:col-span-8">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-xl text-snow-50 sm:text-2xl [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus size={20} className="shrink-0 text-sun-400 transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-snow-100/70">{f.a}</p>
              </details>
            ))}
          </div>
          <aside className="lg:col-span-4">
            <div className="border border-snow-100/10 bg-ink-850 p-7 lg:sticky lg:top-28">
              <h2 className="text-2xl text-snow-50">Still have questions?</h2>
              <p className="mt-3 text-snow-100/65">Send your dates and plans, and licensed operators will answer in their quotes.</p>
              <Link to="/quote" className="btn-primary mt-6">
                Ask for a quote <ArrowRight size={16} />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
