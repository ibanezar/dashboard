import { series, rng } from '@/lib/utils';

export const COUNTRIES = ['All', 'DE', 'AT', 'SI', 'HR', 'IT'] as const;
export const PRODUCTS = ['All', 'Winter Bundle', 'Rain Shell', 'Thermal Layer', 'Gift Card'] as const;
export const PLATFORMS = ['All', 'Meta', 'Google'] as const;

export interface Campaign { id: string; name: string; platform: 'Meta' | 'Google'; country: string; product: string; status: 'Active' | 'Learning' | 'Paused'; spend: number; revenue: number; impressions: number; clicks: number; conv: number; ctr: number; cpc: number; cpm: number; cpa: number; roas: number; }
const defs: [string, 'Meta' | 'Google', string, string, 'Active' | 'Learning' | 'Paused', number][] = [
  ['Winter-Bundle DE – Prospecting', 'Meta', 'DE', 'Winter Bundle', 'Active', 420],
  ['Winter-Bundle AT – Prospecting', 'Meta', 'AT', 'Winter Bundle', 'Active', 260],
  ['Retarget AT 30d', 'Meta', 'AT', 'Rain Shell', 'Active', 140],
  ['Rain Shell SI – Broad', 'Meta', 'SI', 'Rain Shell', 'Learning', 90],
  ['Thermal Layer HR – UGC', 'Meta', 'HR', 'Thermal Layer', 'Active', 120],
  ['PMax – Winter Bundle DE', 'Google', 'DE', 'Winter Bundle', 'Active', 380],
  ['PMax – Rain Shell AT', 'Google', 'AT', 'Rain Shell', 'Active', 210],
  ['Search – Brand SI', 'Google', 'SI', 'Gift Card', 'Active', 60],
  ['Search – Thermal IT', 'Google', 'IT', 'Thermal Layer', 'Paused', 70],
];
export const campaigns = (days: number): Campaign[] =>
  defs.map(([name, platform, country, product, status, daily], i) => {
    const r = rng(100 + i);
    const spend = Math.round(daily * days * (0.9 + r() * 0.2));
    const roas = +(1.8 + r() * 3.2 + (platform === 'Google' ? 0.3 : 0)).toFixed(2);
    const cpm = +(7 + r() * 9).toFixed(2);
    const impressions = Math.round((spend / cpm) * 1000);
    const ctr = +(0.9 + r() * 1.9).toFixed(2);
    const clicks = Math.round(impressions * ctr / 100);
    const revenue = Math.round(spend * roas);
    const conv = Math.max(1, Math.round(revenue / (48 + r() * 30)));
    return { id: `c${i}`, name, platform, country, product, status, spend, revenue, impressions, clicks, conv, ctr, cpc: +(spend / clicks).toFixed(2), cpm, cpa: +(spend / conv).toFixed(2), roas };
  });

export const adTrend = (days: number, platform: string) => {
  const sp = series(platform === 'Google' ? 5 : 3, days, platform === 'Google' ? 95 : 140, 28, 0.4, 20);
  const ro = series(platform === 'Google' ? 6 : 4, days, 3.4, 0.8, 0.005, 1);
  return sp.map((s, i) => ({ d: `${i + 1}`, spend: Math.round(s), revenue: Math.round(s * ro[i]), roas: +ro[i].toFixed(2) }));
};

export const adSets = [
  { id: 'as1', name: 'Broad 25–54 DE', campaign: 'Winter-Bundle DE – Prospecting', spend: 4120, roas: 4.1, ctr: 1.9, cpa: 14.2, status: 'Active' },
  { id: 'as2', name: 'Interest: Skiing', campaign: 'Winter-Bundle DE – Prospecting', spend: 3330, roas: 3.3, ctr: 1.5, cpa: 17.9, status: 'Active' },
  { id: 'as3', name: 'LAL 2% purchasers', campaign: 'Winter-Bundle AT – Prospecting', spend: 2980, roas: 4.6, ctr: 2.1, cpa: 12.8, status: 'Active' },
  { id: 'as4', name: 'Viewers 30d', campaign: 'Retarget AT 30d', spend: 1830, roas: 2.1, ctr: 1.1, cpa: 29.4, status: 'Learning' },
];
export const searchTerms = [
  { term: 'winter jacket men waterproof', clicks: 1840, conv: 61, cost: 892, roas: 4.4 },
  { term: 'thermal underwear set', clicks: 1210, conv: 38, cost: 540, roas: 3.8 },
  { term: 'ski base layer', clicks: 920, conv: 22, cost: 480, roas: 2.9 },
  { term: 'rain jacket packable', clicks: 780, conv: 19, cost: 360, roas: 3.1 },
  { term: 'gift card outdoor', clicks: 210, conv: 11, cost: 60, roas: 6.2 },
  { term: 'free winter jacket', clicks: 340, conv: 0, cost: 150, roas: 0 },
];
export const assets = [
  { id: 'g1', asset: 'Headline: "Warm to −20 °C"', type: 'Headline', rating: 'Best', impr: 128000 },
  { id: 'g2', asset: 'Video 15s – snow trail', type: 'Video', rating: 'Good', impr: 94000 },
  { id: 'g3', asset: 'Image – model on ridge', type: 'Image', rating: 'Best', impr: 211000 },
  { id: 'g4', asset: 'Description: "Free returns"', type: 'Description', rating: 'Low', impr: 42000 },
];

