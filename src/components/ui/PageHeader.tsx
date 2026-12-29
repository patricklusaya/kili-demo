import type { ReactNode } from 'react'
import { Link } from 'react-router'

export default function PageHeader({
  eyebrow,
  title,
  children,
  crumbs,
}: {
  eyebrow: string
  title: ReactNode
  children?: ReactNode
  crumbs?: { name: string; to: string }[]
}) {
  return (
    <header className="relative overflow-hidden pb-14 pt-32 lg:pb-20 lg:pt-44">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_-10%,rgba(217,150,58,0.16),transparent_55%)]" />
      <div className="container-x relative">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-snow-100/45">
            <ol className="flex flex-wrap gap-2">
              {crumbs.map((c, i) => (
                <li key={c.to} className="flex gap-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  <Link to={c.to} className="hover:text-snow-100">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <p className="eyebrow rise">{eyebrow}</p>
        <h1 className="rise rise-1 mt-4 max-w-4xl text-5xl leading-[1.02] font-light text-snow-50 sm:text-6xl lg:text-7xl">{title}</h1>
        {children && <p className="rise rise-2 mt-6 max-w-2xl text-lg leading-relaxed text-snow-100/65">{children}</p>}
      </div>
    </header>
  )
}
