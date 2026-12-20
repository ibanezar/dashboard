'use client';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

/** Google prijava v brskalniku (Google Identity Services, token flow) + samo-za-branje API-ji.
 *  Client ID je javen (viden tudi v index.html); client secret se ne uporablja. Žeton velja 1 uro in je samo v sessionStorage (izgine ob zaprtju zavihka). */
export const CLIENT_ID = '22339493050-kef1vuaiv2u0tt5iqk5ov5mgc5lo75jo.apps.googleusercontent.com';
export const SCOPES = {
  calendar: 'https://www.googleapis.com/auth/calendar.readonly',
  gmail: 'https://www.googleapis.com/auth/gmail.metadata', // samo glave (pošiljatelj, zadeva, datum); brez vsebine in prilog
  gsc: 'https://www.googleapis.com/auth/webmasters.readonly',
} as const;
export type GScope = keyof typeof SCOPES;
const KEY = 'personal-os:gtok';
interface Tok { token: string; exp: number; scopes: GScope[] }

let tok: Tok | null = null; const subs = new Set<() => void>(); let loaded = false;
function load() { if (loaded || typeof window === 'undefined') return; loaded = true; try { const t = JSON.parse(sessionStorage.getItem(KEY) || 'null') as Tok | null; if (t && t.exp > Date.now() + 30e3) tok = t; else sessionStorage.removeItem(KEY); } catch { /* */ } }
function setTok(t: Tok | null) { tok = t; try { if (t) sessionStorage.setItem(KEY, JSON.stringify(t)); else sessionStorage.removeItem(KEY); } catch { /* */ } subs.forEach((f) => f()); }
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snap = () => { load(); return tok; };

export function useGoogle() {
  const t = useSyncExternalStore(subscribe, snap, () => null);
  const [, tick] = useState(0);
  useEffect(() => { if (!t) return; const ms = t.exp - Date.now(); if (ms <= 0) { setTok(null); return; } const id = setTimeout(() => { setTok(null); tick((x) => x + 1); }, ms); return () => clearTimeout(id); }, [t]);
  const [err, setErr] = useState<string | null>(null);
  const signIn = useCallback(async () => { setErr(null); try { await requestToken(); } catch (e) { setErr(String((e as Error).message ?? e)); } }, []);
  return { signedIn: !!t, scopes: t?.scopes ?? [], expiresAt: t?.exp ?? 0, err, signIn, signOut };
}

let gisP: Promise<void> | null = null;
function gis(): Promise<void> {
  if (gisP) return gisP;
  gisP = new Promise((res, rej) => {
    if ((window as any).google?.accounts?.oauth2) return res();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => res(); s.onerror = () => { gisP = null; rej(new Error('Could not load Google sign-in script')); };
    document.head.appendChild(s);
  });
  return gisP;
}
export async function requestToken(): Promise<void> {
  await gis();
  return new Promise((resolve, reject) => {
    const client = (window as any).google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: ['openid', 'https://www.googleapis.com/auth/userinfo.email', ...Object.values(SCOPES)].join(' '), include_granted_scopes: true,
      callback: (r: any) => {
        if (r.error) return reject(new Error(r.error_description || r.error));
        const granted = String(r.scope || '').split(' ');
        setTok({ token: r.access_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000, scopes: (Object.keys(SCOPES) as GScope[]).filter((k) => granted.includes(SCOPES[k])) });
        resolve();
      },
      error_callback: (e: any) => reject(new Error(e?.type === 'popup_closed' ? 'Sign-in window was closed' : e?.type === 'popup_failed_to_open' ? 'Popup was blocked, allow popups for this site' : String(e?.message ?? e?.type ?? 'Sign-in failed'))),
    });
    client.requestAccessToken({ prompt: tok ? '' : 'consent' });
  });
}
export function signOut() { const t = tok; setTok(null); cache.clear(); try { if (t) (window as any).google?.accounts?.oauth2?.revoke(t.token, () => {}); } catch { /* */ } }

