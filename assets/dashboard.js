/* ==========================================================================
   Filip Dashboard · logika
   1 pomočniki · 2 ilustracije · 3 grafi · 4 ploščice (demo) · 5 interakcije · 6 živi podatki · 7 zagon
   Brez knjižnic in brez gradnje. Nastavitve in podatki so v assets/data.js.
   ========================================================================== */
(() => {
'use strict';
const C = window.CONFIG, D = window.DATA, TZ = 'Europe/Ljubljana';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem('dash.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('dash.' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ===================== 1 · POMOČNIKI ===================== */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Slovensko oblikovanje: pika za tisočice, vejica za decimalke (neodvisno od brskalnika)
const NF = (v, d = 0) => { const neg = v < 0 && Math.round(Math.abs(v) * 10 ** d) > 0, [i, f] = Math.abs(v).toFixed(d).split('.'); return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (f ? ',' + f : ''); };
const dec = v => Number.isInteger(v) ? 0 : 1;
const ic = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const delta = (v, unit = '%') => v == null ? '' : `<span class="dl ${v >= 0 ? 'up' : 'dn'}">${ic(v >= 0 ? 'arr-up' : 'arr-dn')}${v >= 0 ? '+' : '−'}${NF(Math.abs(v), dec(v))} ${unit}</span>`;
const eur = (v, d = 0) => NF(v, d) + ' €';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const jget = async (url, ms = 12000) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
const qs = o => Object.entries(o).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');

// čas v Ljubljani, ne glede na nastavitev naprave
function lj(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(date).map(x => [x.type, +x.value]));
  return { y: p.year, mo: p.month, d: p.day, h: p.hour, mi: p.minute, dow: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() };
}
const hhmm = d => new Intl.DateTimeFormat('sl-SI', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
const isoWeek = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); };

// sončni vzhod in zahod (NOAA, brez omrežja)
function sunTimes(date, lat, lon) {
  const R = Math.PI / 180, J2000 = 2451545, jd = date.getTime() / 864e5 + 2440587.5;
  const n = Math.ceil(jd - (J2000 + 0.0009) + 69.184 / 86400), Js = n + 0.0009 - lon / 360;
  const M = (357.5291 + 0.98560028 * Js) % 360, Cc = 1.9148 * Math.sin(M * R) + 0.02 * Math.sin(2 * M * R) + 0.0003 * Math.sin(3 * M * R);
  const L = (M + Cc + 180 + 102.9372) % 360, Jt = J2000 + Js + 0.0053 * Math.sin(M * R) - 0.0069 * Math.sin(2 * L * R);
  const sd = Math.sin(L * R) * Math.sin(23.4397 * R), cd = Math.cos(Math.asin(sd));
  const w = Math.acos((Math.sin(-0.833 * R) - Math.sin(lat * R) * sd) / (Math.cos(lat * R) * cd)) / R;
  const toDate = j => new Date((j - 2440587.5) * 864e5);
  return { rise: toDate(Jt - w / 360), set: toDate(Jt + w / 360) };
}

// seznam: deterministična ilustracija (isti videz ob vsakem obisku)
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function countUp(el, to, f, dur = 1000) {
  if (!el) return; if (RM || document.body.classList.contains('no-motion')) { el.textContent = f(to); return; }
  const t0 = performance.now(); (function step(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step); })(t0);
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2600); }

