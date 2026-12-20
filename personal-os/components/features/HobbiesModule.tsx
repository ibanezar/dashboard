'use client';
import { cleanUser, useObs } from '@/lib/inat';
import { useState } from 'react';
import { Camera, Plus } from 'lucide-react';
import { useTab } from '@/hooks/useTab';
import { useStore } from '@/lib/store';
import { AreaC, Spark } from '@/components/charts';
import { priceFor, searchCards, type CardHit } from '@/lib/tcg';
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
  const { s, set, toast, log } = useStore();
  const [hits, setHits] = useState<CardHit[] | null>(null); const [busy, setBusy] = useState(false); const [lookErr, setLookErr] = useState('');
  const [ref, setRef] = useState(false);
  async function lookup(game: CardHit['game'], name: string) {
    if (!name.trim()) { toast('Enter a name first', 'warn'); return; }
    setBusy(true); setLookErr(''); setHits(null);
    try { const h = await searchCards(game, name.trim()); setHits(h); if (!h.length) setLookErr('No cards found.'); } catch (e) { setLookErr(`Lookup failed (${String((e as Error).message ?? e)}). Enter values by hand.`); } finally { setBusy(false); }
  }
  async function refresh() {
    setRef(true); let ok = 0, skip = 0, fail = 0; const upd: Record<string, number> = {};
    for (const c of s.tcg.filter((x) => !x.sold)) { try { const v = await priceFor(c); if (v !== null) { upd[c.id] = v; ok++; } else skip++; } catch { fail++; } }
    if (ok) set('tcg', (l) => l.map((x) => (upd[x.id] !== undefined ? { ...x, value: upd[x.id], live: true, priceAt: Date.now(), hist: [...x.hist.slice(1), upd[x.id]] } : x)));
    setRef(false); log('Hobbies', `Card prices refreshed: ${ok} updated, ${skip} not matched, ${fail} failed`, ok ? 'success' : 'warning'); toast(`${ok} prices updated · ${skip} not matched · ${fail} failed`, ok ? 'ok' : 'warn');
  }
  const [game, setGame] = useState('All'); const [sel, setSel] = useState<TcgCard | null>(null); const [add, setAdd] = useState(false);
  const [f, setF] = useState({ name: '', set: '', game: 'Pokémon', buy: '', value: '', rarity: '', live: false });
  const owned = s.tcg.filter((c) => !c.sold); const sold = s.tcg.filter((c) => c.sold);
  const rows = s.tcg.filter((c) => game === 'All' || c.game === game);
  const val = sum(owned.map((c) => c.value)), cost = sum(owned.map((c) => c.buy));
  const sel2 = sel ? s.tcg.find((c) => c.id === sel.id) ?? sel : null;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3"><Kpi label="Cards owned" value={owned.length} /><Kpi label="Est. value" value={fmtEur(val)} delta={((val - cost) / cost) * 100} sub="vs. purchase" /><Kpi label="Watchlist" value={s.tcg.filter((c) => c.watch).length} /><Kpi label="Realised sales" value={fmtEur(sum(sold.map((c) => c.value - c.buy)))} sub={`${sold.length} sold`} /></div>
      <Panel title="Inventory" demo={!s.tcg.some((c) => c.live)} sub={s.tcg.some((c) => c.live) ? `${s.tcg.filter((c) => c.live).length} card(s) with live Cardmarket prices (EUR); others are simulated` : 'Prices are simulated until refreshed'} actions={<><Btn size="sm" variant="outline" disabled={ref} onClick={refresh}>{ref ? 'Refreshing…' : 'Refresh prices'}</Btn><Btn variant="primary" size="sm" onClick={() => setAdd(true)}><Plus size={12} />Add card</Btn></>}>
        <DataTable rows={rows} onRow={setSel} pageSize={10} toolbar={<Select value={game} onChange={setGame} options={['All', 'Pokémon', 'Yu-Gi-Oh!']} label="Game" />}
          cols={[{ key: 'name', label: 'Card', render: (c) => <div><div className="font-medium">{c.name}</div><div className="text-2xs text-dim">{c.set}</div></div> }, { key: 'game', label: 'Game' }, { key: 'rarity', label: 'Rarity' }, { key: 'condition', label: 'Cond.' }, { key: 'buy', label: 'Bought', align: 'right', render: (c) => fmtEur(c.buy) }, { key: 'value', label: 'Est. value', align: 'right', render: (c) => <span>{fmtEur(c.value)}{c.live && <span className="ml-1 text-2xs text-success" title="Live Cardmarket price">●</span>}</span> }, { key: 'pl', label: 'P/L', align: 'right', value: (c) => c.value - c.buy, render: (c) => <span className={c.value >= c.buy ? 'text-success' : 'text-critical'}>{c.value >= c.buy ? '+' : ''}{fmtEur(c.value - c.buy)}</span> }, { key: 'trend', label: '20d', value: (c) => c.hist[19] - c.hist[0], render: (c) => <div className="w-16 h-6"><Spark data={c.hist} color={c.hist[19] >= c.hist[0] ? '#28B985' : '#E05252'} /></div> }, { key: 'watch', label: 'Watch', render: (c) => c.sold ? <Badge>Sold</Badge> : <span onClick={(e) => e.stopPropagation()}><Toggle on={c.watch} label={`Watch ${c.name}`} onChange={(v) => set('tcg', (l) => l.map((x) => (x.id === c.id ? { ...x, watch: v } : x)))} /></span> }]} />
      </Panel>
      <Drawer open={!!sel2} onClose={() => setSel(null)} title={sel2?.name ?? ''} sub={sel2 ? `${sel2.set} · ${sel2.rarity}` : ''} footer={sel2 && !sel2.sold && <Btn variant="outline" onClick={() => { set('tcg', (l) => l.map((x) => (x.id === sel2.id ? { ...x, sold: true, watch: false } : x))); toast('Marked as sold (local record)'); setSel(null); }}>Mark as sold</Btn>}>
        {sel2 && <><div><KV k="Game" v={sel2.game} /><KV k="Condition" v={sel2.condition} /><KV k="Purchase" v={fmtEur(sel2.buy)} /><KV k="Estimated" v={fmtEur(sel2.value)} /></div><div className="label">Simulated price history (20 d)</div><AreaC data={sel2.hist.map((v, i) => ({ d: `${i + 1}`, v }))} x="d" series={[{ key: 'v', name: '€' }]} height={160} /></>}
      </Drawer>
      <Modal open={add} onClose={() => setAdd(false)} title="Add card" footer={<><Btn variant="ghost" onClick={() => setAdd(false)}>Cancel</Btn><Btn variant="primary" onClick={() => { if (!f.name.trim()) { toast('Name required', 'warn'); return; } const v = +f.value || +f.buy || 1; set('tcg', (l) => [{ id: uid('k'), game: f.game as TcgCard['game'], name: f.name, set: f.set || '—', rarity: f.rarity || 'Rare', condition: 'NM', buy: +f.buy || 0, value: v, watch: false, live: f.live || undefined, priceAt: f.live ? Date.now() : undefined, hist: Array.from({ length: 20 }, (_, i) => +(v * (0.95 + Math.sin(i) * 0.03)).toFixed(2)) }, ...l]); setAdd(false); setF({ name: '', set: '', game: 'Pokémon', buy: '', value: '', rarity: '', live: false }); setHits(null); toast('Card added'); }}>Add</Btn></>}>
        <Field label="Name"><div className="flex gap-2"><input className="input flex-1" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value, live: false })} onKeyDown={(e) => e.key === 'Enter' && lookup(f.game as CardHit['game'], f.name)} /><Btn variant="outline" size="sm" disabled={busy} onClick={() => lookup(f.game as CardHit['game'], f.name)}>{busy ? 'Searching…' : 'Look up'}</Btn></div></Field>
        {lookErr && <p className="text-xs text-warning mb-2">{lookErr}</p>}
        {hits && hits.length > 0 && <div className="max-h-52 overflow-y-auto mb-3 border border-line rounded-md divide-y divide-line">{hits.map((h) => <button key={h.id} type="button" className="w-full flex items-center gap-3 p-2 text-left hover:bg-elevated" onClick={() => { setF({ ...f, name: h.name, set: h.set, rarity: h.rarity, value: h.price !== null ? String(h.price) : f.value, live: h.price !== null }); setHits(null); }}>{/* eslint-disable-next-line @next/next/no-img-element */}{h.image && <img src={h.image} alt="" className="w-8 h-11 object-contain" />}<span className="flex-1 min-w-0"><span className="block text-sm truncate">{h.name}</span><span className="block text-2xs text-dim truncate">{h.set} · {h.rarity}</span></span><span className="text-sm num">{h.price !== null ? fmtEur(h.price) : 'no price'}</span></button>)}<p className="text-2xs text-dim p-2">Prices: Cardmarket trend via {f.game === 'Pokémon' ? 'pokemontcg.io' : 'YGOPRODeck'}.</p></div>}
        <div className="grid grid-cols-2 gap-3"><Field label="Set"><input className="input" value={f.set} onChange={(e) => setF({ ...f, set: e.target.value })} /></Field><Field label="Game"><select className="input" value={f.game} onChange={(e) => setF({ ...f, game: e.target.value })}><option>Pokémon</option><option>Yu-Gi-Oh!</option></select></Field><Field label="Bought (€)"><input type="number" className="input" value={f.buy} onChange={(e) => setF({ ...f, buy: e.target.value })} /></Field><Field label="Est. value (€)"><input type="number" className="input" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></Field></div>
      </Modal>
    </div>
  );
}
function Inat() {
  const { s, set } = useStore(); const [draft, setDraft] = useState(s.prefs.inatUser); const o = useObs(s.prefs.inatUser);
  return (
    <Panel title="iNaturalist · latest observations" sub={s.prefs.inatUser ? `@${cleanUser(s.prefs.inatUser)}` : 'Enter your iNaturalist username'} demo={false}
      actions={o.status === 'live' ? <Badge tone="success" dot>LIVE · iNaturalist</Badge> : o.status === 'loading' ? <Badge tone="accent">Loading…</Badge> : undefined}>
      <div className="flex gap-2 mb-3 max-w-md"><input className="input" placeholder="username (e.g. from inaturalist.org/people/…)" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && set('prefs', (p) => ({ ...p, inatUser: cleanUser(draft) }))} /><Btn variant="primary" size="sm" onClick={() => set('prefs', (p) => ({ ...p, inatUser: cleanUser(draft) }))}>Show</Btn></div>
      {o.status === 'idle' && <p className="text-sm text-dim">No username set yet. Observations are public; nothing is stored except the username, in this browser.</p>}
      {o.status === 'error' && <div className="text-sm text-warning flex items-center gap-2">Could not load observations ({o.error}).<Btn size="sm" variant="outline" onClick={o.retry}>Retry</Btn></div>}
      {o.status === 'live' && o.data && (o.data.length === 0 ? <p className="text-sm text-dim">No observations found for this user.</p> : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {o.data.map((x) => (
            <a key={x.id} href={x.url} target="_blank" rel="noreferrer noopener" className="panel overflow-hidden group block">
              <div className="aspect-[4/3] bg-elevated">{/* eslint-disable-next-line @next/next/no-img-element */}{x.photo ? <img src={x.photo} alt={x.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-dim text-xs">No photo</div>}</div>
              <div className="p-2"><div className="text-sm font-medium truncate">{x.name}</div><div className="text-2xs text-dim italic truncate">{x.sci}</div><div className="text-2xs text-mute truncate">{x.date}{x.place ? ` · ${x.place}` : ''}</div>{x.grade === 'research' && <Badge tone="success" className="mt-1">Research grade</Badge>}</div>
            </a>
          ))}
        </div>
      ))}
      <p className="text-2xs text-dim mt-3">Source: iNaturalist (observations are credited to their authors, see each link for photo licence).</p>
    </Panel>
  );
}
function Photo() {
  const [sel, setSel] = useState<(typeof PHOTOS)[number] | null>(null); const [sp, setSp] = useState('All');
  const rows = PHOTOS.filter((p) => sp === 'All' || p.species === sp);
  return (
    <div className="space-y-3">
      <Inat />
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
