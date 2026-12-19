'use client';
import { useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { SYNC_KEYS, getSession, pull, push, setStatus, type SyncKey } from '@/lib/supabase';

/** Dvosmerna sinhronizacija: ob prijavi prevzame oddaljeno stanje (če obstaja), sicer pošlje lokalno; nato debounced push sprememb. */
export function useSync() {
  const { s, set, ready, toast } = useStore();
  const sent = useRef<Record<string, string>>({});
  const booted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const on = s.sync.enabled && !!s.sync.url && !!s.sync.anonKey;
  const sess = typeof window !== 'undefined' ? getSession() : null;

  useEffect(() => {
    if (!ready) return;
    if (!on) { setStatus({ state: 'off' }); booted.current = false; return; }
    if (!getSession()) { setStatus({ state: 'signed-out' }); booted.current = false; return; }
    if (booted.current) return;
    booted.current = true;
    setStatus({ state: 'syncing', email: getSession()?.email });
    pull(s.sync.anonKey).then((remote) => {
      const keys = Object.keys(remote) as SyncKey[];
      keys.forEach((k) => { sent.current[k] = JSON.stringify(remote[k]); set(k as never, remote[k] as never); });
      setStatus({ state: 'ok', at: Date.now(), email: getSession()?.email, message: keys.length ? `Loaded ${keys.length} sets from Supabase` : 'Remote empty – local data will be uploaded' });
      if (keys.length) toast('Data loaded from Supabase');
    }).catch((e) => { booted.current = false; setStatus({ state: 'error', message: String(e.message ?? e) }); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, on, sess?.uid]);

  useEffect(() => {
    if (!ready || !on || !getSession() || !booted.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const changed: Partial<Record<SyncKey, unknown>> = {};
      SYNC_KEYS.forEach((k) => { const j = JSON.stringify(s[k]); if (sent.current[k] !== j) changed[k] = s[k]; });
      if (!Object.keys(changed).length) return;
      setStatus({ state: 'syncing', email: getSession()?.email });
      try { await push(s.sync.anonKey, changed); Object.keys(changed).forEach((k) => (sent.current[k] = JSON.stringify(changed[k as SyncKey]))); setStatus({ state: 'ok', at: Date.now(), email: getSession()?.email, message: `Saved ${Object.keys(changed).length} set(s)` }); }
      catch (e) { setStatus({ state: 'error', message: String((e as Error).message ?? e) }); }
    }, 1500);
    return () => clearTimeout(timer.current);
  }, [s, ready, on]);
}