/* ===================== 2 · ILUSTRACIJE ===================== */
function mid(r, pow, rough) { // midpoint displacement → tabela 0..1
  const n = (1 << pow) + 1, a = new Array(n).fill(0); a[0] = r(); a[n - 1] = r(); let step = n - 1, amp = 1;
  while (step > 1) { const h = step / 2; for (let i = h; i < n; i += step) a[i] = (a[i - h] + a[i + h]) / 2 + (r() - .5) * amp; amp *= rough; step = h; }
  const lo = Math.min(...a), hi = Math.max(...a); return a.map(v => (v - lo) / (hi - lo || 1));
}
function ridge(seed, W, base, amp, o = {}) {
  const a = mid(rng(seed), o.pow || 7, o.rough || .55), c = o.center ?? .6, wd = o.width ?? .04, floor = o.floor ?? .25;
  return a.map((v, i) => { const x = i / (a.length - 1); const b = floor + (1 - floor) * Math.exp(-((x - c) ** 2) / wd); return [x * W, base - v * b * amp]; });
}
const pth = (p, close, W, H) => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + (close ? `L${W} ${H}L0 ${H}Z` : '');
const yAt = (p, x) => { const i = Math.min(p.length - 2, Math.max(0, Math.floor(x / (p[p.length - 1][0]) * (p.length - 1)))); const t = (x - p[i][0]) / (p[i + 1][0] - p[i][0]); return p[i][1] + (p[i + 1][1] - p[i][1]) * t; };
function pine(x, y, h, w, fill) { // y = tla, h = višina, w = največja širina
  const P = [[0, 0], [.42, .34], [.24, .34], [.7, .66], [.4, .66], [1, 1], [.16, 1], [.16, 1.1]];
  const R = P.map(([a, d]) => [x + a * w / 2, y - h + d * h]), L = P.slice().reverse().map(([a, d]) => [x - a * w / 2, y - h + d * h]);
  return `<path d="M${R.concat(L).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z" fill="${fill}"/>`;
}
function forest(seed, p, W, n, hMin, hMax, fill, from = 0, to = 1) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const x = (from + r() * (to - from)) * W, h = hMin + r() * (hMax - hMin); s += pine(x, yAt(p, x) + h * .18, h, h * .46, fill); }
  return s;
}
function heroScene(svg) {
  const W = 1600, H = 144, r = rng(5);
  const far = ridge(23, W, 142, 128, { pow: 8, rough: .72, center: .43, width: .03, floor: .22 });
  const far2 = ridge(61, W, 142, 100, { pow: 8, rough: .68, center: .66, width: .05, floor: .25 });
  const mid2 = ridge(34, W, 146, 64, { pow: 8, rough: .58, center: .42, width: .2, floor: .35 }), near = ridge(8, W, 150, 34, { pow: 8, rough: .6, center: .5, width: .8, floor: .45 });
  const stars = Array.from({ length: 90 }, () => `<circle cx="${(r() * W * .8).toFixed(0)}" cy="${(r() * H * .5).toFixed(0)}" r="${(.4 + r() * 1.1).toFixed(2)}" fill="#fff" opacity="${(.25 + r() * .6).toFixed(2)}"/>`).join('');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  svg.innerHTML = `<defs>
    <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071433"/><stop offset=".38" stop-color="#2b2c6e"/><stop offset=".7" stop-color="#b3597c"/><stop offset="1" stop-color="#ff9d63"/></linearGradient>
    <radialGradient id="hGlow" cx=".5" cy="1" r=".42" gradientTransform="translate(.5 1) scale(1 .5) translate(-.5 -1)"><stop offset="0" stop-color="#ffd08a" stop-opacity="1"/><stop offset=".4" stop-color="#ff8a5c" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a5c" stop-opacity="0"/></radialGradient>
    <linearGradient id="hFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2bf"/><stop offset=".2" stop-color="#f0a38f"/><stop offset=".5" stop-color="#7a5d9c"/><stop offset="1" stop-color="#1c2252"/></linearGradient>
    <linearGradient id="hFar2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c795b4"/><stop offset=".5" stop-color="#4b4a86"/><stop offset="1" stop-color="#18204a"/></linearGradient>
    <linearGradient id="hMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34407c"/><stop offset="1" stop-color="#0b1330"/></linearGradient>
    <filter id="hBlur"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <rect width="${W}" height="${H}" fill="url(#hSky)"/><rect width="${W}" height="${H}" fill="url(#hGlow)"/>${stars}
  <g filter="url(#hBlur)" opacity=".55"><ellipse cx="930" cy="92" rx="250" ry="6" fill="#ffc08a"/><ellipse cx="640" cy="70" rx="180" ry="5" fill="#e68aa0"/><ellipse cx="1220" cy="80" rx="170" ry="5" fill="#ffa57e"/></g>
  <path d="${pth(far2, 1, W, H)}" fill="url(#hFar2)" opacity=".9"/>
  <path d="${pth(far, 1, W, H)}" fill="url(#hFar)"/><path d="${pth(far)}" fill="none" stroke="#ffe7c9" stroke-width="1.6" opacity=".85"/>
  <path d="${pth(mid2, 1, W, H)}" fill="url(#hMid)"/>
  <path d="${pth(near, 1, W, H)}" fill="#050a1a"/>${forest(3, near, W, 80, 14, 30, '#050a1a', 0, 1)}`;
}
function sideScene(svg) {
  const W = 204, H = 190, mt = ridge(14, W, 150, 112, { pow: 6, center: .42, width: .06, floor: .28 }), mt2 = ridge(30, W, 168, 70, { pow: 6, center: .8, width: .08, floor: .3 }), fl = ridge(2, W, 190, 30, { pow: 6, rough: .7, center: .5, width: 1, floor: .5 });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  svg.innerHTML = `<defs><linearGradient id="sm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5493"/><stop offset=".4" stop-color="#112a52"/><stop offset="1" stop-color="#07101f"/></linearGradient>
    <linearGradient id="sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1a33"/><stop offset="1" stop-color="#050b16"/></linearGradient></defs>
    <path d="${pth(mt, 1, W, H)}" fill="url(#sm)" opacity=".9"/><path d="${pth(mt)}" fill="none" stroke="#8cc4ff" stroke-width="1" opacity=".5"/>
    <path d="${pth(mt2, 1, W, H)}" fill="url(#sf)"/>${forest(9, mt2, W, 9, 22, 40, '#071326', .55, 1)}
    <path d="${pth(fl, 1, W, H)}" fill="#050b16"/>${forest(4, fl, W, 20, 26, 62, '#050b16', 0, 1)}`;
}
function wxScene(svg) {
  const W = 330, H = 250, far = ridge(41, W, 190, 150, { pow: 6, center: .55, width: .08, floor: .3 }), mid2 = ridge(52, W, 215, 90, { pow: 6, center: .8, width: .1, floor: .3 }), nr = ridge(17, W, 250, 44, { pow: 6, rough: .65, center: .5, width: 1, floor: .5 });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><radialGradient id="wGl" cx=".62" cy=".42" r=".5"><stop offset="0" stop-color="#5aa8ff" stop-opacity=".5"/><stop offset="1" stop-color="#5aa8ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="wFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d8ac4"/><stop offset=".35" stop-color="#1f3d6e"/><stop offset="1" stop-color="#0a1830"/></linearGradient>
    <linearGradient id="wMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3860"/><stop offset="1" stop-color="#08142a"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#wGl)"/>
    <path d="${pth(far, 1, W, H)}" fill="url(#wFar)"/><path d="${pth(far)}" fill="none" stroke="#bfdcff" stroke-width="1.2" opacity=".6"/>
    <path d="${pth(mid2, 1, W, H)}" fill="url(#wMid)"/>${forest(6, mid2, W, 14, 30, 58, '#09172d', .15, 1)}
    <path d="${pth(nr, 1, W, H)}" fill="#050d1c"/>${forest(12, nr, W, 15, 38, 84, '#050d1c', .25, 1)}`;
}
function camScene(svg) {
  const W = 400, H = 300, r = rng(3);
  const ridgeP = ridge(7, W, 150, 70, { pow: 6, center: .35, width: .15, floor: .4 });
  const pylon = (x, y) => `<path d="M${x} ${y}v13" stroke="#0b1424" stroke-width="2"/><rect x="${x - 3}" y="${y + 6}" width="6" height="8" rx="1.5" fill="#0b1424"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23406b"/><stop offset="1" stop-color="#8fa9c8"/></linearGradient>
    <linearGradient id="cSnow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f7ff"/><stop offset="1" stop-color="#96aecb"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#cSky)"/><path d="${pth(ridgeP, 1, W, H)}" fill="#6c86aa"/>
    <path d="M0 175 C110 150 230 168 400 118 V300 H0Z" fill="url(#cSnow)"/>
    <path d="M60 252 L345 126" stroke="#0b1424" stroke-width="1.4"/>${pylon(120, 227)}${pylon(205, 190)}${pylon(285, 154)}
    <g fill="#0b1424">${[0, 1, 2, 3].map(i => `<rect x="${150 + i * 58}" y="${210 - i * 17}" width="7" height="10" rx="2"/>`).join('')}</g>
    ${forest(15, [[0, 190], [W, 190]], W, 9, 60, 120, '#10223a', 0, .2)}${forest(16, [[0, 150], [W, 150]], W, 10, 70, 140, '#0d1c32', .8, 1)}
    <path d="M0 262 C120 240 250 268 400 236 V300 H0Z" fill="#dfeaf7" opacity=".95"/>`;
}

/* ===================== 3 · GRAFI ===================== */
const tt = $('#tt');
function showTip(head, rows, x, y) {
  tt.textContent = ''; const h = document.createElement('div'); h.className = 'tt-h'; h.textContent = head; tt.append(h);
  rows.forEach(r => { const d = document.createElement('div'); d.className = 'tt-r'; if (r.color) { const i = document.createElement('i'); i.style.borderColor = r.color; d.append(i); } if (r.name) { const s = document.createElement('span'); s.textContent = r.name; d.append(s); } const b = document.createElement('b'); b.textContent = r.value; d.append(b); tt.append(d); });
  tt.hidden = false; const w = tt.offsetWidth, hh = tt.offsetHeight; let l = x + 16; if (l + w > innerWidth - 8) l = x - 16 - w;
  tt.style.left = Math.max(8, l) + 'px'; tt.style.top = Math.max(8, Math.min(y, innerHeight - hh - 8)) + 'px';
}
const hideTip = () => tt.hidden = true;

function niceTicks(max, want = 4) {
  const raw = max / want, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, step = ([1, 2, 2.5, 5, 10].find(s => f <= s + 1e-9)) * p, top = Math.ceil(max / step - 1e-9) * step, t = [];
  for (let v = 0; v <= top + 1e-9; v += step) t.push(+v.toFixed(6)); return t;
}
function mono(P) { // monotona kubična krivulja: ne preseže podatkov
  const n = P.length; if (n < 2) return ''; const dx = [], m = [], t = new Array(n);
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; m[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2]; for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (m[i] === 0) { t[i] = t[i + 1] = 0; continue; } const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; } }
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += `C${(P[i][0] + h).toFixed(1)} ${(P[i][1] + t[i] * h).toFixed(1)} ${(P[i + 1][0] - h).toFixed(1)} ${(P[i + 1][1] - t[i + 1] * h).toFixed(1)} ${P[i + 1][0].toFixed(1)} ${P[i + 1][1].toFixed(1)}`; }
  return d;
}
let uid = 0;
/* o: {label, x:[oznake], xTip:[polne oznake], series:[{name,color,v:[]}], ticks:bool, fmtAxis, fmtTip, area, dots:'end'|'all'|false, xEvery, min, max, pl} */
function lineChart(host, o) {
  host.textContent = ''; const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), id = 'lc' + (++uid);
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', o.label); svg.setAttribute('tabindex', '0'); host.append(svg);
  const tbl = document.createElement('table'), wrap = document.createElement('div'); wrap.className = 'sr-only'; wrap.append(tbl);
  tbl.innerHTML = `<caption>${esc(o.label)}</caption><thead><tr><th>Oznaka</th>${o.series.map(s => `<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${o.x.map((l, i) => `<tr><th>${esc((o.xTip || o.x)[i])}</th>${o.series.map(s => `<td>${esc((o.fmtTip || NF)(s.v[i]))}</td>`).join('')}</tr>`).join('')}</tbody>`;
  host.append(wrap);
  let geo = null, played = false;
  const fmtTip = o.fmtTip || (v => NF(v));
  function draw() {
    const W = host.clientWidth, H = host.clientHeight; if (W < 60 || H < 36) return;
    const n = o.x.length, m = { l: o.ticks ? (o.pl || 46) : 5, r: 10, t: 8, b: o.xLabels === false ? 6 : 22 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b, all = o.series.flatMap(s => s.v.filter(v => v != null));
    let lo = o.min ?? Math.min(...all), hi = o.max ?? Math.max(...all), ticks = null;
    if (o.ticks) { ticks = niceTicks(Math.max(hi, o.floorMax || 0), o.tickCount || Math.max(2, Math.min(4, Math.floor(ih / 19)))); lo = 0; hi = ticks[ticks.length - 1]; } else { const pad = (hi - lo) * .14 || 1; lo -= pad; hi += pad; }
    const X = i => m.l + (n < 2 ? iw / 2 : i * iw / (n - 1)), Y = v => m.t + ih - (v - lo) / (hi - lo) * ih;
    let s = `<defs>${o.series.map((se, k) => `<linearGradient id="${id}g${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${se.color}" stop-opacity=".30"/><stop offset="1" stop-color="${se.color}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
    if (ticks) ticks.forEach(t => { const y = Y(t); s += `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/><text class="ax" x="${m.l - 9}" y="${(y + 4).toFixed(1)}" text-anchor="end">${esc((o.fmtAxis || NF)(t))}</text>`; });
    if (o.xLabels !== false) o.x.forEach((l, i) => { if (o.xEvery && i % o.xEvery) return; s += `<text class="ax" x="${X(i).toFixed(1)}" y="${H - 5}" text-anchor="middle">${esc(l)}</text>`; });
    const paths = [];
    o.series.forEach((se, k) => {
      const P = se.v.map((v, i) => [X(i), Y(v)]), d = mono(P);
      if (o.area) s += `<path d="${d}L${P[n - 1][0].toFixed(1)} ${m.t + ih}L${P[0][0].toFixed(1)} ${m.t + ih}Z" fill="url(#${id}g${k})"/>`;
      s += `<path class="ln" data-k="${k}" d="${d}" stroke="${se.color}"/>`;
      if (o.dots === 'all') P.forEach(p => s += `<circle class="dt" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="${se.color}"/>`);
      else if (o.dots !== false) s += `<circle class="dt" cx="${P[n - 1][0].toFixed(1)}" cy="${P[n - 1][1].toFixed(1)}" r="4.5" fill="${se.color}"/>`;
    });
    s += `<g class="hv" style="display:none"><line class="cx" y1="${m.t}" y2="${m.t + ih}"/>${o.series.map(se => `<circle class="hd" r="5" fill="${se.color}"/>`).join('')}</g>`;
    svg.innerHTML = s; geo = { m, iw, ih, n, X, Y, W, H };
    if (!played && !RM && !document.body.classList.contains('no-motion')) { $$('.ln', svg).forEach(p => { const L = Math.ceil(p.getTotalLength()); p.style.setProperty('--len', L); p.classList.add('anim'); }); }
    played = true;
  }
  function at(i) {
    if (!geo) return; i = Math.max(0, Math.min(geo.n - 1, i)); const g = $('.hv', svg), x = geo.X(i);
    g.style.display = ''; const l = $('.cx', g); l.setAttribute('x1', x); l.setAttribute('x2', x);
    $$('.hd', g).forEach((c, k) => { c.setAttribute('cx', x); c.setAttribute('cy', geo.Y(o.series[k].v[i])); });
    const r = svg.getBoundingClientRect();
    showTip((o.xTip || o.x)[i], o.series.map(se => ({ color: se.color, name: se.name, value: fmtTip(se.v[i]) })), r.left + x, r.top + geo.m.t);
    return i;
  }
  const out = () => { const g = $('.hv', svg); if (g) g.style.display = 'none'; hideTip(); };
  svg.addEventListener('pointermove', e => { if (!geo) return; const r = svg.getBoundingClientRect(); at(Math.round((e.clientX - r.left - geo.m.l) / geo.iw * (geo.n - 1))); });
  svg.addEventListener('pointerleave', out); svg.addEventListener('blur', out);
  let ki = -1; svg.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ki = at((ki < 0 ? (e.key === 'ArrowRight' ? -1 : geo.n) : ki) + (e.key === 'ArrowRight' ? 1 : -1)); } else if (e.key === 'Escape') out(); });
  new ResizeObserver(draw).observe(host); draw();
}

