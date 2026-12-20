'use client';
import { useCallback, useEffect, useState } from 'react';
import { gfetch, requestToken, signOut } from '@/lib/google';

/** Zaklep aplikacije: dostop odobri samo prijava z Google računom lastnika.
 *  V kodi je samo soljen SHA-256 e-naslova (ne e-naslov sam). To je ZAKLEP VMESNIKA, ne pravo varovanje datotek:
 *  datoteke na GitHub Pages so javne. Prava zaščita podatkov so Google (Test users) in Supabase RLS. */
const SALT = '25e3624a0a1f09c33abb9c36';
const OWNER_HASH = 'bb57e2a9f00c785cd0220da49e69073af03734ff0c527eddb93df7cb98e51fc6';
const KEY = 'personal-os:unlock';
const DAYS = 14;

async function sha256(s: string) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''); }
export type GateState = 'checking' | 'locked' | 'denied' | 'open';

export function useGate() {
  const [state, setState] = useState<GateState>('checking'); const [err, setErr] = useState('');
  useEffect(() => { try { const u = Number(JSON.parse(localStorage.getItem(KEY) || '0')); setState(u > Date.now() ? 'open' : 'locked'); } catch { setState('locked'); } }, []);
  const unlock = useCallback(async () => {
    setErr('');
    try {
      await requestToken();
      const me = await gfetch<{ email?: string; email_verified?: boolean }>('https://www.googleapis.com/oauth2/v3/userinfo');
      const ok = !!me.email && me.email_verified !== false && (await sha256(`${SALT}:${me.email.toLowerCase()}`)) === OWNER_HASH;
      if (!ok) { signOut(); setState('denied'); return; }
      localStorage.setItem(KEY, JSON.stringify(Date.now() + DAYS * 864e5)); setState('open');
    } catch (e) { setErr(String((e as Error).message ?? e)); setState('locked'); }
  }, []);
  const lock = useCallback(() => { try { localStorage.removeItem(KEY); } catch { /* */ } signOut(); setState('locked'); }, []);
  return { state, err, unlock, lock };
}
