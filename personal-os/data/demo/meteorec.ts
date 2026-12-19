import { series } from '@/lib/utils';
import type { ContentIdea, CalendarItem } from '@/types';

export const seoTrend = (days: number) => {
  const c = series(61, days, 1450, 260, 6, 200);
  return c.map((v, i) => ({ d: `${i + 1}`, clicks: Math.round(v), impressions: Math.round(v * (18 + (i % 4))), ctr: +(3.9 + Math.sin(i / 4) * 0.5).toFixed(2), pos: +(11.2 - i * 0.01 + Math.sin(i / 3) * 0.5).toFixed(1) }));
};
export const keywords = [
  { kw: 'vreme golte', pos: 4.2, prev: 5.1, clicks: 2810, impr: 31400, vol: 9900, diff: 22, intent: 'Info' },
  { kw: 'snežna odeja golte', pos: 9.4, prev: 8.8, clicks: 410, impr: 4200, vol: 3600, diff: 28, intent: 'Info' },
  { kw: 'napoved vreme celje', pos: 6.7, prev: 7.4, clicks: 1920, impr: 22800, vol: 12100, diff: 41, intent: 'Info' },
  { kw: 'radar padavin slovenija', pos: 7.9, prev: 7.6, clicks: 1260, impr: 18700, vol: 14800, diff: 55, intent: 'Info' },
  { kw: 'vreme ljubno ob savinji', pos: 2.1, prev: 2.3, clicks: 640, impr: 2100, vol: 880, diff: 9, intent: 'Local' },
  { kw: 'ecmwf napoved slovenija', pos: 12.6, prev: 15.1, clicks: 210, impr: 5400, vol: 1900, diff: 33, intent: 'Info' },
  { kw: 'črnivec vreme', pos: 5.5, prev: 5.9, clicks: 380, impr: 3100, vol: 1600, diff: 12, intent: 'Local' },
  { kw: 'ensemble napoved sneg', pos: 18.2, prev: 14.0, clicks: 40, impr: 2200, vol: 720, diff: 24, intent: 'Info' },
  { kw: 'ohladitev vikend', pos: 3.8, prev: 6.2, clicks: 1450, impr: 9800, vol: 6200, diff: 36, intent: 'News' },
  { kw: 'prvi sneg 2026', pos: 11.0, prev: 22.3, clicks: 520, impr: 14400, vol: 8100, diff: 30, intent: 'News' },
];
export const pages = [
  { url: '/napoved/celje/', title: 'Napoved Celje', visits: 18400, clicks: 6100, ctr: 4.6, pos: 6.7, lcp: 3.4, health: 'warning' },
  { url: '/golte/', title: 'Vreme Golte', visits: 14200, clicks: 5200, ctr: 5.9, pos: 4.2, lcp: 2.1, health: 'success' },
  { url: '/radar/', title: 'Radar padavin', visits: 11900, clicks: 3300, ctr: 3.1, pos: 7.9, lcp: 2.8, health: 'warning' },
  { url: '/blog/prvi-sneg/', title: 'Prvi sneg v Sloveniji', visits: 8700, clicks: 2800, ctr: 4.4, pos: 11.0, lcp: 1.9, health: 'success' },
  { url: '/ljubno/', title: 'Vreme Ljubno', visits: 4300, clicks: 1900, ctr: 8.4, pos: 2.1, lcp: 1.8, health: 'success' },
  { url: '/blog/ecmwf-vs-gfs/', title: 'ECMWF vs GFS', visits: 2900, clicks: 640, ctr: 2.6, pos: 12.6, lcp: 2.4, health: 'success' },
];
export const issues = [
  { id: 'is1', sev: 'critical', title: 'LCP > 2.5 s on 38 URLs', area: 'Core Web Vitals', fix: 'Lazy-load radar tiles, preload hero font' },
  { id: 'is2', sev: 'warning', title: '12 pages with duplicate meta description', area: 'On-page', fix: 'Template with location + date' },
  { id: 'is3', sev: 'warning', title: '7 URLs "Discovered – not indexed"', area: 'Indexation', fix: 'Internal links from /golte/' },
  { id: 'is4', sev: 'success', title: 'Sitemap valid – 412 URLs', area: 'Indexation', fix: '—' },
];
export const cwv = [
  { m: 'LCP', v: '2.9 s', t: '≤ 2.5 s', tone: 'warning' }, { m: 'INP', v: '168 ms', t: '≤ 200 ms', tone: 'success' }, { m: 'CLS', v: '0.04', t: '≤ 0.1', tone: 'success' }, { m: 'TTFB', v: '0.42 s', t: '≤ 0.8 s', tone: 'success' },
];
export const indexation = [{ name: 'Indexed', value: 389, color: '#28B985' }, { name: 'Discovered – not indexed', value: 7, color: '#E5A33B' }, { name: 'Excluded', value: 16, color: '#6B7889' }];

