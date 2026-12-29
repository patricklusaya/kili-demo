# Kilimanjaro Explorer

An interactive guide to climbing Mount Kilimanjaro. You can explore all seven routes in 3D, compare them, and request a climbing quote.

Built with Vite, React 19, TypeScript, Tailwind CSS v4, React Router 7, Three.js, React Three Fiber and Drei, Framer Motion and Lucide icons. Charts are custom SVG. It uses no paid APIs, map tiles or image services.

## Commands

```bash
npm install
npm run dev        # development server (client-rendered) at http://localhost:5173
npm run build      # typecheck, then client build, SSR build and static prerender into dist/
npm run preview    # serve dist/ at http://localhost:4173
```

## How it works

| Area | Where |
| --- | --- |
| Route, camp and zone data | `src/data/routes.ts`, `src/data/places.ts` |
| Procedural terrain model (Kibo, Mawenzi, Shira) | `src/lib/terrain.ts` |
| 3D scene (sky, terrain, clouds, trails, climber, camera rig) | `src/components/three/` |
| Topographic map and elevation profile (SVG, server-rendered) | `src/components/viz/` |
| SEO head tags and JSON-LD | `src/seo/head.tsx` |
| Static prerender, sitemap and robots | `scripts/prerender.mjs` |

**Terrain model.** The mountain is generated from a deterministic height function. After the base shape is built, the surface is nudged so that every named camp sits at its published altitude, within a few metres. The 3D mesh and the SVG contour map both use this same model.

**SEO and prerendering.** Every public page is rendered to static HTML at build time, with its own title, meta description, canonical link, Open Graph tags and JSON-LD. The schema types used are WebSite, TouristAttraction, TouristTrip, FAQPage and BreadcrumbList. The build also writes `sitemap.xml` and `robots.txt`. The browser then hydrates the static HTML.

**3D performance.** Three.js is code-split into its own lazy chunk. The server renders an SVG poster in its place. The 3D chunk loads only in the browser, only when the scene is near the viewport, and only if WebGL is available. Otherwise the poster stays.

## Configure before launch

Set these as environment variables at build time, or edit `src/config/site.ts`:

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Production URL, used for canonical links, Open Graph tags and the sitemap |
| `VITE_QUOTE_ENDPOINT` | URL that receives quote requests as JSON via POST, for example Formspree, Basin or a serverless function. If this is not set, the form opens a pre-filled email instead. |
| `VITE_CONTACT_EMAIL` | Address used for that pre-filled email fallback |

Also before launch:

- Replace the **sample operator listings** in `src/data/operators.ts` with real, verified operators. Do not add ratings or reviews unless they are genuine.
- Replace `public/og-image.svg` with a 1200×630 JPG or PNG. Most social networks do not render SVG previews.
- Check the copy on the quote page, such as "Licensed operators only" and "Your details are never sold", and change it if it does not match how you handle requests.
- Optionally add real photography and reference it from the pages.

## Deploy

- **Vercel:** `vercel.json` is included. It sets clean URLs and long-term caching for `/assets`.
- **Cloudflare Pages or Netlify:** set the build command to `npm run build` and the output directory to `dist`. `public/_headers` sets caching for `/assets`.

Pages are written as flat files, for example `dist/routes/lemosho.html`, so they are served at slash-less URLs that match the canonical links. `404.html` is generated for unknown paths.
