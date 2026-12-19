import { series, rng } from '@/lib/utils';

export const LOCATIONS = ['Rečica ob Savinji', 'Ljubno', 'Mozirje', 'Golte'] as const;
export type Loc = (typeof LOCATIONS)[number];
const LOC_BASE: Record<Loc, { t: number; alt: number; snow: number; seed: number }> = {
  'Rečica ob Savinji': { t: 3, alt: 350, snow: 4, seed: 11 },
  Ljubno: { t: 2, alt: 420, snow: 7, seed: 22 },
  Mozirje: { t: 3.5, alt: 340, snow: 3, seed: 33 },
  Golte: { t: -4, alt: 1500, snow: 58, seed: 44 },
};
export const MODELS = ['ECMWF', 'GFS', 'ICON', 'MTR'] as const;
export const MODEL_COLORS: Record<string, string> = { ECMWF: '#35A7E8', GFS: '#E5A33B', ICON: '#28B985', MTR: '#B58CF0', Observed: '#E8EDF3' };

export const stationNow = (loc: Loc) => {
  const b = LOC_BASE[loc];
  return { temp: b.t + 0.4, feels: b.t - 2.8, hum: loc === 'Golte' ? 71 : 84, pressure: 1016.4, wind: 9, gust: 24, windDir: 'SW', rain24: loc === 'Golte' ? 0 : 1.2, uv: 0.8, dew: b.t - 2.1, alt: b.alt };
};

export const hourly24 = (loc: Loc) => {
  const b = LOC_BASE[loc];
  const t = series(b.seed, 24, b.t, 1.6, 0.05);
  const w = series(b.seed + 1, 24, 9, 4, 0, 0);
  const rain = series(b.seed + 2, 24, 0.2, 0.5, 0, 0);
  return t.map((v, i) => ({ h: `${String(i).padStart(2, '0')}:00`, temp: +(v + Math.sin((i - 6) / 24 * Math.PI * 2) * 2.2).toFixed(1), wind: +w[i].toFixed(0), gust: +(w[i] * 1.8).toFixed(0), rain: +rain[i].toFixed(1) }));
};

export const forecast10 = (loc: Loc) => {
  const b = LOC_BASE[loc];
  const r = rng(b.seed + 7);
  const names = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'];
  const cond = ['Cloudy', 'Rain', 'Snow', 'Clear', 'Cloudy', 'Light snow', 'Clear', 'Cloudy', 'Rain', 'Cloudy'];
  return names.map((d, i) => { const hi = +(b.t + 3 + (r() - 0.5) * 5).toFixed(0); return { day: d, cond: cond[i], hi, lo: hi - 5 - Math.round(r() * 2), precip: +(r() * (i % 3 === 1 ? 12 : 4)).toFixed(1), prob: Math.round(20 + r() * 70) }; });
};

/** Model Comparison Engine: vsak model ima svojo napoved + razpon. */
export const modelRuns = (loc: Loc, variable: 'temp' | 'precip') => {
  const b = LOC_BASE[loc];
  const base = variable === 'temp' ? b.t : 1.5;
  const per = MODELS.map((m, mi) => series(b.seed * 10 + mi + (variable === 'temp' ? 0 : 50), 10, base, variable === 'temp' ? 2.2 : 3, 0, variable === 'temp' ? -30 : 0));
  return Array.from({ length: 10 }, (_, i) => {
    const vals = per.map((p) => p[i]);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const row: Record<string, number | string> = { d: `D+${i}`, lo: +lo.toFixed(1), spread: +(hi - lo).toFixed(1) };
    MODELS.forEach((m, mi) => (row[m] = +per[mi][i].toFixed(1)));
    row.agree = Math.max(20, Math.round(100 - (hi - lo) * (variable === 'temp' ? 11 : 9)));
    return row;
  });
};

export const ensemble = (loc: Loc) => {
  const b = LOC_BASE[loc];
  const members = Array.from({ length: 12 }, (_, k) => series(b.seed * 3 + k, 15, b.t, 2.4 + k * 0.12, 0.05 * k - 0.3));
  return Array.from({ length: 15 }, (_, i) => {
    const row: Record<string, number | string> = { d: `D+${i}` };
    members.forEach((m, k) => (row[`m${k}`] = +m[i].toFixed(1)));
    const v = members.map((m) => m[i]).sort((a, c) => a - c);
    row.mean = +(v.reduce((a, c) => a + c, 0) / v.length).toFixed(1);
    row.p10 = +v[1].toFixed(1); row.p90 = +v[10].toFixed(1);
    return row;
  });
};