function ring(el, v, goal, centerHTML) {
  const R = 52, L = 2 * Math.PI * R, p = Math.min(1, v / goal), uidn = 'rg' + (++uid);
  el.innerHTML = `<svg viewBox="0 0 124 124" role="img" aria-label="${NF(v)} od ${NF(goal)} korakov (${Math.round(p * 100)} %)"><defs><linearGradient id="${uidn}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f9bff"/><stop offset="1" stop-color="#4ee0ff"/></linearGradient></defs><circle class="tr" cx="62" cy="62" r="${R}"/><circle class="pg" cx="62" cy="62" r="${R}" stroke="url(#${uidn})" stroke-dasharray="${L}" stroke-dashoffset="${L}"/></svg><div class="ring-c">${centerHTML}</div>`;
  const pg = $('.pg', el); requestAnimationFrame(() => requestAnimationFrame(() => pg.style.strokeDashoffset = L * (1 - p)));
}

/* ===================== 4 · PLOŠČICE (demo podatki) ===================== */
const LOGO_META = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 26c0-6.500 3.600-13 7.500-13 2.600 0 4.300 2 7.500 7.200C23.200 25.400 25 27 27.500 27 31.200 27 35 22 35 16c0-3-1.200-5-3-5-2 0-3.700 2-6 6M5 26c0 3 1.500 4.500 3.500 4.500 2.700 0 4.800-2.600 8.500-8.800" fill="none" stroke="#338ced" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const LOGO_GADS = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16.500 6.500 3.800 28.500a5 5 0 0 0 8.700 5L25.200 11.500a5 5 0 0 0-8.700-5z" fill="#fbbc04"/><path d="M36.200 28.500 23.500 6.500a5 5 0 0 0-8.700 5L27.500 33.500a5 5 0 0 0 8.700-5z" fill="#4285f4"/><circle cx="8.400" cy="31.200" r="5" fill="#34a853"/></svg>`;

