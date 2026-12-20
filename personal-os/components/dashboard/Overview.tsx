'use client';
import { useGsc } from '@/components/features/GoogleParts';
import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowDown, ArrowRight, ArrowUp, CalendarClock, CloudSun, FolderKanban, Lightbulb, ListChecks, Plus, RefreshCw, SlidersHorizontal, Sparkles, Wind, Zap } from 'lucide-react';
import { ago, projectProgress, useDays, useStore, WIDGETS, type WidgetId } from '@/lib/store';
import { useLiveWeather } from '@/lib/openmeteo';
import { CommuteMini } from '@/components/features/CommuteCard';
import { useStation } from '@/lib/station';
import { useArso, useNowcast } from '@/lib/meteorec';
import { Badge, Btn, Check, Drawer, DemoBadge, EmptyState, Kpi, Panel, Progress, Skeleton, StatusBadge, Toggle, useFakeLoad, KV } from '@/components/ui';
import { AreaC, BarC, Spark } from '@/components/charts';
import { EVENTS } from '@/data/demo/notifications';
import { hourly24, stationNow } from '@/data/demo/weather';
import { adTrend, ecommerce } from '@/data/demo/business';
import { seoTrend } from '@/data/demo/meteorec';
import { delta, fmtCompact, fmtEur, rng, sum, cn } from '@/lib/utils';
import { addDays, shortDate } from '@/lib/utils';

const META: Record<WidgetId, { title: string; span: string; mobile: number }> = {
  briefing: { title: 'AI Daily Briefing', span: 'xl:col-span-8', mobile: 1 },
  weather: { title: 'Weather snapshot', span: 'xl:col-span-4', mobile: 4 },
  business: { title: 'Business & Marketing', span: 'xl:col-span-4', mobile: 5 },
  meteorec: { title: 'Meteorec', span: 'xl:col-span-4', mobile: 6 },
  projects: { title: 'Projects overview', span: 'xl:col-span-4', mobile: 7 },
  tasks: { title: 'Tasks & upcoming', span: 'xl:col-span-6', mobile: 2 },
  activity: { title: 'Recent activity', span: 'xl:col-span-6', mobile: 8 },
  commute: { title: 'Commute · Rečica → Brnik', span: 'xl:col-span-6', mobile: 4 },
  quick: { title: 'Quick actions', span: 'xl:col-span-12', mobile: 3 },
};
const jitter = (v: number, seed: number, i: number) => (seed <= 1 ? v : +(v * (1 + (rng(seed * 97 + i)() - 0.5) * 0.12)).toFixed(2));