export const verification = (loc: Loc) => {
  const b = LOC_BASE[loc];
  const rows = MODELS.map((m, i) => ({ model: m, mae: +(1.1 + ((b.seed + i * 7) % 9) / 10).toFixed(2), bias: +(((b.seed + i * 5) % 7) / 10 - 0.3).toFixed(2), precipHit: 62 + ((b.seed + i * 11) % 24), n: 180 }));
  const over = Array.from({ length: 30 }, (_, d) => { const row: Record<string, number | string> = { d: `${d + 1}` }; MODELS.forEach((m, i) => (row[m] = +Math.abs(series(b.seed + i * 3, 30, 1.6, 1.0)[d]).toFixed(2))); return row; });
  return { rows, over };
};

export const snowDepth = (days: number) => {
  const r = series(91, days, 48, 7, 0.45, 0);
  return r.map((v, i) => ({ d: `${i + 1}`, depth: Math.round(v), fresh: Math.round(Math.max(0, (series(92, days, 2, 6)[i]))) }));
};
export const SNOW_STATIONS = [
  { name: 'Golte – top station', depth: 78, fresh24: 6, tempC: -6, quality: 'Powder' },
  { name: 'Golte – mid station', depth: 58, fresh24: 4, tempC: -4, quality: 'Packed powder' },
  { name: 'Ljubno', depth: 7, fresh24: 1, tempC: 1, quality: 'Wet' },
  { name: 'Črnivec pass', depth: 24, fresh24: 3, tempC: -2, quality: 'Packed' },
];

export const climateMonthly = Array.from({ length: 12 }, (_, i) => ({ m: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i], temp: +(6 + Math.sin((i - 3.5) / 12 * Math.PI * 2) * 11).toFixed(1), normal: +(5 + Math.sin((i - 3.5) / 12 * Math.PI * 2) * 10.5).toFixed(1), precip: Math.round(90 + 55 * Math.sin((i - 2) / 12 * Math.PI * 2) + (i === 10 ? 50 : 0)) }));

export const ALERTS = [
  { id: 'w1', level: 'Yellow', type: 'Wind', area: 'Savinjska', from: 'Today 18:00', to: 'Tomorrow 04:00', text: 'Gusts up to 85 km/h on exposed ridges.' },
  { id: 'w2', level: 'Yellow', type: 'Snow / ice', area: 'Gornja Savinjska', from: 'Sun 06:00', to: 'Sun 20:00', text: '10–20 cm of snow above 900 m.' },
  { id: 'w3', level: 'Green', type: 'Thunderstorm', area: 'Savinjska', from: '—', to: '—', text: 'No active warning.' },
];
export const RECORDS = [
  { id: 'r1', metric: 'Max temperature', value: '36.8 °C', date: '2026-07-24', loc: 'Rečica ob Savinji', series: 'IREICA1' },
  { id: 'r2', metric: 'Min temperature', value: '−14.2 °C', date: '2026-01-19', loc: 'Rečica ob Savinji', series: 'IREICA1' },
  { id: 'r3', metric: 'Max gust', value: '112 km/h', date: '2026-03-02', loc: 'Golte', series: 'Station' },
  { id: 'r4', metric: 'Daily precipitation', value: '96.4 mm', date: '2026-09-04', loc: 'Mozirje', series: 'IREICA1' },
  { id: 'r5', metric: 'Max snow depth', value: '212 cm', date: '2026-02-11', loc: 'Golte', series: 'Station' },
  { id: 'r6', metric: 'Lowest pressure', value: '982.1 hPa', date: '2026-03-02', loc: 'Rečica ob Savinji', series: 'IREICA1' },
  { id: 'r7', metric: 'Wettest month', value: '312 mm', date: '2026-11', loc: 'Ljubno', series: 'Station' },
  { id: 'r8', metric: 'Max temperature', value: '34.1 °C', date: '2025-08-13', loc: 'Mozirje', series: 'Station' },
];