const cache = new Map<string, { at: number; v: unknown }>();
export async function gfetch<T>(url: string, init?: RequestInit): Promise<T> {
  load(); if (!tok) throw new Error('Not signed in');
  const r = await fetch(url, { ...init, headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${tok.token}` } });
  if (r.status === 401) { setTok(null); throw new Error('Session expired – reconnect'); }
  if (!r.ok) { let m = ''; try { m = (await r.json())?.error?.message ?? ''; } catch { /* */ } throw new Error(m ? `${r.status}: ${m}` : `HTTP ${r.status}`); }
  return r.json();
}

export type GRes<T> = { status: 'off' | 'loading' | 'live' | 'error'; data?: T; error?: string; retry: () => void };
export function useG<T>(scope: GScope, key: string, loader: () => Promise<T>, ttl = 5 * 60e3): GRes<T> {
  const g = useGoogle(); const has = g.signedIn && g.scopes.includes(scope);
  const [st, setSt] = useState<{ status: GRes<T>['status']; data?: T; error?: string }>({ status: 'off' }); const [k, setK] = useState(0);
  useEffect(() => {
    if (!has) { setSt({ status: 'off' }); return; }
    const c = cache.get(key); if (c && Date.now() - c.at < ttl) { setSt({ status: 'live', data: c.v as T }); return; }
    let on = true; setSt({ status: 'loading' });
    loader().then((v) => { cache.set(key, { at: Date.now(), v }); on && setSt({ status: 'live', data: v }); }).catch((e) => on && setSt({ status: 'error', error: String(e?.message ?? e) }));
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [has, key, k]);
  return { ...st, retry: () => { cache.delete(key); setK((x) => x + 1); } };
}

/* ---------- Koledar ---------- */
export interface CalEvent { id: string; title: string; start: Date; end: Date; allDay: boolean; cal: string; color: string; place: string; url: string }
export function parseEvents(items: any[], cal: string, color: string): CalEvent[] {
  return items.filter((e) => e.status !== 'cancelled').map((e): CalEvent => {
    const allDay = !!e.start?.date; const start = new Date(e.start?.dateTime ?? `${e.start?.date}T00:00:00`); const end = new Date(e.end?.dateTime ?? `${e.end?.date}T00:00:00`);
    return { id: `${cal}:${e.id}`, title: String(e.summary ?? '(no title)'), start, end, allDay, cal, color, place: String(e.location ?? ''), url: String(e.htmlLink ?? '') };
  });
}
export async function loadEvents(days = 14): Promise<CalEvent[]> {
  const from = new Date(); from.setHours(0, 0, 0, 0); const to = new Date(from.getTime() + days * 864e5);
  const cl = await gfetch<{ items?: any[] }>('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader');
  const cals = (cl.items ?? []).filter((c) => c.selected !== false).slice(0, 8);
  const all = await Promise.all(cals.map(async (c) => {
    try { const j = await gfetch<{ items?: any[] }>(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.id)}/events?singleEvents=true&orderBy=startTime&maxResults=40&timeMin=${encodeURIComponent(from.toISOString())}&timeMax=${encodeURIComponent(to.toISOString())}`); return parseEvents(j.items ?? [], String(c.summaryOverride ?? c.summary ?? c.id), String(c.backgroundColor ?? '#35A7E8')); } catch { return []; }
  }));
  return all.flat().sort((a, b) => a.start.getTime() - b.start.getTime());
}

/* ---------- Gmail ---------- */
export interface Mail { id: string; from: string; subject: string; date: Date; url: string }
export interface Inbox { unread: number; items: Mail[] }
const hdr = (m: any, n: string) => String((m.payload?.headers ?? []).find((h: any) => h.name?.toLowerCase() === n)?.value ?? '');
export const senderName = (f: string) => (f.match(/^\s*"?([^"<]+?)"?\s*</)?.[1] ?? f.replace(/<|>/g, '')).trim();
export async function loadInbox(): Promise<Inbox> {
  const [lab, list] = await Promise.all([
    gfetch<{ messagesUnread?: number }>('https://gmail.googleapis.com/gmail/v1/users/me/labels/INBOX'),
    gfetch<{ messages?: { id: string }[] }>('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=6&labelIds=INBOX&labelIds=UNREAD&labelIds=CATEGORY_PERSONAL'),
  ]);
  const items = await Promise.all((list.messages ?? []).map(async (m) => {
    const j = await gfetch<any>(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`);
    return { id: m.id, from: senderName(hdr(j, 'from')), subject: hdr(j, 'subject') || '(no subject)', date: new Date(Number(j.internalDate) || Date.now()), url: `https://mail.google.com/mail/u/0/#inbox/${m.id}` } as Mail;
  }));
  return { unread: lab.messagesUnread ?? items.length, items };
}

/* ---------- Search Console ---------- */
export interface Gsc { site: string; days: { d: string; clicks: number; impr: number; ctr: number; pos: number }[]; totals: Tot; prev: Tot; queries: Row[]; pages: Row[]; endDate: string }
export interface Tot { clicks: number; impr: number; ctr: number; pos: number }
export interface Row { key: string; clicks: number; impr: number; ctr: number; pos: number }
const iso = (d: Date) => d.toISOString().slice(0, 10);
const tot = (r?: any): Tot => ({ clicks: r?.clicks ?? 0, impr: r?.impressions ?? 0, ctr: r?.ctr ?? 0, pos: r?.position ?? 0 });
export function pickSite(entries: { siteUrl: string }[], want = 'meteorec.si') {
  const m = entries.filter((e) => e.siteUrl.includes(want)); return (m.find((e) => e.siteUrl.startsWith('sc-domain:')) ?? m[0])?.siteUrl ?? null;
}
export async function loadGsc(days: number): Promise<Gsc> {
  const sites = await gfetch<{ siteEntry?: { siteUrl: string }[] }>('https://www.googleapis.com/webmasters/v3/sites');
  const site = pickSite(sites.siteEntry ?? []); if (!site) throw new Error('No meteorec.si property found in Search Console');
  const end = new Date(Date.now() - 3 * 864e5); const start = new Date(end.getTime() - (days - 1) * 864e5); const pEnd = new Date(start.getTime() - 864e5); const pStart = new Date(pEnd.getTime() - (days - 1) * 864e5);
  const q = (s: Date, e: Date, dim?: string, lim = 10) => gfetch<{ rows?: any[] }>(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ startDate: iso(s), endDate: iso(e), ...(dim ? { dimensions: [dim], rowLimit: lim } : {}) }) });
  const [byDay, cur, prev, qs, ps] = await Promise.all([q(start, end, 'date', 120), q(start, end), q(pStart, pEnd), q(start, end, 'query', 10), q(start, end, 'page', 8)]);
  const row = (r: any): Row => ({ key: String(r.keys?.[0] ?? ''), ...tot(r) });
  return { site, endDate: iso(end), days: (byDay.rows ?? []).map((r) => ({ d: String(r.keys[0]), clicks: r.clicks, impr: r.impressions, ctr: r.ctr, pos: r.position })), totals: tot(cur.rows?.[0]), prev: tot(prev.rows?.[0]), queries: (qs.rows ?? []).map(row), pages: (ps.rows ?? []).map(row) };
}