function renderKpis() {
  const K = D.kpis, mini = p => { const R = 13, L = 2 * Math.PI * R; return `<svg class="mini-ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="${R}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3.5"/><circle cx="16" cy="16" r="${R}" fill="none" stroke="#4ee0ff" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - p / 100)}" transform="rotate(-90 16 16)"/></svg>`; };
  $('#kpis').innerHTML = `
    <div class="kpi"><div class="kpi-l">Aktivni projekti</div><div class="kpi-v"><b data-n="${K.projects.v}">0</b>${delta(K.projects.d, '')}</div></div>
    <div class="kpi"><div class="kpi-l">Tedenske naloge</div><div class="kpi-v"><b data-n="${K.tasks.v}">0</b>${mini(K.tasks.pct)}<span class="pct">${K.tasks.pct}%</span></div></div>
    <div class="kpi"><div class="kpi-l">${esc(K.goal.label)}</div><div class="kpi-v"><b data-n="${K.goal.pct}" data-s="%">0%</b></div><div class="meter" style="--p:${K.goal.pct}%"><i></i></div></div>
    <div class="kpi"><div class="kpi-l">Stanje fokusa</div><div class="kpi-v"><b class="word">${esc(K.focus.label)}</b>${ic('bars', 'focus-ic')}</div></div>`;
  $$('#kpis b[data-n]').forEach(b => countUp(b, +b.dataset.n, v => Math.round(v) + (b.dataset.s || '')));
  $$('#kpis .dl').forEach(d => d.innerHTML = d.innerHTML.replace(/\s*$/, ''));
}

function renderMarketing() {
  const M = D.marketing, now = lj(), days = [], full = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(Date.UTC(now.y, now.mo - 1, now.d - i)); days.push(`${d.getUTCDate()}. ${['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'][d.getUTCMonth()]}`); full.push(`${['ned', 'pon', 'tor', 'sre', 'čet', 'pet', 'sob'][d.getUTCDay()]}, ${d.getUTCDate()}. ${d.getUTCMonth() + 1}.`); }
  $('#mkTop').innerHTML = [['Meta Ads', LOGO_META, M.meta], ['Google Ads', LOGO_GADS, M.google]].map(([n, lg, x]) => `<div class="mk-b">${lg}<div><small>${n}</small><div class="row2"><b class="big">${eur(x.total)}</b><span class="roas"><small>ROAS</small>${delta(x.roas)}</span></div></div></div>`).join('');
  lineChart($('#chMk'), { label: 'Dnevni prihodek iz oglasov v zadnjih 7 dneh, Meta in Google', x: days, xTip: full, xEvery: 1, ticks: true, fmtAxis: v => eur(v), fmtTip: v => eur(v), floorMax: 250,
    series: [{ name: 'Meta', color: 'var(--s1)', v: M.meta.v }, { name: 'Google', color: 'var(--s2)', v: M.google.v }] });
  $('#lgMk').innerHTML = `<span><i style="border-color:var(--s1)"></i>Meta</span><span><i style="border-color:var(--s2)"></i>Google</span>`;
}

