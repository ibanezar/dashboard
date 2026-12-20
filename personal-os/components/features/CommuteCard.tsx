'use client';
import { AlertTriangle, Car, ExternalLink, MapPin, Snowflake, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Btn, DemoBadge, Field, Panel, Skeleton } from '@/components/ui';
import { HOME, WORK, legFor, nextDeparture, useCommute, type Leg, type Risk } from '@/lib/commute';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const GMAPS = `https://www.google.com/maps/dir/?api=1&origin=${HOME.lat},${HOME.lon}&destination=${WORK.lat},${WORK.lon}&travelmode=driving`;
const GMAPS_BACK = `https://www.google.com/maps/dir/?api=1&origin=${WORK.lat},${WORK.lon}&destination=${HOME.lat},${HOME.lon}&travelmode=driving`;
const hm = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayLabel = (d: Date, now: Date) => (d.toDateString() === now.toDateString() ? 'Today' : d.toDateString() === new Date(now.getTime() + 864e5).toDateString() ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long' }));
const tone = (r: Risk) => (r === 'ok' ? 'success' : r === 'warn' ? 'warning' : 'critical') as 'success' | 'warning' | 'critical';
const verdict = (r: Risk) => (r === 'ok' ? 'Clear' : r === 'warn' ? 'Take care' : 'Ice / snow risk');

function useNow() { const [n, setN] = useState<Date | null>(null); useEffect(() => { setN(new Date()); const t = setInterval(() => setN(new Date()), 60e3); return () => clearInterval(t); }, []); return n; }
function useLegs() {
  const { s } = useStore(); const now = useNow(); const c = useCommute(!!now);
  const min = c.routes?.[0]?.min ?? null;
  const legs = useMemo(() => {
    if (!now || !c.wx) return null;
    const m = min ?? 60;
    return { out: legFor(c.wx, nextDeparture(s.prefs.commute.out, now), m), back: legFor(c.wx, nextDeparture(s.prefs.commute.back, now), m) };
  }, [now, c.wx, min, s.prefs.commute.out, s.prefs.commute.back]);
  return { c, legs, now, min };
}

function LegView({ title, leg, now, window: w }: { title: string; leg: Leg | null; now: Date; window?: string }) {
  if (!leg) return null;
  return (
    <div className="panel p-3.5">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div><div className="label">{title}</div><div className="text-lg font-semibold num">{dayLabel(leg.depart, now)} {w ?? hm(leg.depart)}</div></div>
        <Badge tone={tone(leg.risk)} dot>{verdict(leg.risk)}</Badge>
      </div>
      {leg.slots.length === 0 ? <p className="text-sm text-dim mt-2">No forecast for that hour yet.</p> : (
        <div className="grid grid-cols-3 gap-2 mt-3">
          {leg.slots.map((sl, i) => (
            <div key={i} className="rounded-md border border-line bg-bg/40 p-2">
              <div className="text-2xs text-dim truncate flex items-center gap-1"><MapPin size={10} />{sl.pt.name}</div>
              <div className="text-xl font-semibold num">{Math.round(sl.temp)}°</div>
              <div className="text-2xs text-mute num">{hm(sl.at)} · {sl.precip > 0 ? `${sl.precip} mm` : 'dry'}{sl.snow > 0 ? ` · ${sl.snow} cm snow` : ''}</div>
              <div className="text-2xs text-dim num">gust {Math.round(sl.gust)} km/h</div>
            </div>
          ))}
        </div>
      )}
      {leg.reasons.length > 0 && <ul className="mt-3 space-y-1">{leg.reasons.map((r) => <li key={r} className={cn('text-xs flex gap-1.5', leg.risk === 'bad' ? 'text-critical' : 'text-warning')}><AlertTriangle size={12} className="mt-0.5 shrink-0" />{r}</li>)}</ul>}
    </div>
  );
}

export function CommutePanel() {
  const { s, set } = useStore(); const { c, legs, now, min } = useLegs(); const cm = s.prefs.commute;
  const upd = (k: 'out' | 'outEnd' | 'back', v: string) => set('prefs', (p) => ({ ...p, commute: { ...p.commute, [k]: v } }));
  if (!now) return <Skeleton className="h-40" />;
  const mins = legs ? Math.round((legs.out.depart.getTime() - now.getTime()) / 60e3) : null;
  const fastest = c.routes?.[0]; const alts = (c.routes ?? []).slice(1);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        {c.loading ? <Badge tone="accent">Loading…</Badge> : c.wx ? <Badge tone="success" dot>LIVE · Open-Meteo along the route</Badge> : <><DemoBadge label="WEATHER UNAVAILABLE" /><Btn size="sm" variant="outline" onClick={c.retry}>Retry</Btn><span className="text-xs text-warning">{c.wxErr}</span></>}
        {fastest ? <Badge tone="success" dot>LIVE · OSRM route (free-flow, no traffic)</Badge> : !c.loading && <span className="text-xs text-warning">Route unavailable ({c.routeErr}) – weather uses an estimated 60 min drive.</span>}
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        <div className="panel p-3.5 md:col-span-1">
          <div className="label flex items-center gap-1"><Car size={12} />Route</div>
          <div className="text-sm mt-1">{HOME.name} → {WORK.name}</div>
          {fastest ? <>
            <div className="text-3xl font-semibold num mt-1">{fastest.min} min <span className="text-base text-dim font-normal">· {fastest.km} km</span></div>
            <div className="text-xs text-mute">Fastest{fastest.via ? ` via ${fastest.via}` : ''} at free-flow speed.</div>
            {alts.map((a, i) => <div key={i} className="text-xs text-dim mt-1">Alternative: {a.min} min · {a.km} km{a.via ? ` via ${a.via}` : ''} (+{a.min - fastest.min} min)</div>)}
          </> : <div className="text-sm text-dim mt-2">{c.loading ? 'Calculating…' : 'No route data.'}</div>}
          <div className="flex gap-2 mt-3 flex-wrap"><a className="inline-flex items-center gap-1 h-7 px-2 text-xs rounded-md border border-line hover:bg-elevated" href={GMAPS} target="_blank" rel="noreferrer noopener"><ExternalLink size={11} />Live traffic (Maps)</a><a className="inline-flex items-center gap-1 h-7 px-2 text-xs rounded-md border border-line hover:bg-elevated" href={GMAPS_BACK} target="_blank" rel="noreferrer noopener"><ExternalLink size={11} />Return</a></div>
          <p className="text-2xs text-dim mt-2">Times exclude traffic and road works; the A1 morning rush around Ljubljana can add time. Brnik position is approximate.</p>
        </div>
        <div className="md:col-span-2 grid gap-3">
          {legs ? <LegView title={`To work${mins !== null && mins >= 0 && mins < 600 ? ` · leaves in ${Math.floor(mins / 60)} h ${mins % 60} min` : ''}`} leg={legs.out} now={now} window={`${cm.out}–${cm.outEnd}`} /> : c.loading ? <Skeleton className="h-36" /> : null}
          {legs && <LegView title="Return" leg={legs.back} now={now} />}
        </div>
      </div>

      <Panel title="Commute settings" sub="Saved in this browser (and in Supabase when connected)">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Field label="Departure from"><input type="time" className="input" value={cm.out} onChange={(e) => upd('out', e.target.value)} /></Field>
          <Field label="Departure to"><input type="time" className="input" value={cm.outEnd} onChange={(e) => upd('outEnd', e.target.value)} /></Field>
          <Field label="Return departure"><input type="time" className="input" value={cm.back} onChange={(e) => upd('back', e.target.value)} /></Field>
          <div className="text-xs text-dim self-end pb-2">Every day. The forecast uses the start of the window; the return time is a placeholder, set your real one.</div>
        </div>
      </Panel>
      <p className="text-xs text-dim flex items-center gap-1"><Snowflake size={12} /><Sun size={12} />Ice risk is a forecast estimate from air temperature, humidity and precipitation, not a road-surface measurement.</p>
    </div>
  );
}

