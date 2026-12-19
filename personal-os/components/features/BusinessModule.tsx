'use client';
import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useTab } from '@/hooks/useTab';
import { useDays } from '@/lib/store';
import { AreaC, BarC, ComboC } from '@/components/charts';
import { Badge, DataTable, DemoBadge, Drawer, KV, Kpi, PageHeader, Panel, Segment, Select, StatusBadge, Tabs, type Col } from '@/components/ui';
import { COUNTRIES, PLATFORMS, PRODUCTS, adSets, adTrend, assets, campaigns, countryCompare, creatives, ecommerce, searchTerms, storeSales, topProducts, type Campaign } from '@/data/demo/business';
import { delta, fmtEur, fmtNum, sum, cn } from '@/lib/utils';

const TABS = ['meta', 'google', 'ecommerce', 'creative'] as const;

export function BusinessModule() {
  const [tab, setTab] = useTab(TABS, 'meta');
  const [country, setCountry] = useState('All'); const [product, setProduct] = useState('All'); const [platform, setPlatform] = useState('All'); const [camp, setCamp] = useState('All');
  const days = useDays();
  const all = useMemo(() => campaigns(days), [days]);
  const filt = (p: 'Meta' | 'Google' | null) => all.filter((c) => (p ? c.platform === p : platform === 'All' || c.platform === platform) && (country === 'All' || c.country === country) && (product === 'All' || c.product === product) && (camp === 'All' || c.name === camp));
  return (
    <div>
      <PageHeader title="Business & Marketing" sub="Ads, e-commerce and creative performance. No ad account is connected: all numbers are simulated." actions={<DemoBadge label="SIMULATED · NOT CONNECTED" />} />
      <Tabs value={tab} onChange={setTab} className="mb-3" tabs={[{ id: 'meta', label: 'Meta Ads Center' }, { id: 'google', label: 'Google Ads Center' }, { id: 'ecommerce', label: 'E-commerce' }, { id: 'creative', label: 'Creative Laboratory' }]} />
      <div className="flex gap-2 flex-wrap mb-4 items-center">
        <Select value={country} onChange={setCountry} options={COUNTRIES} label="Country" />
        <Select value={product} onChange={setProduct} options={PRODUCTS} label="Product" />
        {tab === 'creative' && <Select value={platform} onChange={setPlatform} options={PLATFORMS} label="Platform" />}
        <Select value={camp} onChange={setCamp} options={['All', ...all.map((c) => c.name)]} label="Campaign" />
        {(country !== 'All' || product !== 'All' || platform !== 'All' || camp !== 'All') && <button className="text-xs text-accent" onClick={() => { setCountry('All'); setProduct('All'); setPlatform('All'); setCamp('All'); }}>Clear filters</button>}
        <span className="ml-auto text-xs text-dim">Period: last {days} days (top bar)</span>
      </div>
      {tab === 'meta' && <Ads platform="Meta" rows={filt('Meta')} days={days} />}
      {tab === 'google' && <Ads platform="Google" rows={filt('Google')} days={days} />}
      {tab === 'ecommerce' && <Ecom days={days} country={country} />}
      {tab === 'creative' && <Creative country={country} platform={platform} />}
    </div>
  );
}

