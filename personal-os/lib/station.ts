'use client';
import { useEffect, useState } from 'react';

/** Postaja IREICA1 (Rečica ob Savinji) prek workerja api.meteorec.si. Samo zunanje meritve:
 *  worker notranjih ne vrača, tu pa jih dodatno odstranimo, če bi se kdaj pojavile. */
const API = 'https://api.meteorec.si';
const PRIVATE_KEY = /indoor|tempin|humidityin|^inside|_in$/i;
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function stripPrivate<T>(v: T): T {
  if (Array.isArray(v)) return v.map(stripPrivate) as unknown as T;
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([k]) => !PRIVATE_KEY.test(k)).map(([k, x]) => [k, stripPrivate(x)])) as T;
  return v;
}
export interface StationNow { at: number; ageMin: number; temp: number; dew: number | null; hum: number; pressure: number; wind: number; gust: number; dir: string; rainToday: number; rainRate: number; uv: number | null; solar: number | null; source: string }
export type StationHour = { h: string; temp: number; wind: number; gust: number; rain: number };
export interface StationData { now: StationNow; hourly: StationHour[] }
const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

export function parseStation(cur: { observations?: Record<string, unknown>[] }, hourly: { observations?: Record<string, unknown>[] } | null): StationData | null {
  const o = stripPrivate(cur.observations?.[0]) as Record<string, unknown> | undefined;
  const m = (o?.metric ?? {}) as Record<string, unknown>;
  if (!o || n(m.temp) === null) return null;
  const at = new Date(String(o.obsTimeUtc)).getTime();
  const now: StationNow = { at, ageMin: Math.round((Date.now() - at) / 60000), temp: m.temp as number, dew: n(m.dewpt), hum: Math.round(n(o.humidity) ?? 0), pressure: +(n(m.pressure) ?? 0).toFixed(1), wind: Math.round(n(m.windSpeed) ?? 0), gust: Math.round(n(m.windGust) ?? 0), dir: DIRS[Math.round((n(o.winddir) ?? 0) / 45) % 8], rainToday: +(n(m.precipTotal) ?? 0).toFixed(1), rainRate: n(m.precipRate) ?? 0, uv: n(o.uv), solar: n(m.solarRadiation), source: String(o.softwareType ?? 'Ecowitt') };
  const rows = (stripPrivate(hourly?.observations ?? []) as Record<string, unknown>[]).slice(-24);
  const fresh = rows.length >= 12 && Date.now() - new Date(String(rows[rows.length - 1].obsTimeUtc)).getTime() < 6 * 3600e3;
  let prev = 0;
  const hr: StationHour[] = fresh ? rows.map((r) => { const mm = (r.metric ?? {}) as Record<string, unknown>; const cum = n(mm.precipTotal) ?? 0; const rain = cum >= prev ? cum - prev : cum; prev = cum; return { h: String(r.obsTimeLocal ?? '').slice(11, 16), temp: n(mm.tempAvg) ?? 0, wind: Math.round(n(mm.windspeedAvg) ?? 0), gust: Math.round(n(mm.windgustHigh) ?? 0), rain: +rain.toFixed(1) }; }) : [];
  return { now, hourly: hr };
}

let cache: { at: number; data: StationData } | null = null;
export async function fetchStation(signal?: AbortSignal): Promise<StationData> {
  if (cache && Date.now() - cache.at < 120000) return cache.data;
  const get = async (p: string) => { const r = await fetch(API + p, { signal }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); };
  const [cur, hr] = await Promise.all([get('/current'), get('/hourly').catch(() => null)]);
  const d = parseStation(cur, hr);
  if (!d) throw new Error('Station returned no outdoor temperature');
  cache = { at: Date.now(), data: d };
  return d;
}
export type StationState = { status: 'loading' | 'off' } | { status: 'live'; data: StationData } | { status: 'error'; error: string };
export function useStation(enabled = true): StationState & { retry: () => void } {
  const [st, setSt] = useState<StationState>({ status: enabled ? 'loading' : 'off' });
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!enabled) { setSt({ status: 'off' }); return; }
    const ac = new AbortController(); setSt({ status: 'loading' });
    fetchStation(ac.signal).then((data) => setSt({ status: 'live', data })).catch((e) => { if (!ac.signal.aborted) setSt({ status: 'error', error: String(e?.message ?? e) }); });
    return () => ac.abort();
  }, [enabled, k]);
  return { ...st, retry: () => { cache = null; setK((x) => x + 1); } };
}
