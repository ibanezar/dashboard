'use client';
import { GscPanel, useGsc } from '@/components/features/GoogleParts';
import { useMemo, useState } from 'react';
import { CalendarPlus, Check, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import { useTab } from '@/hooks/useTab';
import { useDays, useStore } from '@/lib/store';
import { AreaC, BarC, Donut, LineC } from '@/components/charts';
import { Badge, Btn, DataTable, DemoBadge, Kpi, PageHeader, Panel, Progress, Select, StatusBadge, Tabs, Field } from '@/components/ui';
import { CAL_ITEMS, competitors, cwv, indexation, issues, keywords, monetTrend, monetization, pages, seoTrend } from '@/data/demo/meteorec';
import { addDays, fmtCompact, fmtEur, fmtNum, shortDate, sum, uid } from '@/lib/utils';
import type { Tone } from '@/types';

const TABS = ['health', 'seo', 'content', 'keywords', 'calendar', 'studio', 'competitors', 'money'] as const;

export function MeteorecModule() {
  const [tab, setTab] = useTab(TABS, 'health');
  const days = useDays(); const gsc = useGsc();
  const trend = useMemo(() => seoTrend(days), [days]);
  return (
    <div>
      <PageHeader title="Meteorec Control Center" sub="Management and analytics for Meteorec.si – SEO, content, health and monetization." actions={<DemoBadge label={gsc.status === 'live' ? 'SEARCH CONSOLE LIVE · REST SIMULATED' : 'SIMULATED · SEARCH CONSOLE NOT CONNECTED'} />} />
      <Tabs value={tab} onChange={setTab} className="mb-4" tabs={[{ id: 'health', label: 'Website Health' }, { id: 'seo', label: 'SEO Analytics' }, { id: 'content', label: 'Content Performance' }, { id: 'keywords', label: 'Keyword Research' }, { id: 'calendar', label: 'Content Calendar' }, { id: 'studio', label: 'Content Studio' }, { id: 'competitors', label: 'Competitors' }, { id: 'money', label: 'Monetization' }]} />
      {tab === 'health' && <Health />}
      {tab === 'seo' && <div className="space-y-3"><GscPanel /><SEO trend={trend} days={days} live={gsc.status === 'live'} /></div>}
      {tab === 'content' && <Panel title="Top pages" demo><DataTable rows={pages.map((p) => ({ ...p, id: p.url }))} cols={[{ key: 'title', label: 'Page', render: (p) => <div><div className="font-medium">{p.title}</div><div className="text-2xs text-dim">{p.url}</div></div> }, { key: 'visits', label: 'Visits', align: 'right', render: (p) => fmtNum(p.visits) }, { key: 'clicks', label: 'Clicks', align: 'right', render: (p) => fmtNum(p.clicks) }, { key: 'ctr', label: 'CTR %', align: 'right' }, { key: 'pos', label: 'Avg pos', align: 'right' }, { key: 'lcp', label: 'LCP s', align: 'right', render: (p) => <span className={p.lcp > 2.5 ? 'text-warning' : ''}>{p.lcp}</span> }]} initialSort={{ key: 'visits', dir: -1 }} /></Panel>}
      {tab === 'keywords' && <Keywords />}
      {tab === 'calendar' && <Calendar />}
      {tab === 'studio' && <Studio />}
      {tab === 'competitors' && <Panel title="Competitor comparison" demo><DataTable rows={competitors.map((c) => ({ ...c, id: c.name }))} cols={[{ key: 'name', label: 'Domain' }, { key: 'vis', label: 'Visibility', render: (c) => <div className="w-32"><Progress value={c.vis} tone={c.name === 'meteorec.si' ? 'accent' : 'neutral'} /></div>, value: (c) => c.vis }, { key: 'kw', label: 'Keywords', align: 'right', render: (c) => fmtNum(c.kw) }, { key: 'traffic', label: 'Est. traffic', align: 'right' }, { key: 'gap', label: 'Their strength' }]} searchable={false} /></Panel>}
      {tab === 'money' && <Money />}
    </div>
  );
}

function Health() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">{cwv.map((c) => <Kpi key={c.m} label={`${c.m} (target ${c.t})`} value={c.v} tone={c.tone as Tone} sub={c.tone === 'success' ? 'Good' : 'Needs improvement'} />)}</div>
      <div className="grid lg:grid-cols-3 gap-3">
        <Panel title="Technical issues" className="lg:col-span-2" demo><ul className="divide-y divide-line/60">{issues.map((i) => <li key={i.id} className="py-2.5 flex gap-3 items-start"><Badge tone={i.sev as Tone} dot>{i.sev}</Badge><div className="flex-1"><div className="text-sm font-medium">{i.title}</div><div className="text-xs text-dim">{i.area} · Fix: {i.fix}</div></div></li>)}</ul></Panel>
        <Panel title="Indexation" demo><div className="flex items-center gap-4"><Donut data={indexation} size={120} center="412" /><ul className="text-sm space-y-1.5">{indexation.map((x) => <li key={x.name} className="flex items-center gap-2"><span className="w-2 h-2 rounded-sm" style={{ background: x.color }} />{x.name} <b className="num ml-auto pl-3">{x.value}</b></li>)}</ul></div></Panel>
      </div>
    </div>
  );
}
function SEO({ trend, days, live }: { trend: ReturnType<typeof seoTrend>; days: number; live?: boolean }) {
  const [m, setM] = useState('clicks');
  return (
    <div className="space-y-3">
      {!live && <div className="grid grid-cols-2 xl:grid-cols-4 gap-3"><Kpi label="Organic clicks" value={fmtCompact(sum(trend.map((t) => t.clicks)))} delta={8.4} /><Kpi label="Impressions" value={fmtCompact(sum(trend.map((t) => t.impressions)))} delta={5.9} /><Kpi label="CTR" value="4.1%" delta={0.2} /><Kpi label="Avg position" value="9.8" delta={-3.4} invert sub="lower is better" /></div>}
      {!live && <Panel title={`Search performance · last ${days} days`} demo actions={<Select value={m} onChange={setM} options={['clicks', 'impressions', 'ctr', 'pos']} label="Metric" />}><AreaC data={trend} x="d" series={[{ key: m, name: m }]} height={260} yDomain={m === 'pos' ? ['auto', 'auto'] : undefined} /></Panel>}
      <div className="grid lg:grid-cols-2 gap-3">
        <Panel title="Rising positions" demo><ul className="space-y-1.5 text-sm">{keywords.filter((k) => k.pos < k.prev).sort((a, b) => a.pos - a.prev - (b.pos - b.prev)).slice(0, 5).map((k) => <li key={k.kw} className="flex justify-between"><span>{k.kw}</span><span className="text-success num">▲ {(k.prev - k.pos).toFixed(1)} → {k.pos}</span></li>)}</ul></Panel>
        <Panel title="Falling positions" demo><ul className="space-y-1.5 text-sm">{keywords.filter((k) => k.pos > k.prev).map((k) => <li key={k.kw} className="flex justify-between"><span>{k.kw}</span><span className="text-critical num">▼ {(k.pos - k.prev).toFixed(1)} → {k.pos}</span></li>)}</ul></Panel>
      </div>
    </div>
  );
}
function Keywords() {
  const [intent, setIntent] = useState('All');
  return <Panel title="Keyword research" demo><DataTable rows={keywords.filter((k) => intent === 'All' || k.intent === intent).map((k) => ({ ...k, id: k.kw }))} cols={[{ key: 'kw', label: 'Keyword' }, { key: 'pos', label: 'Position', align: 'right' }, { key: 'chg', label: 'Δ', align: 'right', value: (k) => k.prev - k.pos, render: (k) => <span className={k.prev - k.pos > 0 ? 'text-success' : 'text-critical'}>{k.prev - k.pos > 0 ? '▲' : '▼'} {Math.abs(k.prev - k.pos).toFixed(1)}</span> }, { key: 'clicks', label: 'Clicks', align: 'right', render: (k) => fmtNum(k.clicks) }, { key: 'impr', label: 'Impr.', align: 'right', render: (k) => fmtNum(k.impr) }, { key: 'vol', label: 'Volume', align: 'right', render: (k) => fmtNum(k.vol) }, { key: 'diff', label: 'Difficulty', align: 'right' }, { key: 'intent', label: 'Intent', render: (k) => <Badge>{k.intent}</Badge> }]} toolbar={<Select value={intent} onChange={setIntent} options={['All', 'Info', 'Local', 'News']} label="Intent" />} initialSort={{ key: 'clicks', dir: -1 }} /></Panel>;
}
function Calendar() {
  const { s, set, today, toast } = useStore();
  const [title, setTitle] = useState('');
  const items = [...s.calItems].sort((a, b) => a.dayIn - b.dayIn);
  return (
    <div className="grid lg:grid-cols-3 gap-3">
      <Panel title="Content calendar" className="lg:col-span-2" demo>
        <ul className="divide-y divide-line/60">{items.map((c) => <li key={c.id} className="flex items-center gap-3 py-2.5 text-sm"><span className="w-16 text-xs text-dim num">{shortDate(addDays(today, c.dayIn))}</span><span className="flex-1">{c.title}</span><select className="bg-bg border border-line rounded px-1.5 h-7 text-xs" value={c.status} onChange={(e) => set('calItems', (l) => l.map((x) => (x.id === c.id ? { ...x, status: e.target.value as typeof c.status } : x)))} aria-label="Status">{['Idea', 'Draft', 'Scheduled', 'Published'].map((x) => <option key={x}>{x}</option>)}</select><StatusBadge s={c.status} /></li>)}</ul>
      </Panel>
      <Panel title="Add entry"><div className="space-y-2.5"><Field label="Title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Article working title" /></Field><Btn variant="primary" disabled={!title.trim()} onClick={() => { set('calItems', (l) => [...l, { id: uid('cc'), title: title.trim(), dayIn: 7, status: 'Idea' }]); setTitle(''); toast('Added to Content Calendar'); }}><CalendarPlus size={13} />Add</Btn></div></Panel>
    </div>
  );
}
function Studio() {
  const { s, set, toast, addTask } = useStore();
  return (
    <div className="space-y-3">
      <Panel title="AI Content Opportunity Engine" sub="Links weather events, seasonality, search interest and existing articles" demo actions={<Badge tone="accent"><Sparkles size={10} />Content Agent (simulated)</Badge>}>
        <div className="space-y-3">
          {[...s.contentIdeas].sort((a, b) => b.score - a.score).map((c) => (
            <div key={c.id} className="p-3 rounded-lg border border-line bg-bg flex gap-3 flex-col md:flex-row">
              <div className="w-12 h-12 shrink-0 rounded-lg bg-accent/12 border border-accent/30 flex flex-col items-center justify-center"><span className="text-base font-semibold num leading-none">{c.score}</span><span className="text-[9px] text-dim">score</span></div>
              <div className="flex-1 min-w-0"><div className="flex gap-2 items-center flex-wrap"><Badge tone={c.type === 'Update' ? 'warning' : 'accent'}>{c.type}</Badge><b className="text-sm">{c.title}</b></div>
                <div className="label mt-2 mb-1">Why this recommendation</div><ul className="text-sm text-mute space-y-0.5">{c.reason.map((r) => <li key={r}>• {r}</li>)}</ul><div className="text-xs text-success mt-1.5">Est. impact: {c.est}</div></div>
              <div className="shrink-0 flex md:flex-col gap-2">{c.saved ? <Badge tone="success"><CheckCircle2 size={11} />In calendar</Badge> : <Btn variant="outline" size="sm" onClick={() => { set('contentIdeas', (l) => l.map((x) => (x.id === c.id ? { ...x, saved: true } : x))); set('calItems', (l) => [...l, { id: uid('cc'), title: c.title.replace(/^(New|Update): /, ''), dayIn: 6, status: 'Idea' }]); addTask({ title: `Write: ${c.title.replace(/^(New article|New|Update): /, '')}`, projectId: 'p-meteorec', priority: c.score > 85 ? 'P1' : 'P2', dueIn: 5, tags: ['content', 'from-engine'] }, { silent: true }); toast('Saved to Content Calendar + task created in Meteorec.si'); }}><CalendarPlus size={13} />Save to calendar + task</Btn>}
                <Btn variant="ghost" size="sm" onClick={() => set('contentIdeas', (l) => l.filter((x) => x.id !== c.id))}>Dismiss</Btn></div>
            </div>
          ))}
          {s.contentIdeas.length === 0 && <p className="text-sm text-dim text-center py-6"><Lightbulb className="inline mr-1" size={14} />All suggestions handled. The agent would generate new ones after the next weather event.</p>}
        </div>
      </Panel>
    </div>
  );
}
function Money() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3"><Kpi label="Revenue (month)" value={fmtEur(sum(monetization.map((m) => m.rev)))} delta={6.2} /><Kpi label="Display RPM" value="€6.20" delta={2.1} /><Kpi label="Affiliate clicks" value="1,840" delta={-1.4} /><Kpi label="Sessions" value="86k" delta={9.3} /></div>
      <div className="grid lg:grid-cols-3 gap-3"><Panel title="Monthly revenue (2026)" demo className="lg:col-span-2"><BarC data={monetTrend} x="m" series={[{ key: 'revenue', name: '€' }]} height={220} /></Panel>
        <Panel title="Sources" demo><DataTable searchable={false} rows={monetization.map((m) => ({ ...m, id: m.src }))} cols={[{ key: 'src', label: 'Source' }, { key: 'rev', label: '€', align: 'right' }, { key: 'share', label: 'Share %', align: 'right' }]} /></Panel></div>
    </div>
  );
}