export const ecommerce = (days: number) => {
  const rev = series(21, days, 3200, 620, 6, 600);
  const ord = rev.map((v, i) => Math.round(v / (62 + (i % 5))));
  return rev.map((v, i) => ({ d: `${i + 1}`, revenue: Math.round(v), orders: ord[i] }));
};
export const storeSales = [
  { store: 'Shop DE', revenue: 48200, orders: 742, aov: 64.9, cr: 2.7 },
  { store: 'Shop AT', revenue: 21600, orders: 330, aov: 65.5, cr: 2.9 },
  { store: 'Shop SI', revenue: 9800, orders: 168, aov: 58.3, cr: 3.4 },
  { store: 'Shop HR', revenue: 6400, orders: 121, aov: 52.9, cr: 2.2 },
];
export const topProducts = [
  { sku: 'WB-001', name: 'Winter Bundle', units: 612, revenue: 39100, margin: 41, returns: 4.2 },
  { sku: 'RS-014', name: 'Rain Shell', units: 487, revenue: 24300, margin: 38, returns: 6.8 },
  { sku: 'TL-007', name: 'Thermal Layer', units: 640, revenue: 15800, margin: 52, returns: 2.1 },
  { sku: 'GC-100', name: 'Gift Card', units: 190, revenue: 6800, margin: 100, returns: 0 },
];

export const creatives: { id: string; name: string; format: string; hook: string; angle: string; country: string; tested: string; spend: number; roas: number; ctr: number; status: string; vars: number; platform: 'Meta' | 'Google' }[] = [
  { id: 'cr1', name: 'Crossed-out cold – pastel', format: 'Static', hook: 'Stop being cold', angle: 'Pain removal', country: 'DE', tested: '2026-12-02', spend: 820, roas: 4.8, ctr: 2.4, status: 'Winner', vars: 3, platform: 'Meta' },
  { id: 'cr2', name: 'UGC unboxing – jacket', format: 'UGC', hook: '"I did not expect this"', angle: 'Social proof', country: 'AT', tested: '2026-11-28', spend: 540, roas: 3.9, ctr: 2.0, status: 'Scaling', vars: 2, platform: 'Meta' },
  { id: 'cr3', name: 'Ridge sunrise lifestyle', format: 'Lifestyle', hook: 'Warm at 1500 m', angle: 'Aspiration', country: 'DE', tested: '2026-11-20', spend: 410, roas: 3.1, ctr: 1.5, status: 'Testing', vars: 4, platform: 'Meta' },
  { id: 'cr4', name: 'Before / after layering', format: 'Before/After', hook: 'Same hike, −12 °C', angle: 'Demonstration', country: 'HR', tested: '2026-11-18', spend: 260, roas: 2.2, ctr: 1.2, status: 'Losing', vars: 1, platform: 'Meta' },
  { id: 'cr5', name: 'Pack on snow – product', format: 'Product', hook: 'Pack it, forget it', angle: 'Convenience', country: 'SI', tested: '2026-12-08', spend: 180, roas: 3.5, ctr: 1.8, status: 'Testing', vars: 2, platform: 'Google' },
  { id: 'cr6', name: 'Founder video 30s', format: 'Video', hook: 'Why we made this', angle: 'Brand story', country: 'DE', tested: '2026-12-10', spend: 330, roas: 3.0, ctr: 1.1, status: 'Testing', vars: 1, platform: 'Google' },
];
export const countryCompare = ['DE', 'AT', 'SI', 'HR', 'IT'].map((c, i) => ({ country: c, spend: [9800, 5200, 1900, 1500, 700][i], revenue: [41800, 22100, 7100, 4900, 1600][i] }));
