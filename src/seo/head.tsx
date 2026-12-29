import { createContext, useContext, useEffect } from 'react'
import { SITE } from '../config/site'

export interface HeadData {
  title: string
  description: string
  path: string
  image?: string
  type?: string
  jsonLd?: object[]
  noindex?: boolean
}

/** On the server a collector object receives head data during render. */
export const HeadContext = createContext<{ data?: HeadData } | null>(null)

function abs(path: string) {
  return SITE.url.replace(/\/$/, '') + path
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function fullTitle(title: string) {
  return title === SITE.name ? title : `${title} | ${SITE.name}`
}

/** Serialise head data to HTML (used by the prerender script). */
export function headToHtml(d: HeadData): string {
  const t = fullTitle(d.title)
  const img = abs(d.image ?? SITE.ogImage)
  const tags = [
    `<title>${esc(t)}</title>`,
    `<meta name="description" content="${esc(d.description)}" />`,
    `<link rel="canonical" href="${esc(abs(d.path))}" />`,
    d.noindex ? `<meta name="robots" content="noindex" />` : '',
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:type" content="${d.type ?? 'website'}" />`,
    `<meta property="og:title" content="${esc(t)}" />`,
    `<meta property="og:description" content="${esc(d.description)}" />`,
    `<meta property="og:url" content="${esc(abs(d.path))}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(t)}" />`,
    `<meta name="twitter:description" content="${esc(d.description)}" />`,
    ...(d.jsonLd ?? []).map(
      (j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`,
    ),
  ]
  return tags.filter(Boolean).join('\n    ')
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

/** Declares the page's head. Rendered into HTML at build time, synced in the browser on navigation. */
export function Seo(props: HeadData) {
  const collector = useContext(HeadContext)
  if (collector && typeof window === 'undefined') collector.data = props

  const json = JSON.stringify(props.jsonLd ?? [])
  useEffect(() => {
    const t = fullTitle(props.title)
    document.title = t
    setMeta('name', 'description', props.description)
    setMeta('property', 'og:title', t)
    setMeta('property', 'og:description', props.description)
    setMeta('property', 'og:url', abs(props.path))
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canon) {
      canon = document.createElement('link')
      canon.rel = 'canonical'
      document.head.appendChild(canon)
    }
    canon.href = abs(props.path)
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove())
    for (const j of JSON.parse(json) as object[]) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.textContent = JSON.stringify(j)
      document.head.appendChild(s)
    }
  }, [props.title, props.description, props.path, json])

  return null
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  }
}

export const absoluteUrl = abs