function Ads({ platform, rows, days }: { platform: 'Meta' | 'Google'; rows: Campaign[]; days: number }) {
  const [sel, setSel] = useState<Campaign | null>(null);
  const [view, setView] = useState<'campaigns' | 'adsets' | 'assets'>('campaigns');
  const trend = useMemo(() => adTrend(days, platform), [days, platform]);
  const spend = sum(rows.map((r) => r.spend)), rev = sum(rows.map((r) => r.revenue)), conv = sum(rows.map((r) => r.conv)), clicks = sum(rows.map((r) => r.clicks)), imp = sum(rows.map((r) => r.impressions));
  const half = Math.floor(trend.length / 2);
  const roasNow = sum(trend.slice(half).map((t) => t.revenue)) / sum(trend.slice(half).map((t) => t.spend)); const roasPrev = sum(trend.slice(0, half).map((t) => t.revenue)) / sum(trend.slice(0, half).map((t) => t.spend));
  const cols: Col<Campaign>[] = [
    { key: 'name', label: 'Campaign', render: (c) => <div><div className="font-medium">{c.name}</div><div className="text-2xs text-dim">{c.country} · {c.product}</div></div> },
    { key: 'status', label: 'Status', render: (c) => <StatusBadge s={c.status} /> },
    { key: 'spend', label: 'Spend', align: 'right', render: (c) => fmtEur(c.spend) }, { key: 'revenue', label: 'Revenue', align: 'right', render: (c) => fmtEur(c.revenue) },
    { key: 'roas', label: 'ROAS', align: 'right', render: (c) => <span className={c.roas >= 3.2 ? 'text-success' : c.roas < 2.5 ? 'text-critical' : ''}>{c.roas.toFixed(2)}</span> },
    { key: 'cpa', label: 'CPA', align: 'right', render: (c) => fmtEur(c.cpa, 2) }, { key: 'ctr', label: 'CTR', align: 'right', render: (c) => `${c.ctr}%` }, { key: 'cpm', label: 'CPM', align: 'right', render: (c) => fmtEur(c.cpm, 2) }, { key: 'cpc', label: 'CPC', align: 'right', render: (c) => fmtEur(c.cpc, 2) },
  ];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
        <Kpi label="Spend" value={fmtEur(spend)} delta={4.2} invert /><Kpi label="Revenue" value={fmtEur(rev)} delta={9.8} /><Kpi label="ROAS" value={(rev / Math.max(1, spend)).toFixed(2)} delta={delta(roasNow, roasPrev)} />
        <Kpi label="CPA" value={fmtEur(spend / Math.max(1, conv), 2)} delta={-3.1} invert /><Kpi label="CTR" value={`${((clicks / Math.max(1, imp)) * 100).toFixed(2)}%`} delta={1.4} /><Kpi label="CPM" value={fmtEur((spend / Math.max(1, imp)) * 1000, 2)} delta={2.2} invert />
      </div>
      <div className="grid lg:grid-cols-3 gap-3">
        <Panel title={`${platform} spend vs revenue`} demo className="lg:col-span-2"><ComboC data={trend} x="d" series={[{ key: 'spend', name: 'Spend €', axis: 'l', color: '#E5A33B' }, { key: 'revenue', name: 'Revenue €', axis: 'l', color: '#28B985' }, { key: 'roas', name: 'ROAS', type: 'line', axis: 'r', color: '#E8EDF3' }]} height={230} /></Panel>
        <Panel title="Anomalies & trends" demo>
          <ul className="space-y-2.5 text-sm">
            <li className="flex gap-2"><Badge tone="critical" dot>CPA +22%</Badge><span className="text-mute">Retarget AT 30d – frequency 5.8</span></li>
            <li className="flex gap-2"><Badge tone="success" dot>ROAS 4.1</Badge><span className="text-mute">Winter-Bundle DE above target</span></li>
            <li className="flex gap-2"><Badge tone="warning" dot>CTR −0.3pp</Badge><span className="text-mute">Creative fatigue on 2 ads</span></li>
            <li className="text-xs text-dim pt-1 border-t border-line flex items-center gap-1"><Sparkles size={11} className="text-accent" />Marketing Agent (simulated) suggests a +15% shift – awaiting your approval in AI Intelligence.</li>
          </ul>
        </Panel>
      </div>
      <Panel title="Performance" demo actions={<Segment value={view} onChange={setView} options={platform === 'Meta' ? [{ id: 'campaigns', label: 'Campaigns' }, { id: 'adsets', label: 'Ad sets' }] : [{ id: 'campaigns', label: 'PMax / Search' }, { id: 'assets', label: 'Assets & search terms' }]} />}>
        {view === 'campaigns' && <DataTable rows={rows} cols={cols} onRow={setSel} initialSort={{ key: 'spend', dir: -1 }} empty="No campaigns match these filters" />}
        {view === 'adsets' && <DataTable rows={adSets} cols={[{ key: 'name', label: 'Ad set' }, { key: 'campaign', label: 'Campaign' }, { key: 'status', label: 'Status', render: (r) => <StatusBadge s={r.status} /> }, { key: 'spend', label: 'Spend', align: 'right', render: (r) => fmtEur(r.spend) }, { key: 'roas', label: 'ROAS', align: 'right' }, { key: 'ctr', label: 'CTR %', align: 'right' }, { key: 'cpa', label: 'CPA €', align: 'right' }]} />}
        {view === 'assets' && <div className="grid lg:grid-cols-2 gap-4"><DataTable rows={assets} cols={[{ key: 'asset', label: 'Asset' }, { key: 'type', label: 'Type' }, { key: 'rating', label: 'Rating', render: (r) => <StatusBadge s={r.rating} /> }, { key: 'impr', label: 'Impr.', align: 'right', render: (r) => fmtNum(r.impr) }]} /><DataTable rows={searchTerms.map((t) => ({ ...t, id: t.term }))} cols={[{ key: 'term', label: 'Search term' }, { key: 'clicks', label: 'Clicks', align: 'right', render: (r) => fmtNum(r.clicks) }, { key: 'conv', label: 'Conv.', align: 'right' }, { key: 'cost', label: 'Cost', align: 'right', render: (r) => fmtEur(r.cost) }, { key: 'roas', label: 'ROAS', align: 'right', render: (r) => <span className={r.roas === 0 ? 'text-critical' : ''}>{r.roas}</span> }]} /></div>}
      </Panel>
      {platform === 'Meta' && <Panel title="Country comparison" demo><BarC data={countryCompare} x="country" series={[{ key: 'spend', name: 'Spend €', color: '#E5A33B' }, { key: 'revenue', name: 'Revenue €', color: '#28B985' }]} height={190} legend /></Panel>}
      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''} sub={`${sel?.platform} · ${sel?.country} · ${sel?.product}`}>
        {sel && <><StatusBadge s={sel.status} /><div><KV k="Spend" v={fmtEur(sel.spend)} /><KV k="Revenue" v={fmtEur(sel.revenue)} /><KV k="ROAS" v={sel.roas} /><KV k="Impressions" v={fmtNum(sel.impressions)} /><KV k="Clicks" v={fmtNum(sel.clicks)} /><KV k="Conversions" v={sel.conv} /><KV k="CPA" v={fmtEur(sel.cpa, 2)} /><KV k="CTR / CPC / CPM" v={`${sel.ctr}% / ${fmtEur(sel.cpc, 2)} / ${fmtEur(sel.cpm, 2)}`} /></div><AreaC data={adTrend(14, sel.platform).map((r, i) => ({ ...r, roas: +(sel.roas + Math.sin(i) * 0.4).toFixed(2) }))} x="d" series={[{ key: 'roas', name: 'ROAS (14d)' }]} height={140} /><p className="text-xs text-dim">Read-only demo. Pausing or editing campaigns is not available in the prototype.</p></>}
      </Drawer>
    </div>
  );
}

