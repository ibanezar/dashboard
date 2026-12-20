'use client';
import { useSyncExternalStore } from 'react';

/** Minimalen Supabase odjemalec prek REST (brez supabase-js). Anon ključ je javen; varnost zagotavlja RLS (supabase/schema.sql). */
export const SYNC_KEYS = ['tasks', 'projects', 'ideas', 'automations', 'approvals', 'contentIdeas', 'calItems', 'tcg', 'shopping', 'habits', 'today', 'widgets', 'activity', 'notifications', 'prefs'] as const;
export type SyncKey = (typeof SYNC_KEYS)[number];
interface Session { access: string; refresh: string; uid: string; email: string; url: string }
const SK = 'personal-os:sb-session';

export type SyncStatus = { state: 'off' | 'signed-out' | 'syncing' | 'ok' | 'error'; message?: string; at?: number; email?: string };
let status: SyncStatus = { state: 'off' };
const subs = new Set<() => void>();
export const setStatus = (s: SyncStatus) => { status = s; subs.forEach((f) => f()); };
export const useSyncStatus = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => status, () => ({ state: 'off' } as SyncStatus));

export const getSession = (): Session | null => { try { return JSON.parse(localStorage.getItem(SK) ?? 'null'); } catch { return null; } };
const putSession = (s: Session | null) => { try { s ? localStorage.setItem(SK, JSON.stringify(s)) : localStorage.removeItem(SK); } catch { /* */ } };
const clean = (u: string) => u.trim().replace(/\/+$/, '');

async function auth(url: string, anon: string, path: string, body: unknown): Promise<Session> {
  const r = await fetch(`${clean(url)}/auth/v1/${path}`, { method: 'POST', headers: { apikey: anon, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description ?? j.msg ?? j.message ?? `HTTP ${r.status}`);
  if (!j.access_token) throw new Error('Account created. Confirm the email, then sign in.');
  const s = { access: j.access_token, refresh: j.refresh_token, uid: j.user.id, email: j.user.email, url: clean(url) };
  putSession(s); return s;
}
export const signIn = (url: string, anon: string, email: string, password: string) => auth(url, anon, 'token?grant_type=password', { email, password });
export const signUp = (url: string, anon: string, email: string, password: string) => auth(url, anon, 'signup', { email, password });
export const signOut = () => { putSession(null); setStatus({ state: 'signed-out' }); };

async function refresh(anon: string, s: Session): Promise<Session | null> {
  try { return await auth(s.url, anon, 'token?grant_type=refresh_token', { refresh_token: s.refresh }); } catch { putSession(null); return null; }
}
async function rest(anon: string, s: Session, path: string, init: RequestInit = {}): Promise<{ res: Response; s: Session }> {
  const go = (x: Session) => fetch(`${x.url}/rest/v1/${path}`, { ...init, headers: { apikey: anon, Authorization: `Bearer ${x.access}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) } });
  let res = await go(s);
  if (res.status === 401) { const n = await refresh(anon, s); if (!n) throw new Error('Session expired – sign in again'); s = n; res = await go(s); }
  return { res, s };
}
const explain = async (r: Response) => { const j = await r.json().catch(() => ({})); return j.message ?? j.hint ?? `HTTP ${r.status}`; };

export async function pull(anon: string): Promise<Partial<Record<SyncKey, unknown>>> {
  const s = getSession(); if (!s) throw new Error('Not signed in');
  const { res } = await rest(anon, s, `kv_store?select=key,value&user_id=eq.${s.uid}`);
  if (!res.ok) throw new Error(await explain(res));
  const rows: { key: string; value: unknown }[] = await res.json();
  return Object.fromEntries(rows.filter((r) => (SYNC_KEYS as readonly string[]).includes(r.key)).map((r) => [r.key, r.value]));
}
export async function push(anon: string, items: Partial<Record<SyncKey, unknown>>) {
  const s = getSession(); if (!s) throw new Error('Not signed in');
  const body = Object.entries(items).map(([key, value]) => ({ user_id: s.uid, key, value, updated_at: new Date().toISOString() }));
  if (!body.length) return;
  const { res } = await rest(anon, s, 'kv_store?on_conflict=user_id,key', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await explain(res));
}