function renderEcom() {
  const E = D.ecommerce; $('#ecRev').textContent = eur(E.revenue); $('#ecRevD').innerHTML = delta(E.revDelta);
  const now = lj(), x = [], full = []; for (let i = 6; i >= 0; i--) { const d = new Date(Date.UTC(now.y, now.mo - 1, now.d - i)); x.push(''); full.push(`${d.getUTCDate()}. ${d.getUTCMonth() + 1}.`); }
  lineChart($('#chEc'), { label: 'Dnevni prihodek trgovine, 7 dni', x, xTip: full, xLabels: false, area: true, fmtTip: v => eur(v), series: [{ name: 'Prihodek', color: 'var(--up)', v: E.v }] });
  $('#ecKv').innerHTML = [['Naročila', NF(E.orders.v), delta(E.orders.d)], ['Konverzija', NF(E.cr.v, 2) + ' %', delta(E.cr.d, 'pp')], ['AOV', eur(E.aov.v, 2), delta(E.aov.d)]].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}</dd><dd>${c}</dd></div>`).join('');
}

function renderAI() {
  const A = D.automations; countUp($('#aiN'), A.count, v => Math.round(v));
  $('#aiList').innerHTML = A.list.map(t => `<li><span class="tick">${ic('check')}</span>${esc(t)}</li>`).join('');
}

const barRow = (name, right, p) => `<li class="bar-r"><div class="br-t"><span>${esc(name)}</span>${right}</div><div class="track" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(name)}"><i style="--p:${p}%"></i></div></li>`;
function renderGoals() { $('#goalList').innerHTML = D.goals.map(g => barRow(g.n, `<b>${g.p}%</b>`, g.p)).join(''); }

let coP = 'week';
function renderContent() { $('#coList').innerHTML = D.content[coP].map(c => barRow(c.n, `<b>${c.a} <em>/ ${c.b}</em></b>`, c.a / c.b * 100)).join(''); }

let hlP = 'week';
function renderHealth() {
  const H = D.health[hlP], now = lj();
  $('#hlL').innerHTML = `
    <div class="hl-m"><div class="lbl"><svg class="ic" style="color:#4fd68a" aria-hidden="true"><use href="#i-run"/></svg>Tek</div><div class="v">${NF(H.km, 1)}<small> km</small></div><div class="sub-d">${delta(H.kmD)}</div></div>
    <div class="hl-m"><div class="lbl"><svg class="ic" style="color:#ffa23a" aria-hidden="true"><use href="#i-flame"/></svg>Poraba</div><div class="v">${NF(H.kcal)}<small> kcal</small></div></div>`;
  ring($('#hlRing'), H.steps, H.goal, `${ic('steps')}<b>${NF(H.steps)}</b><small>korakov</small>`);
  const max = Math.max(...H.bars), wk = isoWeek(now.y, now.mo, now.d), todayI = (now.dow + 6) % 7;
  const labels = hlP === 'week' ? ['Pon', 'Tor', 'Sre', 'Čet', 'Pet', 'Sob', 'Ned'] : H.bars.map((_, i) => 'T' + (wk - H.bars.length + 1 + i)), hi = hlP === 'week' ? todayI : H.bars.length - 1;
  $('#hlBars').innerHTML = H.bars.map((v, i) => `<div class="col ${i === hi ? 'now' : ''}" tabindex="0" data-i="${i}" role="img" aria-label="${labels[i]}: ${NF(v)} korakov"><div class="fill"><i style="--h:${(v / max * 100).toFixed(1)}%;--k:${i}"></i></div><span>${labels[i]}</span></div>`).join('');
  $$('#hlBars .col').forEach(c => { const i = +c.dataset.i, show = () => { const r = c.getBoundingClientRect(); showTip(labels[i], [{ name: 'Koraki', value: NF(H.bars[i]) }], r.right, r.top - 8); }; c.addEventListener('pointerenter', show); c.addEventListener('focus', show); c.addEventListener('pointerleave', hideTip); c.addEventListener('blur', hideTip); });
}

function renderFinance() {
  const F = D.finance; countUp($('#fiTot'), F.total, v => eur(v)); $('#fiD').innerHTML = delta(F.d);
  const x = F.v.map((_, i) => i), now = lj(), full = F.v.map((_, i) => { const d = new Date(Date.UTC(now.y, now.mo - 1, now.d - (F.v.length - 1 - i))); return `${d.getUTCDate()}. ${d.getUTCMonth() + 1}.`; });
  lineChart($('#chFi'), { label: 'Gibanje skupne vrednosti premoženja, 30 dni', x, xTip: full, xLabels: false, area: true, fmtTip: v => eur(v), series: [{ name: 'Skupaj', color: 'var(--up)', v: F.v }] });
  $('#fiRows').innerHTML = F.rows.map(r => `<li>${ic(r.icon)}<span>${esc(r.n)}</span><b>${eur(r.v)}</b>${r.d == null ? '<span class="dl" style="min-width:62px"></span>' : delta(r.d)}</li>`).join('');
}

function renderProjects() {
  const cls = { 'Aktiven': 'a', 'V teku': 'v', 'Razvoj': 'r' };
  $('#prList').innerHTML = D.projects.map(p => `<li class="pj"><span title="${esc(p.n)}">${esc(p.n)}</span><span class="st ${cls[p.s] || 'v'}">${esc(p.s)}</span><div class="track" role="progressbar" aria-valuenow="${p.p}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(p.n)}"><i style="--p:${p.p}%"></i></div><b>${p.p}%</b></li>`).join('');
}

/* ===================== 5 · INTERAKCIJE ===================== */
// --- koledar
const cal = { y: 0, m: 0 };
function renderCal() {
  const now = lj(), first = new Date(cal.y, cal.m, 1), start = (first.getDay() + 6) % 7, days = new Date(cal.y, cal.m + 1, 0).getDate(), prev = new Date(cal.y, cal.m, 0).getDate();
  const ev = new Set(D.events), key = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  let h = ['PON', 'TOR', 'SRE', 'ČET', 'PET', 'SOB', 'NED'].map(d => `<div class="wd" role="columnheader">${d}</div>`).join('');
  const weeks = Math.ceil((start + days) / 7);
  for (let i = 0; i < weeks * 7; i++) {
    let n = i - start + 1, y = cal.y, m = cal.m, o = false;
    if (n < 1) { n = prev + n; m--; o = true; } else if (n > days) { n -= days; m++; o = true; }
    const dt = new Date(y, m, n), yy = dt.getFullYear(), mm = dt.getMonth(), today = yy === now.y && mm === now.mo - 1 && n === now.d;
    h += `<div class="d${o ? ' o' : ''}${today ? ' today' : ''}${ev.has(key(yy, mm, n)) ? ' ev' : ''}" role="gridcell"${today ? ' aria-current="date"' : ''}>${n}</div>`;
  }
  $('#cal').innerHTML = h; $('#calTitle').textContent = cap(new Intl.DateTimeFormat('sl-SI', { month: 'long', year: 'numeric' }).format(first));
}
function initCal() {
  const n = lj(); cal.y = n.y; cal.m = n.mo - 1; renderCal();
  const go = k => { cal.m += k; if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } renderCal(); };
  $('#calPrev').addEventListener('click', () => go(-1)); $('#calNext').addEventListener('click', () => go(1));
}

