'use client';
import { useEffect, useState } from 'react';
import type { Loc } from '@/data/demo/weather';

/** Pravi podatki: Open-Meteo (brez ključa). IREICA1 postaje ne beremo – "current" je modelska analiza na lokaciji. */
export const COORDS: Record<Loc, { lat: number; lon: number; elev: number }> = {
  'Rečica ob Savinji': { lat: 46.33, lon: 14.92, elev: 350 },
  Ljubno: { lat: 46.35, lon: 14.83, elev: 420 },
  Mozirje: { lat: 46.34, lon: 14.96, elev: 340 },
  Golte: { lat: 46.36, lon: 14.93, elev: 1500 },
};
export const wmo = (c: number) => (c === 0 ? 'Clear' : c <= 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Rain' : c <= 86 ? 'Light snow' : 'Thunderstorm');
export const LIVE_MODELS = { ECMWF: 'ecmwf_ifs025', GFS: 'gfs_seamless', ICON: 'icon_seamless' } as const;
export type LiveModel = keyof typeof LIVE_MODELS;

export interface LiveWeather {
  fetchedAt: number;
  current: { temp: number; feels: number; hum: number; pressure: number; wind: number; gust: number; windDir: string; rain: number };
  hourly: { h: string; temp: number; wind: number; gust: number; rain: number }[];
  daily: { day: string; hi: number; lo: number; precip: number; prob: number; code: number }[];
  /** po modelih: dnevna povprečna T in vsota padavin, D+0..D+9 */
  models: Record<LiveModel, { temp: number[]; precip: number[] }>;
  ensemble: Record<string, number | string>[];
}
type Obj = Record<string, number[] | string[]>;
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const q = (o: Record<string, string | number>) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');

/** Združi urne vrednosti v dnevne (po indeksu dneva 0..n-1; ura 0–23 → ista skupina). */
export function byDay(values: number[], days: number, fn: 'mean' | 'sum'): number[] {
  return Array.from({ length: days }, (_, d) => {
    const s = values.slice(d * 24, d * 24 + 24).filter((v) => Number.isFinite(v));
    if (!s.length) return 0;
    const t = s.reduce((a, b) => a + b, 0);
    return +(fn === 'mean' ? t / s.length : t).toFixed(1);
  });
}

export function parseLive(main: { current?: Record<string, number>; hourly?: Obj; daily?: Obj }, models: { hourly?: Obj }, ens: { hourly?: Obj } | null): LiveWeather {
  const c = main.current ?? {};
  const hr = (main.hourly ?? {}) as Record<string, (number | string)[]>;
  const times = (hr.time ?? []) as string[];
  const nowIdx = Math.max(24, times.findIndex((t) => new Date(t) > new Date()) - 1);
  const slice = (k: string) => (hr[k] ?? []).slice(Math.max(0, nowIdx - 23), nowIdx + 1) as number[];
  const t24 = slice('temperature_2m'), w24 = slice('wind_speed_10m'), g24 = slice('wind_gusts_10m'), r24 = slice('precipitation');
  const hourly = t24.map((t, i) => ({ h: (times[Math.max(0, nowIdx - 23) + i] ?? '').slice(11, 16), temp: num(t), wind: Math.round(num(w24[i])), gust: Math.round(num(g24[i])), rain: num(r24[i]) }));
  const d = (main.daily ?? {}) as Record<string, (number | string)[]>;
  const dt = (d.time ?? []) as string[];
  const first = dt.length > 10 ? 1 : 0; // past_days=1 → preskoči včeraj
  const daily = dt.slice(first, first + 10).map((t, i) => ({ day: new Date(t).toLocaleDateString('en-GB', { weekday: 'short' }), hi: Math.round(num(d.temperature_2m_max?.[first + i])), lo: Math.round(num(d.temperature_2m_min?.[first + i])), precip: +num(d.precipitation_sum?.[first + i]).toFixed(1), prob: Math.round(num(d.precipitation_probability_max?.[first + i])), code: num(d.weather_code?.[first + i]) }));
  const mh = (models.hourly ?? {}) as Record<string, number[]>;
  const out = {} as LiveWeather['models'];
  (Object.keys(LIVE_MODELS) as LiveModel[]).forEach((m) => {
    out[m] = { temp: byDay(mh[`temperature_2m_${LIVE_MODELS[m]}`] ?? [], 10, 'mean'), precip: byDay(mh[`precipitation_${LIVE_MODELS[m]}`] ?? [], 10, 'sum') };
  });
  const eh = ((ens?.hourly ?? {}) as Record<string, number[]>);
  const memberKeys = Object.keys(eh).filter((k) => /^temperature_2m_member\d+/.test(k)).slice(0, 12);
  const days = memberKeys.length ? Math.floor((eh[memberKeys[0]]?.length ?? 0) / 24) : 0;
  const mem = memberKeys.map((k) => byDay(eh[k], days, 'mean'));
  const ensemble = Array.from({ length: Math.min(days, 15) }, (_, i) => {
    const row: Record<string, number | string> = { d: `D+${i}` };
    mem.forEach((m, k) => (row[`m${k}`] = m[i]));
    const v = mem.map((m) => m[i]).sort((a, b) => a - b);
    row.mean = +(v.reduce((a, b) => a + b, 0) / Math.max(1, v.length)).toFixed(1);
    row.p10 = v[Math.floor(v.length * 0.1)] ?? 0; row.p90 = v[Math.min(v.length - 1, Math.floor(v.length * 0.9))] ?? 0;
    return row;
  });
  return {
    fetchedAt: Date.now(),
    current: { temp: num(c.temperature_2m), feels: num(c.apparent_temperature), hum: Math.round(num(c.relative_humidity_2m)), pressure: +num(c.pressure_msl).toFixed(1), wind: Math.round(num(c.wind_speed_10m)), gust: Math.round(num(c.wind_gusts_10m)), windDir: DIRS[Math.round(num(c.wind_direction_10m) / 45) % 8], rain: +num(c.precipitation).toFixed(1) },
    hourly, daily, models: out, ensemble,
  };
}

const TTL = 10 * 60 * 1000;
const mem = new Map<string, { at: number; data: LiveWeather }>();

export async function fetchLive(loc: Loc, signal?: AbortSignal): Promise<LiveWeather> {
  const hit = mem.get(loc);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  try { const s = sessionStorage.getItem(`om:${loc}`); if (s) { const p = JSON.parse(s); if (Date.now() - p.at < TTL) { mem.set(loc, p); return p.data; } } } catch { /* ni cache */ }
  const { lat, lon, elev } = COORDS[loc];
  const base = { latitude: lat, longitude: lon, elevation: elev, timezone: 'Europe/Ljubljana', wind_speed_unit: 'kmh' };
  const get = async (url: string) => { const r = await fetch(url, { signal }); const j = await r.json(); if (!r.ok || j?.error) throw new Error(j?.reason ?? `HTTP ${r.status}`); return j; };
  const [main, models, ens] = await Promise.all([
    get(`https://api.open-meteo.com/v1/forecast?${q({ ...base, current: 'temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation', hourly: 'temperature_2m,precipitation,wind_speed_10m,wind_gusts_10m', daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code', past_days: 1, forecast_days: 10 })}`),
    get(`https://api.open-meteo.com/v1/forecast?${q({ ...base, hourly: 'temperature_2m,precipitation', models: Object.values(LIVE_MODELS).join(','), forecast_days: 10 })}`),
    get(`https://ensemble-api.open-meteo.com/v1/ensemble?${q({ ...base, hourly: 'temperature_2m', models: 'ecmwf_ifs025', forecast_days: 15 })}`).catch(() => null),
  ]);
  const data = parseLive(main, models, ens);
  mem.set(loc, { at: Date.now(), data });
  try { sessionStorage.setItem(`om:${loc}`, JSON.stringify({ at: Date.now(), data })); } catch { /* quota */ }
  return data;
}

export type LiveState = { status: 'loading' } | { status: 'live'; data: LiveWeather } | { status: 'error'; error: string };
export function useLiveWeather(loc: Loc, enabled = true): LiveState & { retry: () => void } {
  const [st, setSt] = useState<LiveState>({ status: 'loading' });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const ac = new AbortController();
    setSt({ status: 'loading' });
    fetchLive(loc, ac.signal).then((data) => setSt({ status: 'live', data })).catch((e) => { if (!ac.signal.aborted) setSt({ status: 'error', error: String(e?.message ?? e) }); });
    return () => ac.abort();
  }, [loc, n, enabled]);
  return { ...st, retry: () => { mem.delete(loc); try { sessionStorage.removeItem(`om:${loc}`); } catch { /* */ } setN((x) => x + 1); } };
}