function Ecom({ days, country }: { days: number; country: string }) {
  const d = useMemo(() => ecommerce(days), [days]);
  const stores = storeSales.filter((s) => country === 'All' || s.store.endsWith(country));
  const rev = sum(d.map((x) => x.revenue)), ord = sum(d.map((x) => x.orders));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3"><Kpi label="Revenue" value={fmtEur(rev)} delta={7.4} /><Kpi label="Orders" value={fmtNum(ord)} delta={5.1} /><Kpi label="AOV" value={fmtEur(rev / ord, 2)} delta={1.9} /><Kpi label="Conversion rate" value="2.8%" delta={0.3} /><Kpi label="Returns" value="3.9%" delta={-0.4} invert /></div>
      <Panel title="Revenue & orders" demo><ComboC data={d} x="d" series={[{ key: 'revenue', name: 'Revenue €', axis: 'l' }, { key: 'orders', name: 'Orders', type: 'line', axis: 'r', color: '#E5A33B' }]} height={240} /></Panel>
      <div className="grid lg:grid-cols-2 gap-3">
        <Panel title="Sales by store" demo><DataTable searchable={false} rows={stores.map((s) => ({ ...s, id: s.store }))} cols={[{ key: 'store', label: 'Store' }, { key: 'revenue', label: 'Revenue', align: 'right', render: (r) => fmtEur(r.revenue) }, { key: 'orders', label: 'Orders', align: 'right' }, { key: 'aov', label: 'AOV', align: 'right', render: (r) => fmtEur(r.aov, 2) }, { key: 'cr', label: 'CR %', align: 'right' }]} empty="No store for this country" /></Panel>
        <Panel title="Top products" demo><DataTable searchable={false} rows={topProducts.map((p) => ({ ...p, id: p.sku }))} cols={[{ key: 'name', label: 'Product' }, { key: 'units', label: 'Units', align: 'right' }, { key: 'revenue', label: 'Revenue', align: 'right', render: (r) => fmtEur(r.revenue) }, { key: 'margin', label: 'Margin %', align: 'right' }, { key: 'returns', label: 'Returns %', align: 'right' }]} /></Panel>
      </div>
    </div>
  );
}