// --- naloge (shranjene v brskalniku)
let tasks = store.get('tasks', null) || D.tasks.map((t, i) => ({ id: i + 1, text: t.text, done: t.done }));
function saveTasks() { store.set('tasks', tasks); }
function renderTasks() {
  $('#taN').textContent = `(${tasks.length})`;
  $('#taList').innerHTML = tasks.length ? tasks.map(t => `<li class="tk"><label><input type="checkbox" data-id="${t.id}" ${t.done ? 'checked' : ''}><span title="${esc(t.text)}">${esc(t.text)}</span></label><button class="del" type="button" data-del="${t.id}" aria-label="Izbriši nalogo: ${esc(t.text)}">${ic('x')}</button></li>`).join('') : '<li class="ta-empty">Vse je opravljeno. Lep dan.</li>';
}
function initTasks() {
  renderTasks(); const form = $('#taForm'), inp = $('#taIn');
  $('#taList').addEventListener('change', e => { const t = tasks.find(x => x.id == e.target.dataset.id); if (t) { t.done = e.target.checked; saveTasks(); } });
  $('#taList').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (b) { tasks = tasks.filter(x => x.id != b.dataset.del); saveTasks(); renderTasks(); } });
  $('#taAdd').addEventListener('click', () => { form.hidden = !form.hidden; if (!form.hidden) inp.focus(); });
  form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; tasks.push({ id: Date.now(), text: v, done: false }); inp.value = ''; saveTasks(); renderTasks(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') { form.hidden = true; $('#taAdd').focus(); } });
}

// --- zdravje / vsebina
function initSwitches() {
  $$('.seg button').forEach(b => b.addEventListener('click', () => { hlP = b.dataset.p; $$('.seg button').forEach(x => x.setAttribute('aria-selected', x === b)); renderHealth(); }));
  $('#coSel').addEventListener('click', () => { coP = coP === 'week' ? 'month' : 'week'; $('#coSelT').textContent = coP === 'week' ? 'Ta teden' : 'Ta mesec'; $('#coSel').setAttribute('aria-label', 'Obdobje: ' + $('#coSelT').textContent.toLowerCase()); renderContent(); });
}

// --- iskanje
function initSearch() {
  const q = $('#q'), box = $('#qres'); let sel = -1, items = [];
  const index = () => [
    ...D.projects.map(p => ({ t: p.n, k: 'Projekt', to: 'c-proj' })), ...tasks.map(t => ({ t: t.text, k: 'Naloga', to: 'c-tasks' })),
    ...D.goals.map(g => ({ t: g.n, k: 'Cilj', to: 'c-goals' })), ...D.automations.list.map(a => ({ t: a, k: 'Avtomatizacija', to: 'c-ai' })),
    ...D.content.week.map(c => ({ t: c.n, k: 'Vsebina', to: 'c-content' })),
    ...[['Vreme', 'c-weather'], ['Marketing', 'c-marketing'], ['E-commerce', 'c-ecom'], ['Zdravje & aktivnost', 'c-health'], ['Finance & Kripto', 'c-fin'], ['Koledar', 'c-cal'], ['Kamera', 'c-cam'], ['Modeli', 'c-models']].map(([t, to]) => ({ t, k: 'Razdelek', to }))];
  const mark = (t, s) => { const i = t.toLowerCase().indexOf(s.toLowerCase()); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + s.length)) + '</mark>' + esc(t.slice(i + s.length)); };
  const close = () => { box.hidden = true; sel = -1; };
  const go = it => { close(); q.value = ''; const el = document.getElementById(it.to); el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };
  const run = () => { const s = q.value.trim(); if (!s) return close(); items = index().filter(i => i.t.toLowerCase().includes(s.toLowerCase())).slice(0, 8); sel = items.length ? 0 : -1;
    box.innerHTML = items.length ? items.map((it, i) => `<button type="button" role="option" aria-selected="${i === 0}" data-i="${i}">${mark(it.t, s)}<small>${it.k}</small></button>`).join('') : '<div class="none">Ni zadetkov.</div>'; box.hidden = false; };
  q.addEventListener('input', run); q.addEventListener('focus', run);
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; $$('button', box).forEach((b, i) => b.setAttribute('aria-selected', i === sel)); }
    else if (e.key === 'Enter' && items[sel]) { e.preventDefault(); go(items[sel]); } else if (e.key === 'Escape') { close(); q.blur(); } });
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(items[+b.dataset.i]); });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) close(); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); } });
}

// --- obvestila, nastavitve, meni
function initChrome() {
  const pops = [['#bellBtn', '#bellPop'], ['#setBtn', '#setPop']];
  $('#bellList').innerHTML = D.notifications.map(n => `<li>${esc(n.t)}<small>${esc(n.when)}</small></li>`).join('');
  const closeAll = except => pops.forEach(([b, p]) => { if (p !== except) { $(p).hidden = true; $(b).setAttribute('aria-expanded', 'false'); } });
  pops.forEach(([b, p]) => $(b).addEventListener('click', e => { e.stopPropagation(); const open = $(p).hidden; closeAll(p); $(p).hidden = !open; $(b).setAttribute('aria-expanded', open); if (p === '#bellPop' && open) { $('#bellDot').hidden = true; store.set('bellSeen', true); } }));
  document.addEventListener('click', e => { if (!e.target.closest('.pop-wrap')) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); document.body.classList.remove('menu-open'); } });
  if (store.get('bellSeen', false)) $('#bellDot').hidden = true;
  // nastavitve
  const demo = store.get('demo', C.showDemoBadges), motion = store.get('motion', true);
  $('#swDemo').checked = demo; $('#swMotion').checked = motion;
  const apply = () => { document.body.classList.toggle('no-demo', !$('#swDemo').checked); document.body.classList.toggle('no-motion', !$('#swMotion').checked); };
  $('#swDemo').addEventListener('change', e => { store.set('demo', e.target.checked); apply(); }); $('#swMotion').addEventListener('change', e => { store.set('motion', e.target.checked); apply(); }); apply();
  // meni (mobilno)
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open')); $('#scrim').addEventListener('click', () => document.body.classList.remove('menu-open'));
  // razdelki, ki še niso zgrajeni
  $$('.nav-i').forEach(a => a.title = a.textContent.trim()); $('.side-old').title = 'Prejšnji dashboard';
  $$('[data-soon]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast(`»${a.dataset.soon}« še ni zgrajen. Za zdaj je vse na tej strani.`); document.body.classList.remove('menu-open'); }));
}

