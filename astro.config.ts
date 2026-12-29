import vercel from '@astrojs/vercel';
import { defineConfig } from 'astro/config';
import { defaultLocale, locales } from './src/i18n/locales.ts';
import { liveOffers } from './src/integrations/live-offers.ts';
import { recordRetention } from './src/integrations/retention.ts';
import { securityContact } from './src/integrations/security-txt.ts';
import { sitemap } from './src/integrations/sitemap.ts';
import { retentionDays, site as facts } from './src/site.ts';

// The domain is not known yet. SITE_URL switches on the QR code, canonical
// addresses, social images, structured data and the sitemap.
const site = process.env['SITE_URL'];

// The page tests also build a second site from tests/fixtures, kept apart from the real one.
const fixtures = process.env['FIXTURES'] === 'true';

export default defineConfig({
  ...(site ? { site } : {}),
  // Every page is a static file except /enquiry, which receives the form.
  output: 'static',
  adapter: vercel(),
  ...(fixtures ? { outDir: './dist-fixtures', cacheDir: './node_modules/.astro-fixtures' } : {}),
  trailingSlash: 'never',
  // Trust forwarded headers only for our own address, so the origin check and the
  // message limit see the real visitor when a proxy sits in front of the server.
  ...(site
    ? { security: { allowedDomains: [{ protocol: new URL(site).protocol.slice(0, -1), hostname: new URL(site).hostname }] } }
    : {}),
  i18n: {
    defaultLocale,
    locales: [...locales],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    liveOffers(),
    sitemap(),
    recordRetention(retentionDays),
    securityContact(fixtures ? 'security@example.com' : facts.securityEmail),
  ],
  // The site has no resized images. Without this, anyone could make the server resize them.
  image: { endpoint: { route: '/_image', entrypoint: './src/lib/no-images.ts' } },
  // Coloured code samples need inline styles, which the security policy blocks.
  markdown: { syntaxHighlight: false },
  // Nothing inline, so a strict Content-Security-Policy needs no exceptions.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