function Creative({ country, platform }: { country: string; platform: string }) {
  const [fmt, setFmt] = useState('All'); const [sel, setSel] = useState<(typeof creatives)[number] | null>(null);
  const rows = creatives.filter((c) => (country === 'All' || c.country === country) && (fmt === 'All' || c.format === fmt) && (platform === 'All' || c.platform === platform));
  return (
    <div className="space-y-3">
      <div className="flex gap-2 items-center"><Select value={fmt} onChange={setFmt} label="Format" options={['All', 'Static', 'Video', 'UGC', 'Lifestyle', 'Before/After', 'Product']} /><span className="text-xs text-dim">{rows.length} creatives</span></div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {rows.map((c, i) => (
          <button key={c.id} onClick={() => setSel(c)} className="panel overflow-hidden text-left hover:border-accent/40 transition-colors">
            <div className="h-28 relative" style={{ background: `linear-gradient(135deg, hsl(${(i * 47 + 200) % 360} 45% 22%), hsl(${(i * 47 + 250) % 360} 40% 14%))` }}>
              <span className="absolute left-3 bottom-2 text-sm font-semibold drop-shadow">“{c.hook}”</span><span className="absolute top-2 right-2"><StatusBadge s={c.status} /></span><span className="absolute top-2 left-2"><Badge>{c.format}</Badge></span>
            </div>
            <div className="p-3 space-y-1"><div className="font-medium text-sm">{c.name}</div><div className="text-xs text-dim">{c.angle} · {c.country} · tested {c.tested}</div>
              <div className="flex gap-3 text-xs pt-1"><span>ROAS <b className={cn('num', c.roas >= 3.2 ? 'text-success' : c.roas < 2.5 ? 'text-critical' : '')}>{c.roas}</b></span><span>CTR <b className="num">{c.ctr}%</b></span><span>Spend <b className="num">{fmtEur(c.spend)}</b></span></div></div>
          </button>
        ))}
        {rows.length === 0 && <div className="text-sm text-dim col-span-full text-center py-10">No creatives for these filters.</div>}
      </div>
      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''} sub={sel ? `${sel.format} · ${sel.angle}` : ''}>
        {sel && <><div><KV k="Hook" v={sel.hook} /><KV k="Angle" v={sel.angle} /><KV k="Country" v={sel.country} /><KV k="Tested" v={sel.tested} /><KV k="ROAS / CTR" v={`${sel.roas} / ${sel.ctr}%`} /><KV k="Related variations" v={sel.vars} /></div>
          <div className="p-3 rounded-md border border-accent/25 bg-accent/5 text-sm space-y-1.5"><div className="label text-accent">Creative Agent analysis (simulated)</div><p>{sel.status === 'Winner' || sel.status === 'Scaling' ? 'Strong hook-to-benefit match. Suggest 3 variations: new first 2 seconds, alternate pastel background, shorter overlay text.' : 'Weak first-frame stop power. Suggest testing a bolder crossed-out problem line and a closer product pack shot.'}</p></div></>}
      </Drawer>
    </div>
  );
}