/* ===================== 6 · ŽIVI PODATKI ===================== */
function tickClock() {
  const n = lj(); $('#clock').textContent = `${String(n.h).padStart(2, '0')}:${String(n.mi).padStart(2, '0')}`;
  $('#date').textContent = `${['NED', 'PON', 'TOR', 'SRE', 'ČET', 'PET', 'SOB'][n.dow]}, ${n.d}. ${['JAN', 'FEB', 'MAR', 'APR', 'MAJ', 'JUN', 'JUL', 'AVG', 'SEP', 'OKT', 'NOV', 'DEC'][n.mo - 1]} ${n.y}`;
}
function sun() { const s = sunTimes(new Date(), C.lat, C.lon); $('#sunrise').textContent = hhmm(s.rise); $('#sunset').textContent = hhmm(s.set); }

const WMO = { 0: 'Jasno', 1: 'Pretežno jasno', 2: 'Delno oblačno', 3: 'Oblačno', 45: 'Megla', 48: 'Megla z ivjem', 51: 'Rahlo rosenje', 53: 'Rosenje', 55: 'Močno rosenje', 56: 'Ledeno rosenje', 57: 'Ledeno rosenje', 61: 'Rahel dež', 63: 'Dež', 65: 'Močan dež', 66: 'Ledeni dež', 67: 'Ledeni dež', 71: 'Rahlo sneženje', 73: 'Sneženje', 75: 'Močno sneženje', 77: 'Zrnat sneg', 80: 'Plohe', 81: 'Plohe', 82: 'Močne plohe', 85: 'Snežne plohe', 86: 'Močne snežne plohe', 95: 'Nevihta', 96: 'Nevihta s točo', 99: 'Močna nevihta s točo' };
const wKind = c => c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 51 ? 'rain' : c >= 45 ? 'fog' : c === 3 ? 'cloud' : c === 2 ? 'part' : 'clear';
const wSym = (c, day = true) => ({ storm: 'w-storm', snow: 'w-snow', rain: 'w-rain', fog: 'w-fog', cloud: 'w-cloud', part: day ? 'w-cloud-sun' : 'w-cloud-moon', clear: day ? 'w-sun' : 'w-moon' }[wKind(c)]);
const wIcon = (c, day) => `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#${wSym(c, day)}"/></svg>`;

const WX = { st: null, fc: null, md: null };
const OM = 'https://api.open-meteo.com/v1/forecast?';
function renderWeather() {
  const { st, fc, md } = WX, o = st?.observations?.[0], fresh = o && Date.now() - Date.parse(o.obsTimeUtc) < 3 * 3600e3, cur = fc?.current;
  let T = fresh ? o.metric.temp : cur?.temperature_2m, code = cur?.weather_code ?? 3, day = cur ? cur.is_day === 1 : true;
  const rate = fresh ? +o.metric.precipRate || 0 : 0;
  if (rate > 0.05) code = T <= 1.5 ? (rate > 2.5 ? 75 : 73) : (rate > 7.6 ? 65 : rate > 2.5 ? 63 : 61);
  const kind = wKind(code);
  $('#c-weather').dataset.fx = kind === 'snow' ? 'snow' : (kind === 'rain' || kind === 'storm') ? 'rain' : 'none';
  $('#wxIcon').innerHTML = `<use href="#${wSym(code, day)}"/>`;
  const tEl = $('#wxT'); if (T != null) { tEl.dataset.t = T; countUp(tEl, T, v => NF(v, 1), 900); } else tEl.textContent = '–';
  // stanje + padavine v naslednjih 12 h
  let nl = WMO[code] || 'Padavine', nv = '';
  if (fc) {
    const h = fc.hourly, i0 = Math.max(0, h.time.findIndex(t => t >= fc.current.time.slice(0, 13) + ':00')), prec = h.precipitation.slice(i0, i0 + 12).reduce((a, b) => a + (b || 0), 0);
    let snow = null;
    if (md) { const sums = C.models.map(m => md.hourly['snowfall_' + m.id]).filter(a => a && a.some(v => v != null)).map(a => a.slice(i0, i0 + 12).reduce((s, v) => s + (v || 0), 0)); if (sums.length) snow = [Math.min(...sums), Math.max(...sums)]; }
    else snow = (a => [a, a])(h.snowfall.slice(i0, i0 + 12).reduce((s, v) => s + (v || 0), 0));
    if (snow && snow[1] >= 0.1) { const lo = Math.round(snow[0]), hi = Math.round(snow[1]); nl = 'Sneženje'; nv = hi === 0 ? '< 1 cm (12h)' : lo === hi ? `~${hi} cm (12h)` : `${lo}–${hi} cm (12h)`; }
    else if (prec >= 0.2) { nl = 'Dež'; nv = prec < 1 ? '< 1 mm (12h)' : `~${Math.round(prec)} mm (12h)`; }
    else { nl = 'Brez padavin'; nv = 'v 12 urah'; }
  }
  $('#wxNextL').textContent = nl; $('#wxNextV').textContent = nv; $('#wxNextV').hidden = !nv;
  // stanje
  const wind = fresh ? (+o.metric.windSpeed || 0) / (C.stationWindKmh ? 3.6 : 1) : cur?.wind_speed_10m, hum = fresh ? o.humidity : cur?.relative_humidity_2m, pr = fresh ? o.metric.pressure : cur?.pressure_msl, sn = cur?.snow_depth;
  const stat = (icn, txt) => `<li>${ic(icn)}${txt}</li>`, na = '–';
  $('#wxStats').innerHTML = stat('wind', wind != null ? NF(wind, 1) + ' m/s' : na) + stat('drop', hum != null ? Math.round(hum) + ' %' : na) + stat('gauge', pr != null ? Math.round(pr) + ' hPa' : na) + stat('snowflake', 'Sneg: ' + (sn != null ? Math.round(sn * 100) + ' cm' : na));
  // ure
  const ol = $('#wxHours');
  if (fc) {
    const h = fc.hourly, i0 = Math.max(0, h.time.findIndex(t => t >= fc.current.time.slice(0, 13) + ':00'));
    ol.innerHTML = [0, 3, 6, 9, 12].map((k, j) => { const i = i0 + k; if (i >= h.time.length) return '<li></li>'; const t = j === 0 && T != null ? T : h.temperature_2m[i]; return `<li>${j ? h.time[i].slice(11, 13) + 'h' : 'Zdaj'}${wIcon(j === 0 ? code : h.weather_code[i], h.is_day[i] === 1)}<b>${Math.round(t)}°</b></li>`; }).join('');
  } else ol.innerHTML = '<li class="wx-err">Napoved trenutno ni dosegljiva.</li>';
  $('#wxStation').textContent = fresh ? `(${C.station})` : '(model)'; $('#ftSt').textContent = fresh ? C.station : 'model';
}
async function loadWeather() {
  const [st, fc] = await Promise.allSettled([jget(C.stationUrl, 9000), jget(OM + qs({ latitude: C.lat, longitude: C.lon, current: 'temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,weather_code,snow_depth,is_day', hourly: 'temperature_2m,weather_code,is_day,snowfall,precipitation', wind_speed_unit: 'ms', timezone: TZ, forecast_days: 2 }))]);
  WX.st = st.value || WX.st; WX.fc = fc.value || WX.fc; renderWeather();
}
async function loadStation() { try { WX.st = await jget(C.stationUrl, 9000); renderWeather(); } catch (e) {} }