export const CONTENT_IDEAS: ContentIdea[] = [
  { id: 'ci1', title: 'Update: "Snežna odeja Golte" before Sunday snowfall', type: 'Update', reason: ['Forecast: 10–20 cm above 900 m', 'Query "snežna odeja golte" +64% w/w', 'Current position 9.4 (page 1 bottom)'], score: 92, est: '+900 clicks / mo' },
  { id: 'ci2', title: 'New: "Zakaj se modeli ne strinjajo? ECMWF, GFS, ICON"', type: 'New article', reason: ['Model disagreement flagged for Sunday', 'Low competition (difficulty 24)', 'Links to 3 existing articles'], score: 84, est: '+420 clicks / mo' },
  { id: 'ci3', title: 'New: "Prvi sneg v dolini – kdaj in kje"', type: 'New article', reason: ['Seasonal peak in 9 days', 'Last year this topic gave 14k clicks', 'No up-to-date article'], score: 88, est: '+1,200 clicks / mo' },
  { id: 'ci4', title: 'Update: "Radar padavin" FAQ and schema', type: 'Update', reason: ['CTR 3.1% below site median 4.4%', 'People-also-ask not covered'], score: 71, est: '+300 clicks / mo' },
  { id: 'ci5', title: 'New: "Veter in sunki: kaj pomeni rumeno opozorilo"', type: 'New article', reason: ['Active wind warning today', 'News intent, fast decay (publish within 24 h)'], score: 77, est: '+650 clicks / mo' },
];
export const CAL_ITEMS: CalendarItem[] = [
  { id: 'cc1', title: 'Snow cover guide (Golte)', dayIn: 2, status: 'Scheduled' }, { id: 'cc2', title: 'ECMWF vs GFS explainer', dayIn: 5, status: 'Draft' },
  { id: 'cc3', title: 'Winter driving conditions Črnivec', dayIn: 8, status: 'Idea' }, { id: 'cc4', title: 'December climate summary', dayIn: -3, status: 'Published' },
];
export const competitors = [
  { name: 'arso.gov.si', vis: 91, kw: 14800, traffic: '1.2M', gap: 'Official warnings' },
  { name: 'meteoinfo.si', vis: 54, kw: 6200, traffic: '210k', gap: 'Local pages' },
  { name: 'vreme.si', vis: 48, kw: 5100, traffic: '180k', gap: 'Content depth' },
  { name: 'meteorec.si', vis: 36, kw: 3800, traffic: '58k', gap: '—' },
];
export const monetization = [
  { src: 'Display ads', rev: 1240, share: 58, rpm: 6.2 }, { src: 'Affiliate (gear)', rev: 520, share: 24, rpm: 2.6 }, { src: 'Sponsorship', rev: 300, share: 14, rpm: 1.5 }, { src: 'Donations', rev: 80, share: 4, rpm: 0.4 },
];
export const monetTrend = series(71, 12, 1700, 260, 40, 800).map((v, i) => ({ m: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i], revenue: Math.round(v) }));