export function Overview() {
  const { s, set, today, toast, setNotifOpen, moveTask } = useStore();
  const lw = useLiveWeather('Rečica ob Savinji');
  const live = lw.status === 'live' ? lw.data : null;
  const stn = useStation();
  const arso = useArso(); const nc = useNowcast(); const gsc = useGsc();
  const arsoTop = arso.status === 'live' ? [...arso.data].sort((a, b) => ['green', 'yellow', 'orange', 'red'].indexOf(b.level) - ['green', 'yellow', 'orange', 'red'].indexOf(a.level)).find((a) => a.level !== 'green') : undefined;
  const ncV = nc.status === 'live' ? nc.data.villages.find((v) => v.id === 'recica') : undefined;
  const S = stn.status === 'live' ? stn.data.now : null;
  const days = useDays();
  const loading = useFakeLoad(`${s.seed}-${s.range}`, 600);
  const [custom, setCustom] = useState(false);
  const [detail, setDetail] = useState<WidgetId | null>(null);

  const meta = useMemo(() => adTrend(days, 'Meta').map((r, i) => ({ ...r, spend: jitter(r.spend, s.seed, i), revenue: jitter(r.revenue, s.seed, i + 500) })), [days, s.seed]);
  const seo = useMemo(() => seoTrend(days).map((r, i) => ({ ...r, clicks: Math.round(jitter(r.clicks, s.seed, i + 900)) })), [days, s.seed]);
  const shop = useMemo(() => ecommerce(days), [days]);
  const simHrs = useMemo(() => hourly24('Rečica ob Savinji'), []);
  const hrs = live ? live.hourly : simHrs;
  const sim = stationNow('Rečica ob Savinji');
  const base = live ? { ...sim, temp: live.current.temp, feels: live.current.feels, hum: live.current.hum, wind: live.current.wind, windDir: live.current.windDir, gust: live.current.gust, pressure: live.current.pressure } : sim;
  const st = S ? { ...base, temp: S.temp, hum: S.hum, wind: S.wind, windDir: S.dir, gust: S.gust, pressure: S.pressure } : base;

  const spend = sum(meta.map((r) => r.spend)), rev = sum(meta.map((r) => r.revenue));
  const half = Math.floor(meta.length / 2);
  const roas = rev / spend;
  const roasPrev = sum(meta.slice(0, half).map((r) => r.revenue)) / sum(meta.slice(0, half).map((r) => r.spend));
  const clicks = sum(seo.map((r) => r.clicks));
  const clicksD = delta(sum(seo.slice(half).map((r) => r.clicks)), sum(seo.slice(0, half).map((r) => r.clicks)));

  const openTasks = s.tasks.filter((t) => t.status !== 'done');
  const activeProjects = s.projects.filter((p) => p.status === 'Active').length;
  const activeAutos = s.automations.filter((a) => a.status === 'Active').length;
  const alerts = s.notifications.filter((n) => !n.read && n.tone !== 'success').length + s.approvals.filter((a) => a.state === 'pending').length;

  const hour = today.getHours();
  const greet = hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const order = s.widgets.filter((w) => WIDGETS.includes(w.id));

  const body: Record<WidgetId, () => ReactNode> = {
    briefing: () => <Briefing />,
    weather: () => (
      <div className="space-y-2">
        <div className="flex items-end justify-between"><div><div className="text-[40px] leading-none font-semibold num tracking-tight hero-temp">{st.temp.toFixed(1)}°</div><div className="text-xs text-mute">{S ? '' : `Feels ${st.feels.toFixed(1)}° · `}Humidity {st.hum}%</div></div>
          <div className="text-right text-xs text-mute space-y-0.5"><div className="flex items-center gap-1 justify-end"><Wind size={12} />{st.wind} km/h {st.windDir}</div><div>Gust {st.gust} km/h</div><div>{st.pressure} hPa</div></div></div>
        <AreaC data={hrs} x="h" series={[{ key: 'temp', name: 'Temp', color: '#35A7E8' }]} height={96} unit="°C" xInterval={5} />
        {S ? <div className="flex items-center gap-1.5 text-xs text-success"><span className="w-1.5 h-1.5 rounded-full bg-success" />Live · station IREICA1{S.ageMin > 30 ? ` (data ${S.ageMin} min old)` : ''}</div> : live ? <div className="flex items-center gap-1.5 text-xs text-success"><span className="w-1.5 h-1.5 rounded-full bg-success" />Live · Open-Meteo model analysis (station unavailable)</div> : <div className="flex items-center gap-1.5 text-xs text-dim">Simulated weather</div>}
        {arsoTop ? <div className={`flex items-center gap-1.5 text-xs ${arsoTop.level === 'red' ? 'text-critical' : 'text-warning'}`}><AlertTriangle size={12} />ARSO {arsoTop.level}: {arsoTop.label} · {arsoTop.timeStr} <span className="text-dim">(Vir: ARSO)</span></div> : arso.status === 'live' ? <div className="text-xs text-dim">No active ARSO warnings (Vir: ARSO)</div> : null}
        {ncV ? <div className="text-xs text-mute">{ncV.rainIn === null ? 'Nowcast: no rain in the next 45 min' : `Nowcast: rain in ~${ncV.rainIn} min`} <span className="text-dim">(radar, {nc.status === 'live' ? nc.data.ageMin : ''} min old)</span></div> : null}
      </div>
    ),
    business: () => (
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2 text-center">
          <Mini l="Spend" v={fmtEur(spend)} /><Mini l="Revenue" v={fmtEur(rev)} /><Mini l="ROAS" v={roas.toFixed(2)} d={delta(roas, roasPrev)} />
        </div>
        <AreaC data={meta} x="d" series={[{ key: 'revenue', name: 'Revenue', color: '#28B985' }, { key: 'spend', name: 'Spend', color: '#E5A33B' }]} height={110} xInterval={Math.floor(days / 5)} />
      </div>
    ),
    meteorec: () => (
      <div className="space-y-2">
        {gsc.status === 'live' ? <>
          <div className="grid grid-cols-3 gap-2 text-center"><Mini l="Clicks" v={fmtCompact(gsc.data!.totals.clicks)} d={gsc.data!.prev.clicks ? ((gsc.data!.totals.clicks - gsc.data!.prev.clicks) / gsc.data!.prev.clicks) * 100 : undefined} /><Mini l="Avg position" v={gsc.data!.totals.pos.toFixed(1)} /><Mini l="CTR" v={`${(gsc.data!.totals.ctr * 100).toFixed(1)}%`} /></div>
          <AreaC data={gsc.data!.days.map((x) => ({ d: x.d.slice(5), clicks: x.clicks }))} x="d" series={[{ key: 'clicks', name: 'Clicks', color: '#35A7E8' }]} height={110} xInterval={Math.max(1, Math.floor(gsc.data!.days.length / 5))} />
          <div className="flex items-center gap-1.5 text-xs text-success"><span className="w-1.5 h-1.5 rounded-full bg-success" />Live · Search Console ({gsc.data!.site})</div>
        </> : <>
        <div className="grid grid-cols-3 gap-2 text-center"><Mini l="Organic clicks" v={fmtCompact(clicks)} d={clicksD} /><Mini l="Avg position" v="9.8" /><Mini l="CTR" v="4.1%" /></div>
        <AreaC data={seo} x="d" series={[{ key: 'clicks', name: 'Clicks', color: '#35A7E8' }]} height={110} xInterval={Math.floor(days / 5)} />
        <div className="flex items-center gap-1.5 text-xs text-warning"><AlertTriangle size={12} />LCP above target on 38 URLs (simulated; connect Google in Data Center for real Search Console data)</div></>}
      </div>
    ),
    projects: () => (
      <div className="space-y-2.5">
        {s.projects.slice(0, 5).map((p) => { const pr = projectProgress(p, s.tasks); return (
          <Link href="/projects/?tab=projects" key={p.id} className="block group">
            <div className="flex items-center justify-between text-sm mb-1"><span className="flex items-center gap-1.5 truncate"><span className="w-2 h-2 rounded-sm" style={{ background: p.color }} />{p.name}</span><span className="num text-mute text-xs">{pr}%</span></div>
            <Progress value={pr} color={p.color} />
          </Link>
        ); })}
      </div>
    ),
    tasks: () => (
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <div className="label mb-1.5">Open tasks · {openTasks.length}</div>
          {openTasks.length === 0 && <EmptyState title="All done" hint="No open tasks." />}
          <ul className="space-y-1">
            {[...openTasks].sort((a, b) => a.dueIn - b.dueIn).slice(0, 5).map((t) => (
              <li key={t.id} className="flex items-center gap-2 py-1">
                <Check on={false} label={`Complete ${t.title}`} onChange={() => { moveTask(t.id, 'done'); toast(`Completed: ${t.title}`); }} />
                <span className="truncate text-sm flex-1">{t.title}</span>
                <span className={cn('text-2xs num', t.dueIn <= 1 ? 'text-critical' : 'text-dim')}>{t.dueIn <= 0 ? 'today' : `${t.dueIn}d`}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="label mb-1.5">Upcoming</div>
          <ul className="space-y-1.5">
            {EVENTS.map((e) => (
              <li key={e.id} className="flex items-start gap-2 text-sm"><CalendarClock size={13} className="mt-0.5 text-dim shrink-0" /><div className="min-w-0"><div className="truncate">{e.title}</div><div className="text-2xs text-dim">{e.dayIn === 0 ? 'Today' : shortDate(addDays(today, e.dayIn))} · {e.time} · {e.type}</div></div></li>
            ))}
          </ul>
        </div>
      </div>
    ),
    activity: () => (
      <ul className="space-y-2.5">
        {s.activity.slice(0, 7).map((a) => (
          <li key={a.id} className="flex gap-2.5 text-sm"><span className={cn('mt-1.5 w-1.5 h-1.5 rounded-full shrink-0', { success: 'bg-success', warning: 'bg-warning', accent: 'bg-accent' }[a.tone])} /><div><span className="font-medium">{a.who}</span> <span className="text-mute">{a.what}</span><div className="text-2xs text-dim">{a.at ? ago(a.at) : a.when}</div></div></li>
        ))}
      </ul>
    ),
    commute: () => <CommuteMini />,
    quick: () => (
      <div className="flex gap-2 flex-wrap">
        {[
          { l: 'Add task', i: Plus, h: '/projects/?new=task' }, { l: 'Capture idea', i: Lightbulb, h: '/projects/?tab=ideas' }, { l: 'Model comparison', i: CloudSun, h: '/weather/?tab=models' },
          { l: 'Review approvals', i: Zap, h: '/ai-intelligence/?tab=approvals' }, { l: 'Content opportunities', i: Sparkles, h: '/meteorec/?tab=studio' }, { l: 'New project', i: FolderKanban, h: '/projects/?new=project' },
        ].map((q) => <Link key={q.l} href={q.h} className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-line text-sm text-mute hover:text-fg hover:bg-elevated"><q.i size={13} />{q.l}</Link>)}
      </div>
    ),
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{greet}, Filip</h1>
          <p className="text-sm text-mute mt-0.5">{today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Rečica ob Savinji · <span className="text-dim">period: last {days} days</span></p>
        </div>
        <div className="flex items-center gap-2">
          <DemoBadge label="DEMO DATA · SIMULATED" />
          <Btn variant="outline" onClick={() => { set('seed', s.seed + 1); toast('Demo data refreshed (simulated)'); }}><RefreshCw size={13} className={loading ? 'animate-spin' : ''} />Refresh</Btn>
          <Btn variant="outline" onClick={() => setCustom(true)}><SlidersHorizontal size={13} />Customize</Btn>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        <Kpi label="Active projects" value={activeProjects} sub={`${s.projects.length} total`} spark={<Spark data={[3, 3, 4, 4, 4, 5, activeProjects]} />} />
        <Kpi label="Open tasks" value={openTasks.length} delta={-8.3} invert sub="vs last week" spark={<Spark data={[14, 13, 15, 12, 12, 11, openTasks.length]} color="#28B985" />} />
        <Kpi label="Automations active" value={`${activeAutos}/${s.automations.length}`} sub="8 workflows (demo)" spark={<Spark data={[4, 5, 5, 5, 6, 6, activeAutos]} />} />
        <Kpi label="Alerts" value={alerts} tone={alerts > 2 ? 'warning' : undefined} sub="incl. pending approvals" onClick={() => setNotifOpen(true)} spark={<Spark data={[1, 2, 2, 4, 3, 3, alerts]} color="#E5A33B" />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
        {order.filter((w) => w.visible).map((w) => (
          <div key={w.id} className={cn(META[w.id].span, 'min-w-0')} style={{ order: META[w.id].mobile }}>
            <Panel title={META[w.id].title} demo={w.id !== 'quick' && w.id !== 'tasks' && w.id !== 'activity' && w.id !== 'commute' && !(w.id === 'meteorec' && gsc.status === 'live') && !(w.id === 'weather' && (!!live || !!S))} className="h-full" onExpand={w.id === 'quick' ? undefined : () => setDetail(w.id)}>
              {loading && w.id !== 'quick' ? <div className="space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-24" /><Skeleton className="h-4 w-2/3" /></div> : body[w.id]()}
            </Panel>
          </div>
        ))}
        {order.every((w) => !w.visible) && <div className="xl:col-span-12"><EmptyState title="All widgets are hidden" hint="Use Customize to show widgets again." action={<Btn variant="primary" onClick={() => setCustom(true)}>Customize</Btn>} /></div>}
      </div>
      <style>{`@media (min-width:1280px){ .xl\\:col-span-12,.xl\\:col-span-8,.xl\\:col-span-6,.xl\\:col-span-4{order:0 !important} }`}</style>

      <Drawer open={custom} onClose={() => setCustom(false)} title="Customize Overview" sub="Show, hide and reorder widgets. Saved locally in this browser."
        footer={<><Btn variant="ghost" onClick={() => set('widgets', WIDGETS.map((id) => ({ id, visible: true })))}>Reset layout</Btn><Btn variant="primary" onClick={() => setCustom(false)}>Done</Btn></>}>
        <ul className="space-y-1.5">
          {s.widgets.map((w, i) => (
            <li key={w.id} className="flex items-center gap-2 px-3 py-2 rounded-md border border-line bg-bg">
              <span className="flex-1 text-sm">{META[w.id].title}</span>
              <Btn size="icon" variant="ghost" className="!h-7 !w-7" disabled={i === 0} aria-label="Move up" onClick={() => set('widgets', (l) => { const c = [...l]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; })}><ArrowUp size={14} /></Btn>
              <Btn size="icon" variant="ghost" className="!h-7 !w-7" disabled={i === s.widgets.length - 1} aria-label="Move down" onClick={() => set('widgets', (l) => { const c = [...l]; [c[i + 1], c[i]] = [c[i], c[i + 1]]; return c; })}><ArrowDown size={14} /></Btn>
              <Toggle on={w.visible} label={`Show ${META[w.id].title}`} onChange={(v) => set('widgets', (l) => l.map((x) => (x.id === w.id ? { ...x, visible: v } : x)))} />
            </li>
          ))}
        </ul>
      </Drawer>

      <Drawer open={!!detail} onClose={() => setDetail(null)} title={detail ? META[detail].title : ''} sub="Expanded view · simulated data" width={560}>
        {detail && <WidgetDetail id={detail} meta={meta} seo={seo} shop={shop} />}
      </Drawer>
    </div>
  );
}

function Mini({ l, v, d }: { l: string; v: string; d?: number }) {
  return <div className="rounded-md bg-bg border border-line py-1.5"><div className="label">{l}</div><div className="text-base font-semibold num">{v}</div>{d !== undefined && <div className={cn('text-2xs num', d >= 0 ? 'text-success' : 'text-critical')}>{d >= 0 ? '+' : ''}{d.toFixed(1)}%</div>}</div>;
}

function Briefing() {
  const { s } = useStore();
  const pend = s.approvals.filter((a) => a.state === 'pending').length;
  return (
    <div className="grid md:grid-cols-5 gap-4 text-sm">
      <div className="md:col-span-3 space-y-3">
        <p className="text-fg leading-relaxed">A calm day with <b>two things that need attention</b>: a yellow wind warning from 18:00 and a drop in model agreement for Sunday precipitation. Ad performance is stable; organic search is growing ahead of the first snow.</p>
        <div>
          <div className="label mb-1">What changed</div>
          <ul className="space-y-1 text-mute">
            <li>• ECMWF and GFS now differ by 8 mm for Sunday (agreement 62%).</li>
            <li>• "Snežna odeja Golte" query +64% week over week.</li>
            <li>• Winter-Bundle DE ROAS 4.1 vs target 3.2.</li>
          </ul>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link href="/weather/?tab=models" className="text-xs text-accent hover:underline">Weather models →</Link>
          <Link href="/meteorec/?tab=studio" className="text-xs text-accent hover:underline">Content opportunities →</Link>
          <Link href="/business/" className="text-xs text-accent hover:underline">Ads →</Link>
        </div>
      </div>
      <div className="md:col-span-2 space-y-3 md:border-l md:border-line md:pl-4">
        <div><div className="label mb-1.5">Recommended priorities</div>
          <ol className="space-y-1.5">{['Fix LCP regression on /napoved/', 'Update snow-cover article before Sunday', `Review ${pend} pending approval${pend === 1 ? '' : 's'}`].map((p, i) => <li key={p} className="flex gap-2"><span className="w-4 h-4 rounded bg-accent/15 text-accent text-2xs flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>{p}</li>)}</ol></div>
        <div className="flex gap-1.5 flex-wrap"><Badge tone="warning" dot>Wind warning</Badge><Badge tone="warning" dot>Model spread</Badge><Badge tone="critical" dot>LCP</Badge></div>
        <p className="text-2xs text-dim">Generated by Chief of Staff Agent (simulated) · 06:30</p>
      </div>
    </div>
  );
}

function WidgetDetail({ id, meta, seo, shop }: { id: WidgetId; meta: { d: string; spend: number; revenue: number }[]; seo: { d: string; clicks: number; impressions: number }[]; shop: { d: string; revenue: number; orders: number }[] }) {
  const { s } = useStore();
  const link = { briefing: '/ai-intelligence/', weather: '/weather/', business: '/business/', meteorec: '/meteorec/', projects: '/projects/', tasks: '/projects/', activity: '/ai-intelligence/', commute: '/personal/?tab=commute', quick: '/overview/' }[id];
  return (
    <>
      {id === 'weather' && <><AreaC data={hourly24('Rečica ob Savinji')} x="h" series={[{ key: 'temp', name: 'Temp °C' }, { key: 'wind', name: 'Wind km/h', color: '#28B985' }]} height={200} legend xInterval={3} /><KV k="Station" v="IREICA1 (simulated)" /><KV k="Pressure" v="1016.4 hPa" /><KV k="24h rain" v="1.2 mm" /></>}
      {id === 'business' && <><AreaC data={meta} x="d" series={[{ key: 'revenue', name: 'Revenue', color: '#28B985' }, { key: 'spend', name: 'Spend', color: '#E5A33B' }]} height={200} legend /><BarC data={shop} x="d" series={[{ key: 'orders', name: 'Orders' }]} height={140} /></>}
      {id === 'meteorec' && <><AreaC data={seo} x="d" series={[{ key: 'clicks', name: 'Clicks' }]} height={180} /><AreaC data={seo} x="d" series={[{ key: 'impressions', name: 'Impressions', color: '#B58CF0' }]} height={140} /></>}
      {id === 'projects' && <ul className="space-y-3">{s.projects.map((p) => <li key={p.id}><div className="flex justify-between"><b>{p.name}</b><StatusBadge s={p.status} /></div><p className="text-xs text-mute my-1">{p.aiSummary}</p><Progress value={projectProgress(p, s.tasks)} color={p.color} /></li>)}</ul>}
      {id === 'tasks' && <ul className="space-y-1.5">{s.tasks.filter((t) => t.status !== 'done').sort((a, b) => a.dueIn - b.dueIn).map((t) => <li key={t.id} className="flex justify-between text-sm border-b border-line/60 py-1.5"><span>{t.title}</span><span className="text-dim">{t.priority} · {t.dueIn}d</span></li>)}</ul>}
      {id === 'activity' && <ul className="space-y-2">{s.activity.map((a) => <li key={a.id} className="text-sm"><b>{a.who}</b> <span className="text-mute">{a.what}</span> <span className="text-dim text-xs">· {a.at ? ago(a.at) : a.when}</span></li>)}</ul>}
      {id === 'briefing' && <Briefing />}
      <Link href={link} className="inline-flex items-center gap-1 text-sm text-accent hover:underline">Open module <ArrowRight size={13} /></Link>
    </>
  );
}
