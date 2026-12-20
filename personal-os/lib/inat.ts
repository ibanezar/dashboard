'use client';
import { useEffect, useState } from 'react';

/** Zadnja opažanja z iNaturalist (javni API, brez ključa, CORS odprt). */
export interface Obs { id: number; name: string; sci: string; date: string; place: string; photo?: string; url: string; grade: string; obscured: boolean }

const cache = new Map<string, { at: number; data: Obs[] }>();
export const cleanUser = (u: string) => u.trim().replace(/^@/, '').replace(/^.*inaturalist\.org\/people\//i, '').replace(/[^A-Za-z0-9_.-]/g, '');

export function parseObs(j: { results?: any[] }): Obs[] {
  return (j.results ?? []).map((o): Obs => ({
    id: Number(o.id),
    name: String(o.taxon?.preferred_common_name ?? o.species_guess ?? o.taxon?.name ?? 'Unidentified'),
    sci: String(o.taxon?.name ?? ''),
    date: String(o.observed_on ?? o.time_observed_at ?? '').slice(0, 10),
    place: String(o.place_guess ?? ''),
    photo: o.photos?.[0]?.url ? String(o.photos[0].url).replace('/square.', '/medium.') : undefined,
    url: String(o.uri ?? `https://www.inaturalist.org/observations/${o.id}`),
    grade: String(o.quality_grade ?? ''),
    obscured: !!o.obscured,
  }));
}
export async function fetchObs(user: string, signal?: AbortSignal): Promise<Obs[]> {
  const u = cleanUser(user); if (!u) return [];
  const c = cache.get(u); if (c && Date.now() - c.at < 5 * 60e3) return c.data;
  const r = await fetch(`https://api.inaturalist.org/v1/observations?user_login=${encodeURIComponent(u)}&order=desc&order_by=observed_on&per_page=12&locale=sl`, { signal });
  if (r.status === 422 || r.status === 404) throw new Error('User not found');
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const data = parseObs(await r.json()); cache.set(u, { at: Date.now(), data }); return data;
}
export function useObs(user: string) {
  const u = cleanUser(user);
  const [st, setSt] = useState<{ status: 'idle' | 'loading' | 'live' | 'error'; data?: Obs[]; error?: string }>({ status: 'idle' }); const [k, setK] = useState(0);
  useEffect(() => {
    if (!u) { setSt({ status: 'idle' }); return; }
    const ac = new AbortController(); setSt({ status: 'loading' });
    fetchObs(u, ac.signal).then((data) => setSt({ status: 'live', data })).catch((e) => { if (!ac.signal.aborted) { cache.delete(u); setSt({ status: 'error', error: String(e?.message ?? e) }); } });
    return () => ac.abort();
  }, [u, k]);
  return { ...st, retry: () => { cache.delete(u); setK((x) => x + 1); } };
}
