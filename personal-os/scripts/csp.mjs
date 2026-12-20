// Po `next build`: zapiše out/_headers (Cloudflare Pages) s strogo CSP. Vgrajeni skripti se dovolijo samo prek SHA-256 zgoščenk.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const OUT = 'out';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const hashes = new Set();
for (const f of walk(OUT).filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(f, 'utf8');
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) if (m[1].trim()) hashes.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
}
const connect = ['api.meteorec.si', 'api.open-meteo.com', 'ensemble-api.open-meteo.com', 'router.project-osrm.org', 'api.inaturalist.org', 'api.pokemontcg.io', 'db.ygoprodeck.com', 'api.tcgdex.net', 'api.coingecko.com', 'accounts.google.com', 'oauth2.googleapis.com', 'www.googleapis.com', 'gmail.googleapis.com', '*.supabase.co'].map((h) => (h.includes('*') ? `https://${h}` : `https://${h}`));
const img = ['api.meteorec.si', 'images.pokemontcg.io', 'assets.tcgdex.net', 'images.ygoprodeck.com', 'inaturalist-open-data.s3.amazonaws.com', 'static.inaturalist.org'].map((h) => `https://${h}`);
const csp = [
  "default-src 'none'",
  `script-src 'self' ${[...hashes].join(' ')} https://accounts.google.com/gsi/client`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  `img-src 'self' data: blob: ${img.join(' ')}`,
  "font-src 'self' data:",
  `connect-src 'self' ${connect.join(' ')}`,
  'frame-src https://accounts.google.com',
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');
const headers = `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=63072000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  X-Robots-Tag: noindex, nofollow, noarchive
`;
writeFileSync(path.join(OUT, '_headers'), headers);
writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(`_headers: ${hashes.size} inline script hashes, CSP ${csp.length} znakov`);
