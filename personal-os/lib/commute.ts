'use client';
import { useEffect, useState } from 'react';

/** Vožnja Rečica ob Savinji → Zgornji Brnik: pot (OSRM, brez prometa) + vreme vzdolž poti (Open-Meteo). */
export interface Pt { name: string; lat: number; lon: number }
export const HOME: Pt = { name: 'Rečica ob Savinji', lat: 46.3258, lon: 14.9211 };
export const WORK: Pt = { name: 'Zgornji Brnik', lat: 46.2285, lon: 14.469 };
const FALLBACK_MID: Pt = { name: 'Trojane', lat: 46.1914, lon: 14.9125 };

export interface Route { min: number; km: number; mid: Pt; via: string }
export interface Slot { pt: Pt; at: Date; temp: number; precip: number; snow: number; gust: number; rh: number; code: number }
export type Risk = 'ok' | 'warn' | 'bad';
export interface Leg { depart: Date; slots: Slot[]; risk: Risk; reasons: string[] }

const rc = new Map<string, { at: number; v: unknown }>();
async function cached<T>(key: string, ttl: number, f: () => Promise<T>): Promise<T> { const c = rc.get(key); if (c && Date.now() - c.at < ttl) return c.v as T; const v = await f(); rc.set(key, { at: Date.now(), v }); return v; }

export function parseRoutes(j: { routes?: any[] }): Route[] {
  return (j.routes ?? []).map((r): Route => {
    const g: [number, number][] = r.geometry?.coordinates ?? []; const m = g[Math.floor(g.length / 2)];
    return { min: Math.round(r.duration / 60), km: Math.round(r.distance / 100) / 10, mid: m ? { name: 'Midway', lat: m[1], lon: m[0] } : FALLBACK_MID, via: String(r.legs?.[0]?.summary ?? '') };
  }).sort((a, b) => a.min - b.min);
}
export const fetchRoutes = () => cached('routes', 6 * 3600e3, async () => {
  const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${HOME.lon},${HOME.lat};${WORK.lon},${WORK.lat}?overview=simplified&geometries=geojson&alternatives=3`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`); const d = parseRoutes(await r.json()); if (!d.length) throw new Error('no route'); return d;
});

export function parseWx(arr: any[], pts: Pt[]) {
  return pts.map((pt, i) => { const h = arr[i]?.hourly; return { pt, t: (h?.time ?? []) as string[], temp: h?.temperature_2m ?? [], precip: h?.precipitation ?? [], snow: h?.snowfall ?? [], gust: h?.wind_gusts_10m ?? [], rh: h?.relative_humidity_2m ?? [], code: h?.weather_code ?? [] }; });
}
export type Wx = ReturnType<typeof parseWx>;
export const fetchWx = (pts: Pt[]) => cached('wx' + pts.map((p) => p.lat.toFixed(2) + p.lon.toFixed(2)).join(), 10 * 60e3, async () => {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pts.map((p) => p.lat.toFixed(4)).join(',')}&longitude=${pts.map((p) => p.lon.toFixed(4)).join(',')}&hourly=temperature_2m,precipitation,snowfall,wind_gusts_10m,relative_humidity_2m,weather_code&forecast_days=3&timezone=Europe%2FLjubljana&wind_speed_unit=kmh`);
  if (!r.ok) { let m = ''; try { m = (await r.json()).reason ?? ''; } catch { /* */ } throw new Error(m || `HTTP ${r.status}`); }
  const j = await r.json(); return parseWx(Array.isArray(j) ? j : [j], pts);
});

/** Naslednji odhod: danes ob uri, če še ni minil (+ okno), sicer jutri. Vsak dan (po navodilu). */
export function nextDeparture(hhmm: string, now: Date, graceMin = 20): Date {
  const [h, m] = hhmm.split(':').map(Number); const d = new Date(now); d.setHours(h, m, 0, 0);
  if (now.getTime() > d.getTime() + graceMin * 60e3) d.setDate(d.getDate() + 1); return d;
}
const SNOWY = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86]; const FOGGY = [45, 48];
const hourIdx = (t: string[], at: Date) => { const k = new Date(at.getTime() - at.getTimezoneOffset() * 60e3).toISOString().slice(0, 13); const i = t.findIndex((x) => x.startsWith(k)); return i; };

export function legFor(wx: Wx, depart: Date, minutes: number): Leg {
  const n = wx.length; const slots: Slot[] = [];
  wx.forEach((w, i) => { const at = new Date(depart.getTime() + (minutes * 60e3 * i) / Math.max(1, n - 1)); const ix = hourIdx(w.t, at); if (ix < 0) return; slots.push({ pt: w.pt, at, temp: w.temp[ix], precip: w.precip[ix], snow: w.snow[ix], gust: w.gust[ix], rh: w.rh[ix], code: w.code[ix] }); });
  const reasons: string[] = []; let risk: Risk = 'ok'; const up = (r: Risk) => { if (r === 'bad' || (r === 'warn' && risk === 'ok')) risk = r; };
  for (const s of slots) {
    const where = s.pt.name;
    if (s.temp <= 1 && (s.precip > 0 || s.snow > 0 || SNOWY.includes(s.code))) { up('bad'); reasons.push(`${where}: ${Math.round(s.temp)}°C z ${s.snow > 0 || SNOWY.includes(s.code) ? 'snow/freezing rain' : 'rain'} – ice risk`); }
    else if (s.temp <= 2 && s.rh >= 90) { up('warn'); reasons.push(`${where}: ${Math.round(s.temp)}°C, vlaga ${Math.round(s.rh)} % – possible frost`); }
    if (s.snow > 0 && s.temp > 1) { up('warn'); reasons.push(`${where}: snow ${s.snow} cm/h`); }
    if (s.precip >= 2) { up('warn'); reasons.push(`${where}: heavy rain ${s.precip} mm/h`); }
    if (s.gust >= 70) { up('warn'); reasons.push(`${where}: gusts ${Math.round(s.gust)} km/h`); }
    if (FOGGY.includes(s.code)) { up('warn'); reasons.push(`${where}: fog`); }
  }
  return { depart, slots, risk, reasons: Array.from(new Set(reasons)) };
}

export function useCommute(enabled = true) {
  const [st, setSt] = useState<{ routes?: Route[]; wx?: Wx; routeErr?: string; wxErr?: string; loading: boolean }>({ loading: true }); const [k, setK] = useState(0);
  useEffect(() => {
    if (!enabled) return; let on = true; setSt((p) => ({ ...p, loading: true }));
    (async () => {
      let routes: Route[] | undefined; let routeErr: string | undefined;
      try { routes = await fetchRoutes(); } catch (e) { routeErr = String((e as Error).message ?? e); }
      const mid = routes?.[0]?.mid ?? FALLBACK_MID; let wx: Wx | undefined; let wxErr: string | undefined;
      try { wx = await fetchWx([HOME, mid, WORK]); } catch (e) { wxErr = String((e as Error).message ?? e); }
      if (on) setSt({ routes, wx, routeErr, wxErr, loading: false });
    })();
    return () => { on = false; };
  }, [enabled, k]);
  return { ...st, retry: () => { rc.clear(); setK((x) => x + 1); } };
}
