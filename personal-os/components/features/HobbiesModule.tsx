'use client';
import { useState } from 'react';
import { Camera, Plus } from 'lucide-react';
import { useTab } from '@/hooks/useTab';
import { useStore } from '@/lib/store';
import { AreaC, Spark } from '@/components/charts';
import { Badge, Btn, DataTable, DemoBadge, Drawer, Field, KV, Kpi, Modal, PageHeader, Panel, Select, StatusBadge, Tabs, Toggle } from '@/components/ui';
import { ANIMALS, ANIMAL_LOG, GEAR, PHOTOS } from '@/data/demo/hobbies';
import { fmtEur, sum, uid } from '@/lib/utils';
import type { TcgCard } from '@/types';

const TABS = ['tcg', 'photo', 'animals'] as const;
export function HobbiesModule() {
  const [tab, setTab] = useTab(TABS, 'tcg');
  return (
    <div>
      <PageHeader title="Hobbies & Collections" sub="TCG inventory, photography and animal care. Values and price history are simulated." actions={<DemoBadge label="SIMULATED PRICES" />} />
      <Tabs value={tab} onChange={setTab} className="mb-4" tabs={[{ id: 'tcg', label: 'TCG Collection' }, { id: 'photo', label: 'Photography & Nature' }, { id: 'animals', label: 'Animal Collection' }]} />
      {tab === 'tcg' && <Tcg />}
      {tab === 'photo' && <Photo />}
      {tab === 'animals' && <Animals />}
    </div>
  );
}
function Tcg() {
  const { s, set, toast } = useStore();
  const [game, setGame] = useState('All'); const [sel, setSel] = useState<TcgCard | null>(null); const [add, setAdd] = useState(false);
  const [f, setF] = useState({ name: '', set: '', game: 'Pokémon', buy: '', value: '' });
  const owned = s.tcg.filter((c) => !c.sold); const sold = s.tcg.filter((c) => c.sold);
  const rows = s.tcg.filter((c) => game === 'All' || c.game === game);
  const val = sum(owned.map((c) => c.value)), cost = sum(owned.map((c) => c.buy));
  const sel2 = sel ? s.tcg.find((c) => c.id === sel.id) ?? sel : null;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3"><Kpi label="Cards owned" value={owned.length} /><Kpi label="Est. value" value={fmtEur(val)} delta={((val - cost) / cost) * 100} sub="vs. purchase" /><Kpi label="Watchlist" value={s.tcg.filter((c) => c.watch).length} /><Kpi label="Realised sales" value={fmtEur(sum(sold.map((c) => c.value - c.buy)))} sub={`${sold.length} sold`} /></div>
      <Panel title="Inventory" demo actions={<Btn variant="primary" size="sm" onClick={() => setAdd(true)}><Plus size={12} />Add card</Btn>}>
        <DataTable rows={rows} onRow={setSel} pageSize={10} toolbar={<Select value={game} onChange={setGame} options={['All', 'Pokémon', 'Yu-Gi-Oh!']} label="Game" />}
          cols={[{ key: 'name', label: 'Card', render: (c) => <div><div className="font-medium">{c.name}</div><div className="text-2xs text-dim">{c.set}</div></div> }, { key: 'game', label: 'Game' }, { key: 'rarity', label: 'Rarity' }, { key: 'condition', label: 'Cond.' }, { key: 'buy', label: 'Bought', align: 'right', render: (c) => fmtEur(c.buy) }, { key: 'value', label: 'Est. value', align: 'right', render: (c) => fmtEur(c.value) }, { key: 'pl', label: 'P/L', align: 'right', value: (c) => c.value - c.buy, render: (c) => <span className={c.value >= c.buy ? 'text-success' : 'text-critical'}>{c.value >= c.buy ? '+' : ''}{fmtEur(c.value - c.buy)}</span> }, { key: 'trend', label: '20d', value: (c) => c.hist[19] - c.hist[0], render: (c) => <div className="w-16 h-6"><Spark data={c.hist} color={c.hist[19] >= c.hist[0] ? '#28B985' : '#E05252'} /></div> }, { key: 'watch', label: 'Watch', render: (c) => c.sold ? <Badge>Sold</Badge> : <span onClick={(e) => e.stopPropagation()}><Toggle on={c.watch} label={`Watch ${c.name}`} onChange={(v) => set('tcg', (l) => l.map((x) => (x.id === c.id ? { ...x, watch: v } : x)))} /></span> }]} />
      </Panel>
      <Drawer open={!!sel2} onClose={() => setSel(null)} title={sel2?.name ?? ''} sub={sel2 ? `${sel2.set} · ${sel2.rarity}` : ''} footer={sel2 && !sel2.sold && <Btn variant="outline" onClick={() => { set('tcg', (l) => l.map((x) => (x.id === sel2.id ? { ...x, sold: true, watch: false } : x))); toast('Marked as sold (local record)'); setSel(null); }}>Mark as sold</Btn>}>
        {sel2 && <><div><KV k="Game" v={sel2.game} /><KV k="Condition" v={sel2.condition} /><KV k="Purchase" v={fmtEur(sel2.buy)} /><KV k="Estimated" v={fmtEur(sel2.value)} /></div><div className="label">Simulated price history (20 d)</div><AreaC data={sel2.hist.map((v, i) => ({ d: `${i + 1}`, v }))} x="d" series={[{ key: 'v', name: '€' }]} height={160} /></>}
      </Drawer>
      <Modal open={add} onClose={() => setAdd(false)} title="Add card" footer={<><Btn variant="ghost" onClick={() => setAdd(false)}>Cancel</Btn><Btn variant="primary" onClick={() => { if (!f.name.trim()) { toast('Name required', 'warn'); return; } const v = +f.value || +f.buy || 1; set('tcg', (l) => [{ id: uid('k'), game: f.game as TcgCard['game'], name: f.name, set: f.set || '—', rarity: 'Rare', condition: 'NM', buy: +f.buy || 0, value: v, watch: false, hist: Array.from({ length: 20 }, (_, i) => +(v * (0.95 + Math.sin(i) * 0.03)).toFixed(2)) }, ...l]); setAdd(false); setF({ name: '', set: '', game: 'Pokémon', buy: '', value: '' }); toast('Card added'); }}>Add</Btn></>}>
        <Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Set"><input className="input" value={f.set} onChange={(e) => setF({ ...f, set: e.target.value })} /></Field><Field label="Game"><select className="input" value={f.game} onChange={(e) => setF({ ...f, game: e.target.value })}><option>Pokémon</option><option>Yu-Gi-Oh!</option></select></Field><Field label="Bought (€)"><input type="number" className="input" value={f.buy} onChange={(e) => setF({ ...f, buy: e.target.value })} /></Field><Field label="Est. value (€)"><input type="number" className="input" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></Field></div>
      </Modal>
    </div>
  );
}
function Photo() {
  const [sel, setSel] = useState<(typeof PHOTOS)[number] | null>(null); const [sp, setSp] = useState('All');
  const rows = PHOTOS.filter((p) => sp === 'All' || p.species === sp);
  return (
    <div className="space-y-3">
      <Select value={sp} onChange={setSp} options={['All', ...Array.from(new Set(PHOTOS.map((p) => p.species)))]} label="Subject" />
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">{rows.map((p) => <button key={p.id} onClick={() => setSel(p)} className="panel overflow-hidden text-left group"><div className="aspect-[4/3] flex items-end p-2 transition-transform group-hover:scale-[1.02]" style={{ background: `linear-gradient(160deg, hsl(${p.hue} 40% 30%), hsl(${p.hue + 30} 45% 10%))` }}><Camera size={14} className="text-white/50" /></div><div className="p-2"><div className="text-sm font-medium truncate">{p.title}</div><div className="text-2xs text-dim truncate">{p.place}</div></div></button>)}</div>
      <p className="text-xs text-dim">Gallery shows generated placeholders – no photo library is connected.</p>
      <div className="grid lg:grid-cols-2 gap-3">
        <Panel title="Gear" demo><ul className="space-y-1.5 text-sm">{GEAR.map((g) => <li key={g.item} className="flex justify-between"><span>{g.item}</span><span className="text-dim">{g.note}</span></li>)}</ul></Panel>
        <Panel title="Photo post ideas" demo><ul className="space-y-1.5 text-sm">{PHOTOS.map((p) => <li key={p.id} className="flex justify-between gap-3"><span className="truncate">{p.title}</span><Badge tone="accent">{p.idea}</Badge></li>)}</ul></Panel>
      </div>
      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.title ?? ''} sub={sel?.place}>
        {sel && <><div className="aspect-[4/3] rounded-md" style={{ background: `linear-gradient(160deg, hsl(${sel.hue} 40% 30%), hsl(${sel.hue + 30} 45% 10%))` }} /><div className="label">EXIF (simulated)</div><div><KV k="Camera" v={sel.cam} /><KV k="Lens" v={sel.lens} /><KV k="ISO" v={sel.iso} /><KV k="Aperture" v={sel.ap} /><KV k="Shutter" v={sel.sh} /><KV k="Focal length" v={sel.fl} /><KV k="Subject" v={sel.species} /></div></>}
      </Drawer>
    </div>
  );
}
function Animals() {
  const { toast } = useStore();
  const [log, setLog] = useState(ANIMAL_LOG);
  return (
    <div className="grid lg:grid-cols-3 gap-3">
      <div className="lg:col-span-2 grid md:grid-cols-2 gap-3">{ANIMALS.map((a) => <Panel key={a.id} title={a.name} sub={a.species} demo actions={<Btn size="sm" variant="outline" onClick={() => { setLog((l) => [{ id: `l${Date.now()}`, when: 'Just now', text: `${a.name} fed` }, ...l]); toast(`${a.name} fed – logged`); }}>Log feeding</Btn>}><div><KV k="Born" v={a.born} /><KV k="Weight" v={a.weight} /><KV k="Feeding" v={a.feeding} /><KV k="Last fed" v={a.lastFed} /><KV k="Next shed" v={a.nextShed} /></div><p className="text-xs text-warning mt-2">{a.note}</p></Panel>)}</div>
      <Panel title="Observations & care log" demo><ul className="space-y-2">{log.map((l) => <li key={l.id} className="text-sm"><span className="text-2xs text-dim block">{l.when}</span>{l.text}</li>)}</ul></Panel>
    </div>
  );
}