export function CommuteMini() {
  const { s } = useStore(); const { c, legs, now, min } = useLegs();
  if (!now || (c.loading && !legs)) return <Skeleton className="h-20" />;
  const leg = legs?.out;
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-2"><div><div className="text-2xl font-semibold num">{leg ? `${dayLabel(leg.depart, now)} ${s.prefs.commute.out}` : s.prefs.commute.out}</div><div className="text-xs text-mute">{HOME.name} → {WORK.name}{min ? ` · ${min} min` : ''}</div></div>{leg && <Badge tone={tone(leg.risk)} dot>{verdict(leg.risk)}</Badge>}</div>
      {leg?.slots.length ? <div className="flex gap-2 text-xs text-mute num">{leg.slots.map((sl, i) => <span key={i} className="px-1.5 py-0.5 rounded bg-bg/50 border border-line">{sl.pt.name.split(' ')[0]} {Math.round(sl.temp)}°</span>)}</div> : null}
      {leg?.reasons[0] && <div className={cn('text-xs flex gap-1', leg.risk === 'bad' ? 'text-critical' : 'text-warning')}><AlertTriangle size={12} className="mt-0.5 shrink-0" />{leg.reasons[0]}</div>}
      {!c.wx && !c.loading && <div className="text-xs text-warning">Weather unavailable ({c.wxErr})</div>}
    </div>
  );
}
