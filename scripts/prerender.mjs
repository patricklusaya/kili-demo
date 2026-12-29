// Prerender every public route to static HTML after the client and SSR builds.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf-8')
const serverEntry = fs.readdirSync(path.join(root, 'dist-ssr')).find((f) => /^entry-server\.m?js$/.test(f))
const { render, PRERENDER_PATHS, SITE } = await import(pathToFileURL(path.join(root, 'dist-ssr', serverEntry)).href)

const write = (url, html) => {
  // Flat files (routes/lemosho.html) match the canonical, slash-less URLs on Vercel (cleanUrls),
  // Cloudflare Pages, Netlify and `vite preview`.
  const file = url === '/' ? path.join(dist, 'index.html') : path.join(dist, `${url.replace(/^\//, '')}.html`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

const page = (url) => {
  const { html, head } = render(url)
  // function replacers: a string replacement would treat "$$" in the page as a pattern
  return template
    .replace('<!--app-head-->', () => head)
    .replace('<div id="root"><!--app-html--></div>', () => `<div id="root" data-ssr-path="${url}">${html}</div>`)
}

for (const url of PRERENDER_PATHS) {
  write(url, page(url))
  console.log('  prerendered', url)
}

// 404 page for static hosts (Cloudflare Pages, Netlify and others serve /404.html)
fs.writeFileSync(path.join(dist, '404.html'), page('/404'))

const base = SITE.url.replace(/\/$/, '')
const today = new Date().toISOString().slice(0, 10)
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  PRERENDER_PATHS.map(
    (u) => `  <url><loc>${base}${u}</loc><lastmod>${today}</lastmod><priority>${u === '/' ? '1.0' : u.startsWith('/routes/') ? '0.9' : '0.7'}</priority></url>`,
  ).join('\n') +
  `\n</urlset>\n`
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`)
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`Prerendered ${PRERENDER_PATHS.length} pages + 404, sitemap.xml and robots.txt`)
