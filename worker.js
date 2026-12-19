// Cloudflare Worker: proxy za dashboard (neobvezno).
// Namestitev: Cloudflare → Workers & Pages → Create → Worker → prilepi to kodo → Deploy.
// Naslov workerja (npr. https://dash-proxy.<ime>.workers.dev/) vpiši v CONFIG.proxy v index.html.

const ALLOWED = [
  'query1.finance.yahoo.com',          // delnice
  'www.youtube.com',                    // RSS kanalov (najnovejši videi)
  'volcano.si.edu',                     // Smithsonian tedenski pregled vulkanov
  // rezerva, če kateri od teh kdaj zavrne brskalnik:
  'api.open-meteo.com', 'site.api.espn.com', 'site.web.api.espn.com', 'earthquake.usgs.gov',
  'www.seismicportal.eu', 'volcanoes.usgs.gov', 'api.inaturalist.org', 'services.swpc.noaa.gov',
  'api.coingecko.com', 'api.binance.com', 'api.alternative.me', 'hn.algolia.com', 'huggingface.co', 'api.pokemontcg.io'
];

// Če želiš, da proxy uporablja samo tvoja stran, sem vpiši njen izvor, npr. 'https://dash.eremita.si'
const MY_ORIGIN = '*';

export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors() });
    const target = new URL(req.url).searchParams.get('url');
    if (!target) return new Response('manjka ?url=', { status: 400, headers: cors() });
    let host;
    try { host = new URL(target).hostname; } catch { return new Response('napačen url', { status: 400, headers: cors() }); }
    if (!ALLOWED.includes(host)) return new Response('ni dovoljeno', { status: 403, headers: cors() });

    const r = await fetch(target, {
      headers: { 'User-Agent': 'Mozilla/5.0 (dashboard proxy)', 'Accept': '*/*' },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    const h = cors();
    h['content-type'] = r.headers.get('content-type') || 'text/plain';
    h['cache-control'] = 'public, max-age=300';
    return new Response(r.body, { status: r.status, headers: h });
  }
};

function cors() {
  return { 'access-control-allow-origin': MY_ORIGIN, 'access-control-allow-methods': 'GET, OPTIONS' };
}
