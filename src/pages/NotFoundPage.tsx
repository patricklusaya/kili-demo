import { Link } from 'react-router'
import { Seo } from '../seo/head'

export default function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" description="This page could not be found." path="/404" noindex />
      <section className="flex min-h-[80vh] items-center pt-24">
        <div className="container-x">
          <p className="eyebrow">Error 404</p>
          <h1 className="mt-4 max-w-2xl text-6xl leading-none font-light text-snow-50">You&rsquo;ve wandered off the trail.</h1>
          <p className="mt-6 max-w-lg text-lg text-snow-100/65">The page you were looking for doesn&rsquo;t exist. Head back to base camp and pick a route.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/" className="btn-primary">Back to home</Link>
            <Link to="/routes" className="btn-ghost">See all routes</Link>
          </div>
        </div>
      </section>
    </>
  )
}
