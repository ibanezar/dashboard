'use client';
import { GoogleForm } from '@/components/features/GoogleParts';
import { useGoogle } from '@/lib/google';
import { useState } from 'react';
import { Plug } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useLiveWeather } from '@/lib/openmeteo';
import { useStation } from '@/lib/station';
import { getSession, pull, push, signIn, signOut, signUp, SYNC_KEYS, useSyncStatus, setStatus } from '@/lib/supabase';
import { Badge, Btn, DemoBadge, Drawer, Field, KV, PageHeader, Panel, Segment, StatusBadge } from '@/components/ui';
import { INTEGRATIONS, type Integration, type IntStatus } from '@/data/demo/integrations';

export function DataCenterModule() {
  const { s, set, toast } = useStore();
  const [f, setF] = useState<'all' | IntStatus>('all'); const [sel, setSel] = useState<Integration | null>(null);
  const lw = useLiveWeather('Rečica ob Savinji');
  const stn = useStation();
  const sync = useSyncStatus(); const goog = useGoogle(); const GMAP = { calendar: 'calendar', email: 'gmail', gsc: 'gsc' } as const;
  const statusOf = (i: Integration): IntStatus => {
    if (i.id === 'weather') return lw.status === 'live' ? 'Connected' : 'Demo';
    if (i.id === 'calendar' || i.id === 'email' || i.id === 'gsc') return goog.signedIn && goog.scopes.includes(GMAP[i.id]) ? 'Connected' : 'Not connected';
    if (i.id === 'tcg') return s.tcg.some((c) => c.live) ? 'Connected' : 'Demo';
    if (i.id === 'supabase') return sync.state === 'ok' || sync.state === 'syncing' ? 'Connected' : 'Not connected';
    return s.integrations[i.id];
  };
  const lastSync = (i: Integration) => {
    if (i.id === 'weather') return lw.status === 'live' ? new Date(lw.data.fetchedAt).toLocaleTimeString('en-GB') : lw.status === 'loading' ? 'Loading…' : 'Failed – showing simulated data';
    if (i.id === 'calendar' || i.id === 'email' || i.id === 'gsc') return goog.signedIn && goog.scopes.includes(GMAP[i.id]) ? `Session until ${new Date(goog.expiresAt).toLocaleTimeString('en-GB')}` : 'Never';
    if (i.id === 'tcg') { const t = Math.max(0, ...s.tcg.map((c) => c.priceAt ?? 0)); return t ? new Date(t).toLocaleTimeString('en-GB') : 'Not refreshed yet'; }
    if (i.id === 'supabase') return sync.at ? new Date(sync.at).toLocaleTimeString('en-GB') : 'Never';
    return statusOf(i) === 'Not connected' ? 'Never' : i.lastSync;
  };
  const real = (i: Integration) => ['weather', 'supabase', 'tcg', 'calendar', 'email', 'gsc'].includes(i.id);
  const list = INTEGRATIONS.filter((i) => f === 'all' || statusOf(i) === f);
  return (
    <div>
      <PageHeader title="Data Center" sub="Live today: Google (Calendar, Gmail, Search Console), Open-Meteo, station IREICA1, ARSO warnings and radar, CoinGecko, card prices (Pokémon, Yu-Gi-Oh!) and Supabase (your data). Everything else is still simulated and never asks for credentials." actions={<DemoBadge label="LIVE + SIMULATED / NOT CONNECTED" />} />
      <div className="mb-4"><Segment value={f} onChange={setF} options={[{ id: 'all', label: 'All' }, { id: 'Connected', label: 'Connected' }, { id: 'Demo', label: 'Demo' }, { id: 'Not connected', label: 'Not connected' }]} /></div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {list.map((i) => (
          <div key={i.id} className="panel p-3.5 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-md bg-elevated border border-line flex items-center justify-center"><Plug size={14} className={real(i) ? 'text-success' : 'text-mute'} /></div><b>{i.name}</b></div><StatusBadge s={statusOf(i)} /></div>
            <p className="text-xs text-mute flex-1">{i.desc}</p>
            <div className="flex gap-1 flex-wrap">{i.categories.map((c) => <Badge key={c}>{c}</Badge>)}</div>
            <div className="flex items-center justify-between text-xs text-dim"><span>Last sync: {lastSync(i)}</span><Btn size="sm" variant="outline" onClick={() => setSel(i)}>Configure</Btn></div>
          </div>
        ))}
        {list.length === 0 && <Panel className="md:col-span-3"><p className="text-sm text-dim text-center py-6">No integrations with this status.</p></Panel>}
      </div>

      <Drawer open={!!sel && sel.id === 'supabase'} onClose={() => setSel(null)} title="Supabase" sub="Syncs tasks, projects, ideas and settings across devices" width={480}><SupabaseForm /></Drawer>

      <Drawer open={!!sel && sel.id === 'weather'} onClose={() => setSel(null)} title="Weather APIs · Open-Meteo" sub="Public API, no key needed">
        <StatusBadge s={lw.status === 'live' ? 'Connected' : 'Demo'} />
        <div><KV k="Forecast" v="api.open-meteo.com" /><KV k="Ensemble" v="ensemble-api.open-meteo.com" /><KV k="Models" v="ECMWF IFS, GFS, ICON" /><KV k="Cache" v="10 min per location" /><KV k="Station IREICA1" v={stn.status === 'live' ? `OK · ${stn.data.now.ageMin} min old` : stn.status === 'error' ? stn.error : '…'} /><KV k="Station source" v="api.meteorec.si (outdoor only)" /><KV k="Status" v={lw.status === 'live' ? 'OK' : lw.status === 'loading' ? 'Loading' : lw.error} /></div>
        <div className="p-3 rounded-md border border-line text-xs text-mute space-y-1"><p>Used in: Weather (Live, Forecast, Models, Ensemble), Overview weather widget, and alert signals (notifications, content ideas, Weather Alert automation).</p><p>Station IREICA1 is read through your worker api.meteorec.si (/current, /hourly): outdoor sensors only.</p><p>Not connected: ARSO warnings, radar, MTR model, snow depth, forecast verification archive. Those parts stay simulated and are labelled.</p></div>
        <Btn variant="outline" onClick={lw.retry}>Refresh now</Btn>
      </Drawer>

      <Drawer open={!!sel && ['calendar', 'email', 'gsc'].includes(sel.id)} onClose={() => setSel(null)} title={sel?.name ?? ''} sub="Google sign-in · read-only" width={480}><GoogleForm /></Drawer>
      <Drawer open={!!sel && !real(sel)} onClose={() => setSel(null)} title={sel?.name ?? ''} sub="Configuration preview (no real connection)"
        footer={sel && !real(sel) && <Btn variant="primary" onClick={() => { set('integrations', (m) => ({ ...m, [sel.id]: m[sel.id] === 'Demo' ? 'Not connected' : 'Demo' })); toast(s.integrations[sel.id] === 'Demo' ? 'Set to Not connected' : 'Demo data enabled (simulated)'); setSel(null); }}>{s.integrations[sel.id] === 'Demo' ? 'Switch to Not connected' : 'Enable demo data'}</Btn>}>
        {sel && !real(sel) && <>
          <StatusBadge s={s.integrations[sel.id]} /><p className="text-sm text-mute">{sel.desc}</p>
          <div><div className="label mb-1.5">Data categories</div><div className="flex gap-1.5 flex-wrap">{sel.categories.map((c) => <Badge key={c}>{c}</Badge>)}</div></div>
          <div><KV k="Status" v={s.integrations[sel.id]} /><KV k="Last sync" v={s.integrations[sel.id] === 'Not connected' ? 'Never' : sel.lastSync} /><KV k="Auth method (planned)" v="OAuth 2.0 / API key" /></div>
          <div className="p-3 rounded-md border border-warning/30 bg-warning/5 text-xs text-warning">Not implemented yet. “Enable demo data” only switches this module to simulated data.</div>
        </>}
      </Drawer>
    </div>
  );
}

