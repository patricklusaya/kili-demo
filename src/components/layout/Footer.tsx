import { Link } from 'react-router'
import { ROUTES } from '../../data/routes'
import Logo from '../ui/Logo'

export default function Footer() {
  return (
    <footer className="border-t border-snow-100/10 bg-ink-950">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-snow-100/55">
            An independent, interactive guide to climbing Mount Kilimanjaro (5,895 m), Africa&rsquo;s highest mountain, in Kilimanjaro National Park, Tanzania.
          </p>
        </div>
        <div className="md:col-span-3">
          <h2 className="eyebrow mb-4 !text-snow-100/45">Climbing routes</h2>
          <ul className="space-y-2.5 text-sm">
            {ROUTES.map((r) => (
              <li key={r.slug}>
                <Link to={`/routes/${r.slug}`} className="text-snow-100/75 hover:text-sun-300">
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h2 className="eyebrow mb-4 !text-snow-100/45">Plan</h2>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/compare" className="text-snow-100/75 hover:text-sun-300">Compare routes</Link></li>
            <li><Link to="/climbing-guide" className="text-snow-100/75 hover:text-sun-300">Climbing guide</Link></li>
            <li><Link to="/operators" className="text-snow-100/75 hover:text-sun-300">Tour operators</Link></li>
            <li><Link to="/faq" className="text-snow-100/75 hover:text-sun-300">FAQ</Link></li>
            <li><Link to="/quote" className="text-snow-100/75 hover:text-sun-300">Request a quote</Link></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <h2 className="eyebrow mb-4 !text-snow-100/45">A note on safety</h2>
          <p className="text-sm leading-relaxed text-snow-100/55">
            Altitudes, distances and success rates are typical published figures and estimates. Conditions change: always confirm itineraries, park fees and health advice with a licensed operator and your doctor.
          </p>
        </div>
      </div>
      <div className="border-t border-snow-100/5">
        <div className="container-x flex flex-col justify-between gap-2 py-6 text-xs text-snow-100/40 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Kilimanjaro Explorer</p>
          <p>3D terrain is a stylised model for orientation, not navigation.</p>
        </div>
      </div>
    </footer>
  )
}
