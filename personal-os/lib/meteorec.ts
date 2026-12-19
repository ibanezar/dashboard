'use client';
import { useEffect, useState } from 'react';

/** Javni endpointi tvojega workerja api.meteorec.si (CORS odprt, brez ključa). Vir opozoril in radarja: ARSO / EUMETNET OPERA. */
export const API = 'https://api.meteorec.si';

export interface ArsoAlert { level: 'green' | 'yellow' | 'orange' | 'red'; type: string; label: string; text: string; desc: string; more: string; timeStr: string; start: number; end: number }
const LABEL: Record<string, string> = { WarningRain: 'Rain', WarningWind: 'Wind', WarningAvalanche: 'Avalanche', WarningCoastal: 'Coastal event', WarningSnowIce: 'Snow / ice', WarningThunderstorm: 'Thunderstorm', WarningHighTemp: 'High temperature', WarningLowTemp: 'Low temperature', WarningFog: 'Fog', WarningForestFire: 'Forest fire' };
export const parseArso = (j: { alerts?: Record<string, string>[] }): ArsoAlert[] =>
  (j.alerts ?? []).map((a) => ({ level: (['yellow', 'orange', 'red'].includes(a.level) ? a.level : 'green') as ArsoAlert['level'], type: a.type, label: LABEL[a.type] ?? a.type.replace(/^Warning/, ''), text: a.text, desc: a.desc, more: a.more, timeStr: a.timeStr, start: Date.parse(a.validStart), end: Date.parse(a.validEnd) }))
    .filter((a) => !Number.isNaN(a.end) && a.end > Date.now());

export interface NowcastVillage { id: string; name: string; now: number; rainIn: number | null; thunder: boolean; track: { t: number; mmh: number }[] }
export interface Nowcast { ts: number; ageMin: number; moveKmh: number; villages: NowcastVillage[] }
export const parseNowcast = (j: { ts?: string; starost_min?: number; premik?: { kmh: number }; vasi?: Record<string, unknown>[] }): Nowcast => ({
  ts: Date.parse(j.ts ?? ''), ageMin: j.starost_min ?? 0, moveKmh: j.premik?.kmh ?? 0,
  villages: (j.vasi ?? []).map((v) => ({ id: String(v.id), name: String(v.ime), now: Number(v.zdajMmh ?? 0), rainIn: typeof v.dez === 'number' ? v.dez : null, thunder: !!v.toca || typeof v.nevihta === 'number',
    track: ((v.potek as { t: number; mmh: number }[]) ?? []).map((p) => ({ t: p.t, mmh: p.mmh })) })),
});

export interface Radar { frames: { stamp: string; time: number }[]; bounds: [[number, number], [number, number]]; legend: { mmh: number; color: string }[]; ageMin: number; sources: string[] }
export const parseRadar = (j: Record<string, unknown>): Radar => ({
  frames: ((j.okvirji as { zig: string; cas: string }[]) ?? []).map((f) => ({ stamp: f.zig, time: Date.parse(f.cas) })),
  bounds: (j.meje as Radar['bounds']) ?? [[0, 0], [1, 1]],
  legend: ((j.legenda as { mmh: number; barva: string }[]) ?? []).map((l) => ({ mmh: l.mmh, color: l.barva })),
  ageMin: Number(j.starost_min ?? 0), sources: ((j.viri as { ime: string }[]) ?? []).map((x) => x.ime),
});

const cache = new Map<string, { at: number; data: unknown }>();
async function get<T>(path: string, parse: (j: never) => T, ttl: number, signal?: AbortSignal): Promise<T> {
  const c = cache.get(path); if (c && Date.now() - c.at < ttl) return c.data as T;
  const r = await fetch(API + path, { signal }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const d = parse((await r.json()) as never); cache.set(path, { at: Date.now(), data: d }); return d;
}
export type Res<T> = { status: 'loading' } | { status: 'live'; data: T } | { status: 'error'; error: string };
function useRes<T>(path: string, parse: (j: never) => T, ttl: number, enabled = true): Res<T> & { retry: () => void } {
  const [st, setSt] = useState<Res<T>>({ status: 'loading' }); const [k, setK] = useState(0);
  useEffect(() => {
    if (!enabled) return; const ac = new AbortController(); setSt({ status: 'loading' });
    get(path, parse, ttl, ac.signal).then((data) => setSt({ status: 'live', data })).catch((e) => { if (!ac.signal.aborted) setSt({ status: 'error', error: String(e?.message ?? e) }); });
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, k, enabled]);
  return { ...st, retry: () => { cache.delete(path); setK((x) => x + 1); } };
}
export const useArso = (enabled = true) => useRes<ArsoAlert[]>('/arso-warning?region=SLOVENIA_NORTH-EAST', parseArso as never, 5 * 60e3, enabled);
export const useNowcast = (enabled = true) => useRes<Nowcast>('/nowcast', parseNowcast as never, 2 * 60e3, enabled);
export const useRadar = (enabled = true) => useRes<Radar>('/radar-composite.json', parseRadar as never, 2 * 60e3, enabled);
export const radarFrameUrl = (stamp: string) => `${API}/radar-composite?t=${encodeURIComponent(stamp)}`;
/** Web Mercator: položaj točke v sliki radarja (0..1). */
export function radarXY(lat: number, lon: number, b: Radar['bounds']) {
  const my = (la: number) => Math.log(Math.tan(Math.PI / 4 + (la * Math.PI) / 360));
  return { x: (lon - b[0][1]) / (b[1][1] - b[0][1]), y: 1 - (my(lat) - my(b[0][0])) / (my(b[1][0]) - my(b[0][0])) };
}