function SupabaseForm() {
  const { s, set, toast } = useStore();
  const st = useSyncStatus();
  const [pw, setPw] = useState(''); const [busy, setBusy] = useState(false);
  const sess = getSession();
  const c = s.sync;
  const upd = (p: Partial<typeof c>) => set('sync', (x) => ({ ...x, ...p }));
  const run = async (fn: () => Promise<unknown>, ok: string) => { setBusy(true); try { await fn(); toast(ok); } catch (e) { setStatus({ state: 'error', message: (e as Error).message }); toast((e as Error).message, 'warn'); } finally { setBusy(false); setPw(''); } };
  const ready = c.url.startsWith('https://') && c.anonKey.length > 20;
  return (
    <>
      <div className="flex gap-2 items-center"><StatusBadge s={st.state === 'ok' ? 'Connected' : st.state === 'syncing' ? 'Syncing' : st.state === 'error' ? 'Error' : 'Not connected'} />{st.email && <span className="text-xs text-mute">{st.email}</span>}</div>
      {st.message && <p className={`text-xs ${st.state === 'error' ? 'text-critical' : 'text-mute'}`}>{st.message}</p>}
      <div className="p-3 rounded-md border border-line text-xs text-mute space-y-1">
        <p><b className="text-fg">1.</b> In Supabase run <code>personal-os/supabase/schema.sql</code> (one table with row-level security) and enable the Email provider.</p>
        <p><b className="text-fg">2.</b> Paste the project URL and the <b>anon</b> key below. The anon key is public by design; data is protected by row-level security and your login. Never paste the <b>service_role</b> key.</p>
        <p><b className="text-fg">3.</b> Create an account or sign in. Your password is sent only to Supabase and is not stored.</p>
      </div>
      <Field label="Project URL"><input className="input" placeholder="https://xxxx.supabase.co" value={c.url} onChange={(e) => upd({ url: e.target.value })} /></Field>
      <Field label="Anon (public) key"><input className="input" placeholder="eyJ…" value={c.anonKey} onChange={(e) => upd({ anonKey: e.target.value.trim() })} /></Field>
      {!sess ? <>
        <div className="grid grid-cols-2 gap-3"><Field label="Email"><input className="input" type="email" value={c.email} onChange={(e) => upd({ email: e.target.value })} /></Field><Field label="Password"><input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></Field></div>
        <div className="flex gap-2"><Btn variant="primary" disabled={!ready || !c.email || pw.length < 6 || busy} onClick={() => run(async () => { await signIn(c.url, c.anonKey, c.email, pw); upd({ enabled: true }); }, 'Signed in – syncing')}>Sign in</Btn><Btn variant="outline" disabled={!ready || !c.email || pw.length < 6 || busy} onClick={() => run(async () => { await signUp(c.url, c.anonKey, c.email, pw); upd({ enabled: true }); }, 'Account created – syncing')}>Create account</Btn></div>
      </> : <div className="flex gap-2 flex-wrap">
        <Btn variant="outline" disabled={busy} onClick={() => run(async () => { const all: Record<string, unknown> = {}; SYNC_KEYS.forEach((k) => (all[k] = s[k])); await push(c.anonKey, all); setStatus({ state: 'ok', at: Date.now(), email: sess.email, message: 'Uploaded local data' }); }, 'Local data uploaded')}>Upload local now</Btn>
        <Btn variant="outline" disabled={busy} onClick={() => run(async () => { const r = await pull(c.anonKey); Object.entries(r).forEach(([k, v]) => set(k as never, v as never)); setStatus({ state: 'ok', at: Date.now(), email: sess.email, message: `Pulled ${Object.keys(r).length} set(s)` }); }, 'Pulled from Supabase')}>Pull remote now</Btn>
        <Btn variant="danger" onClick={() => { signOut(); upd({ enabled: false }); toast('Signed out. Data stays in this browser.'); }}>Sign out</Btn>
      </div>}
    </>
  );
}