async function loadModels() {
  const host = $('#chMd'), ids = C.models.map(m => m.id).join(',');
  try {
    const md = await jget(OM + qs({ latitude: C.lat, longitude: C.lon, hourly: 'snow_depth,snowfall', models: ids, timezone: TZ, forecast_days: 7 }), 15000);
    WX.md = md; renderWeather();
    const t = md.hourly.time, days = 6, x = [], full = [], colors = ['var(--s1)', 'var(--s2)', 'var(--s3)'];
    for (let d = 0; d < days; d++) { const s = t[d * 24 + 12]; if (!s) break; const [, mo, da] = s.slice(0, 10).split('-'); x.push(`${+da}. ${+mo}.`); full.push(`${+da}. ${+mo}., poldne`); }
    const series = C.models.map((m, k) => { const a = md.hourly['snow_depth_' + m.id]; if (!a || !a.some(v => v != null)) return null; return { name: m.name, color: colors[k], v: x.map((_, d) => Math.round((a[d * 24 + 12] ?? 0) * 1000) / 10) }; }).filter(Boolean);
    if (!series.length) throw new Error('prazno');
    lineChart(host, { label: 'Napoved snežne odeje po vremenskih modelih za naslednjih 6 dni, v centimetrih', x, xTip: full, xEvery: 1, ticks: true, floorMax: 20, fmtAxis: v => v + ' cm', fmtTip: v => NF(v, dec(v)) + ' cm', dots: 'all', series, pl: 46 });
    $('#lgMd').innerHTML = series.map(s => `<span><i style="border-color:${s.color}"></i>${esc(s.name)}</span>`).join(''); 
  } catch (e) { host.innerHTML = '<p class="note" style="padding-top:20px;text-align:center">Modeli trenutno niso dosegljivi.</p>'; }
}

async function loadCamera() {
  const cc = C.camera; $('#camName').textContent = cc.name;
  const view = $('#camView'), live = $('#camLive');
  if (cc.pageUrl) { const a = $('#camOpen'); a.href = cc.pageUrl; a.hidden = false; }
  if (cc.imageUrl) {
    const img = new Image(); img.alt = 'Slika kamere ' + cc.name; img.onload = () => { $$('img', view).forEach(i => i.remove()); view.append(img); live.classList.add('on'); $('span', live).textContent = 'V ŽIVO'; }; img.onerror = () => { live.classList.remove('on'); $('span', live).textContent = 'BREZ SLIKE'; };
    img.src = cc.imageUrl + (cc.imageUrl.includes('?') ? '&' : '?') + 't=' + Date.now();
  }
  try {
    const r = await jget(OM + qs({ latitude: cc.lat, longitude: cc.lon, current: 'temperature_2m,wind_speed_10m,snow_depth', wind_speed_unit: 'ms', timezone: TZ }));
    const c = r.current; $('#camStats').innerHTML = `<li>${ic('snowflake')}${Math.round(c.snow_depth * 100)} cm</li><li>${ic('gauge')}${NF(c.temperature_2m, 1)} °C</li><li>${ic('wind')}${Math.round(c.wind_speed_10m)} m/s</li>`;
  } catch (e) { $('#camStats').innerHTML = '<li>Razmere niso dosegljive</li>'; }
}

/* ===================== 7 · ZAGON ===================== */
function init() {
  const o = C.owner; $('#meName').textContent = o.full; $('#meRole').textContent = o.role; $('#quote').textContent = C.quote;
  const av = $('#avatar'); if (o.avatar) { av.style.backgroundImage = `url("${o.avatar}")`; av.textContent = ''; } else av.textContent = o.full.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  $('#wxPlace').textContent = C.place; $('#wxStation').textContent = `(${C.station})`; $$('#wxOpen,#wxMore').forEach(a => a.href = C.detailUrl);
  heroScene($('#heroArt')); sideScene($('#sideArt')); wxScene($('#wxArt')); camScene($('#camArt'));
  $$('.card').forEach((c, i) => c.style.setProperty('--i', i));
  tickClock(); sun(); setInterval(tickClock, 15e3); setInterval(sun, 36e5);
  renderKpis(); renderMarketing(); renderEcom(); renderAI(); renderGoals(); renderContent(); renderHealth(); renderFinance(); renderProjects();
  initCal(); initTasks(); initSwitches(); initSearch(); initChrome();
  loadWeather(); loadModels(); loadCamera();
  setInterval(loadStation, 60e3); setInterval(() => { loadWeather(); loadModels(); loadCamera(); }, 10 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tickClock(); loadStation(); } });
}
init();
})();
