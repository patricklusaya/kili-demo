import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'
import Logo from '../ui/Logo'

const NAV = [
  { to: '/routes', label: 'Routes' },
  { to: '/compare', label: 'Compare' },
  { to: '/climbing-guide', label: 'Climbing guide' },
  { to: '/operators', label: 'Operators' },
  { to: '/faq', label: 'FAQ' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  const solid = scrolled || open
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? 'border-b border-snow-100/10 bg-ink-900/85 backdrop-blur-xl' : 'bg-gradient-to-b from-ink-950/60 to-transparent'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between lg:h-20">
        <Link to="/" className="flex items-center gap-3" aria-label="Kilimanjaro Explorer home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `relative text-[13px] font-medium tracking-wide transition-colors ${
                  isActive ? 'text-snow-50' : 'text-snow-100/70 hover:text-snow-50'
                } after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-sun-400 after:transition-all after:duration-300 ${
                  isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/quote" className="btn-primary hidden !py-2.5 sm:inline-flex">
            Get a quote
          </Link>
          <button
            type="button"
            className="p-2 text-snow-100 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-snow-100/10 lg:hidden">
          <div className="container-x flex flex-col py-4">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="border-b border-snow-100/5 py-3.5 font-display text-xl text-snow-100">
                {n.label}
              </NavLink>
            ))}
            <Link to="/quote" className="btn-primary mt-5">
              Get a quote
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
