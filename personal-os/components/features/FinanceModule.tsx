'use client';
import { useState } from 'react';
import { useTab } from '@/hooks/useTab';
import { AreaC, BarC, Donut, Spark, LineC } from '@/components/charts';
import { Badge, Btn, DataTable, DemoBadge, Kpi, PageHeader, Panel, Progress, Segment, Tabs, Field, Modal } from '@/components/ui';
import { useCoins } from '@/lib/crypto';
import { cashflow, categories, crypto, holdings, portfolio, savingsGoals, transactions } from '@/data/demo/finance';
import { fmtEur, fmtNum, sum, cn } from '@/lib/utils';
import { useStore } from '@/lib/store';

const TABS = ['overview', 'cashflow', 'budget', 'savings', 'investments', 'crypto'] as const;
const DONUT = ['#35A7E8', '#28B985', '#E5A33B', '#B58CF0', '#E05252', '#6FD3D0', '#98A5B5'];

export function FinanceModule() {
  const [tab, setTab] = useTab(TABS, 'overview');
  return (
    <div>
      <PageHeader title="Finance" sub="Budget, savings and investments. All balances are invented demo values – no bank or broker is connected." actions={<DemoBadge label="DEMO VALUES · NOT REAL BALANCES" />} />
      <Tabs value={tab} onChange={setTab} className="mb-4" tabs={[{ id: 'overview', label: 'Overview' }, { id: 'cashflow', label: 'Income & Expenses' }, { id: 'budget', label: 'Budget' }, { id: 'savings', label: 'Savings' }, { id: 'investments', label: 'Investments' }, { id: 'crypto', label: 'Crypto Watchlist' }]} />
      {tab === 'overview' && <Overview />}
      {tab === 'cashflow' && <Cashflow />}
      {tab === 'budget' && <Budget />}
      {tab === 'savings' && <Savings />}
      {tab === 'investments' && <Invest />}
      {tab === 'crypto' && <Crypto />}
    </div>
  );
}
function Overview() {
  const inc = cashflow[11].income, exp = cashflow[11].expenses;
  const hv = sum(holdings.map((h) => h.qty * h.price));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3"><Kpi label="Income (Dec)" value={fmtEur(inc)} delta={3.2} /><Kpi label="Expenses (Dec)" value={fmtEur(exp)} delta={-1.8} invert /><Kpi label="Savings rate" value={`${Math.round(((inc - exp) / inc) * 100)}%`} delta={2.4} /><Kpi label="Portfolio (demo)" value={fmtEur(hv)} delta={1.1} /></div>
      <div className="grid lg:grid-cols-3 gap-3">
        <Panel title="Income vs expenses" className="lg:col-span-2" demo><BarC data={cashflow} x="m" series={[{ key: 'income', name: 'Income', color: '#28B985' }, { key: 'expenses', name: 'Expenses', color: '#E5A33B' }]} height={230} legend /></Panel>
        <Panel title="Spend by category" demo><div className="flex items-center gap-3"><Donut size={130} data={categories.map((c, i) => ({ name: c.name, value: c.spent, color: DONUT[i % 7] }))} center={fmtEur(sum(categories.map((c) => c.spent)))} /><ul className="text-xs space-y-1 flex-1">{categories.slice(0, 5).map((c, i) => <li key={c.name} className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm" style={{ background: DONUT[i] }} /><span className="truncate">{c.name}</span><b className="ml-auto num">{c.spent}</b></li>)}</ul></div></Panel>
      </div>
      <Panel title="Portfolio value (12 m)" demo><AreaC data={portfolio} x="m" series={[{ key: 'value', name: '€', color: '#28B985' }]} height={170} /></Panel>
    </div>
  );
}
function Cashflow() {
  const { s, set, toast } = useStore();
  const [tx, setTx] = useState(transactions); const [open, setOpen] = useState(false); const [d, setD] = useState({ desc: '', amount: '', cat: 'Groceries' });
  void s; void set;
  return (
    <div className="space-y-3">
      <Panel title="Transactions (December)" demo actions={<Btn variant="outline" size="sm" onClick={() => setOpen(true)}>Add demo entry</Btn>}>
        <DataTable rows={tx} cols={[{ key: 'date', label: 'Date' }, { key: 'desc', label: 'Description' }, { key: 'cat', label: 'Category', render: (t) => <Badge>{t.cat}</Badge> }, { key: 'amount', label: 'Amount', align: 'right', render: (t) => <span className={t.amount > 0 ? 'text-success' : ''}>{t.amount > 0 ? '+' : ''}{fmtNum(t.amount, 2)} €</span> }]} initialSort={{ key: 'date', dir: -1 }} />
      </Panel>
      <Modal open={open} onClose={() => setOpen(false)} title="Add demo transaction" footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Cancel</Btn><Btn variant="primary" onClick={() => { if (!d.desc || !+d.amount) { toast('Description and amount required', 'warn'); return; } setTx([{ id: `x${Date.now()}`, date: '2026-12-19', desc: d.desc, cat: d.cat, amount: +d.amount }, ...tx]); setOpen(false); setD({ desc: '', amount: '', cat: 'Groceries' }); toast('Entry added (local only)'); }}>Add</Btn></>}>
        <Field label="Description"><input className="input" value={d.desc} onChange={(e) => setD({ ...d, desc: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Amount (− expense)"><input className="input" type="number" value={d.amount} onChange={(e) => setD({ ...d, amount: e.target.value })} /></Field><Field label="Category"><select className="input" value={d.cat} onChange={(e) => setD({ ...d, cat: e.target.value })}>{[...categories.map((c) => c.name), 'Income'].map((c) => <option key={c}>{c}</option>)}</select></Field></div>
      </Modal>
    </div>
  );
}
function Budget() {
  const tot = sum(categories.map((c) => c.budget)), sp = sum(categories.map((c) => c.spent));
  return (
    <div className="space-y-3">
      <div className="grid md:grid-cols-3 gap-3"><Kpi label="Monthly budget" value={fmtEur(tot)} /><Kpi label="Spent" value={fmtEur(sp)} sub={`${Math.round((sp / tot) * 100)}% of budget · 63% of month`} /><Kpi label="Projected surplus" value={fmtEur(412)} tone="success" /></div>
      <Panel title="Category budgets" demo><ul className="space-y-3">{categories.map((c) => { const p = (c.spent / c.budget) * 100; return <li key={c.name}><div className="flex justify-between text-sm mb-1"><span>{c.name}</span><span className="num text-mute">{fmtEur(c.spent)} / {fmtEur(c.budget)} {p > 100 && <Badge tone="critical">over</Badge>}</span></div><Progress value={p} tone={p > 100 ? 'critical' : p > 85 ? 'warning' : 'success'} /></li>; })}</ul></Panel>
    </div>
  );
}
function Savings() {
  const { toast } = useStore();
  const [g, setG] = useState(savingsGoals);
  return <div className="grid md:grid-cols-3 gap-3">{g.map((x) => <Panel key={x.id} title={x.name} demo><div className="text-2xl font-semibold num">{fmtEur(x.saved)}</div><div className="text-xs text-dim mb-2">of {fmtEur(x.target)} · {Math.round((x.saved / x.target) * 100)}%</div><Progress value={(x.saved / x.target) * 100} tone="success" /><div className="mt-3 flex gap-2"><Btn size="sm" variant="outline" onClick={() => { setG((l) => l.map((y) => (y.id === x.id ? { ...y, saved: Math.min(y.target, y.saved + 50) } : y))); toast('+€50 (simulated)'); }}>+ €50</Btn></div></Panel>)}</div>;
}
function Invest() {
  return (
    <div className="space-y-3">
      <Panel title="Holdings" demo><DataTable rows={holdings.map((h) => ({ ...h, id: h.id, value: h.qty * h.price, pnl: ((h.price - h.cost) / h.cost) * 100 }))} cols={[{ key: 'asset', label: 'Asset' }, { key: 'type', label: 'Type' }, { key: 'qty', label: 'Qty', align: 'right' }, { key: 'price', label: 'Price', align: 'right', render: (h) => fmtEur(h.price, 2) }, { key: 'value', label: 'Value', align: 'right', render: (h) => fmtEur(h.value) }, { key: 'pnl', label: 'P/L', align: 'right', render: (h) => <span className={h.pnl >= 0 ? 'text-success' : 'text-critical'}>{h.pnl >= 0 ? '+' : ''}{h.pnl.toFixed(1)}%</span> }, { key: 'chg', label: '1d', align: 'right', render: (h) => <span className={h.chg >= 0 ? 'text-success' : 'text-critical'}>{h.chg}%</span> }]} searchable={false} /></Panel>
      <Panel title="Value history" demo><AreaC data={portfolio} x="m" series={[{ key: 'value', name: '€', color: '#35A7E8' }]} height={200} /></Panel>
    </div>
  );
}
function Crypto() {
  const cg = useCoins(); const coins = cg.status === 'live' && cg.data ? cg.data : crypto;
  const [r, setR] = useState<'24h' | '7d'>('24h'); const [watch, setWatch] = useState<Record<string, boolean>>({ BTC: true, ETH: true, SOL: true, ADA: false });
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">{cg.status === 'live' ? <Badge tone="success" dot>LIVE · CoinGecko (EUR)</Badge> : cg.status === 'loading' ? <Badge tone="accent">Loading…</Badge> : <span className="flex items-center gap-2"><DemoBadge label="SIMULATED – CoinGecko unavailable" /><Btn size="sm" variant="outline" onClick={cg.retry}>Retry</Btn></span>}<Segment value={r} onChange={setR} options={[{ id: '24h', label: '24h' }, { id: '7d', label: '7d' }]} /></div>
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
        {coins.map((c) => { const ch = r === '24h' ? c.chg24 : c.chg7; return <div key={c.sym} className={cn('panel p-3.5', !watch[c.sym] && 'opacity-60')}><div className="flex justify-between"><div><b>{c.sym}</b> <span className="text-xs text-dim">{c.name}</span></div><button className="text-xs text-dim hover:text-fg" onClick={() => setWatch((w) => ({ ...w, [c.sym]: !w[c.sym] }))}>{watch[c.sym] ? '★ Watching' : '☆ Watch'}</button></div><div className="text-xl font-semibold num mt-1">{c.price >= 100 ? fmtEur(c.price) : `€${c.price}`}</div><div className={cn('text-sm num', ch >= 0 ? 'text-success' : 'text-critical')}>{ch >= 0 ? '▲' : '▼'} {Math.abs(ch)}%</div><div className="h-10 mt-2"><Spark data={c.hist} color={ch >= 0 ? '#28B985' : '#E05252'} /></div></div>; })}
      </div>
    </div>
  );
}
