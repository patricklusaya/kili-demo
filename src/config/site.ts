/**
 * Site-wide configuration. Edit these values before deploying.
 * VITE_* environment variables override the defaults at build time.
 */
export const SITE = {
  name: 'Kilimanjaro Explorer',
  shortName: 'Kili Explorer',
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://www.example.com',
  description:
    'Explore every Mount Kilimanjaro climbing route in interactive 3D. Compare routes, elevation profiles, acclimatisation and difficulty, and request a climbing quote.',
  /** Where quote requests are POSTed as JSON (for example a Formspree, Basin or serverless endpoint). */
  quoteEndpoint: (import.meta.env.VITE_QUOTE_ENDPOINT as string | undefined) ?? '',
  /** Fallback inbox used for a pre-filled email when no endpoint is configured. */
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) ?? 'hello@example.com',
  ogImage: '/og-image.svg',
}
