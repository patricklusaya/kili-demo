import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { HeadContext, headToHtml, type HeadData } from './seo/head'
import { ROUTES } from './data/routes'

export function render(url: string) {
  const collector: { data?: HeadData } = {}
  const html = renderToString(
    <StrictMode>
      <HeadContext.Provider value={collector}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HeadContext.Provider>
    </StrictMode>,
  )
  return { html, head: collector.data ? headToHtml(collector.data) : '' }
}

/** Every URL that should be prerendered to static HTML. */
export const PRERENDER_PATHS = [
  '/',
  '/routes',
  ...ROUTES.map((r) => `/routes/${r.slug}`),
  '/compare',
  '/climbing-guide',
  '/operators',
  '/quote',
  '/faq',
]

export { SITE } from './config/site'
