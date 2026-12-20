'use client';
import { CalendarPanel, InboxPanel } from '@/components/features/GoogleParts';
import { CommutePanel } from '@/components/features/CommuteCard';
import { useState } from 'react';
import { Cake, Plus, Trash2 } from 'lucide-react';
import { useTab } from '@/hooks/useTab';
import { useStore } from '@/lib/store';
import { Badge, Btn, Check, DemoBadge, EmptyState, PageHeader, Panel, Progress, Tabs } from '@/components/ui';
import { BIRTHDAYS, FAMILY, GOALS, REMINDERS, WEEK_REVIEW } from '@/data/demo/personal';
import { EVENTS } from '@/data/demo/notifications';
import { addDays, cn, shortDate, uid } from '@/lib/utils';

const TABS = ['today', 'commute', 'calendar', 'lists', 'goals', 'habits', 'review'] as const;
export function PersonalModule() {
  const [tab, setTab] = useTab(TABS, 'today');
  const { s, set, today, toast } = useStore();
  const [item, setItem] = useState('');
  const [rem, setRem] = useState(REMINDERS);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return (
    <div>
      <PageHeader title="Personal Life" sub="Today, upcoming, family, lists and habits. Google Calendar and Gmail are live once connected (Data Center); the rest is demo." actions={<DemoBadge />} />
      <Tabs value={tab} onChange={setTab} className="mb-4" tabs={[{ id: 'today', label: 'Today & Upcoming' }, { id: 'commute', label: 'Commute' }, { id: 'calendar', label: 'Calendars' }, { id: 'lists', label: 'Lists & Reminders' }, { id: 'goals', label: 'Goals' }, { id: 'habits', label: 'Habits' }, { id: 'review', label: 'Weekly review' }]} />
      {tab === 'today' && (
        <div className="grid lg:grid-cols-2 gap-3">
          <CalendarPanel /><InboxPanel />
          <Panel title={`Today · ${shortDate(today)}`} demo><ul className="space-y-1">{s.today.map((t) => <li key={t.id} className="flex items-center gap-3 py-1.5"><Check on={t.done} label={`Toggle ${t.title}`} onChange={(v) => set('today', (l) => l.map((x) => (x.id === t.id ? { ...x, done: v } : x)))} /><span className="w-12 text-xs text-dim num">{t.time}</span><span className={cn('flex-1 text-sm', t.done && 'line-through text-dim')}>{t.title}</span><Badge>{t.kind}</Badge></li>)}</ul>
            <div className="mt-3 text-xs text-dim">{s.today.filter((t) => t.done).length} / {s.today.length} done</div><Progress value={(s.today.filter((t) => t.done).length / s.today.length) * 100} tone="success" /></Panel>
          <Panel title="Upcoming" demo><ul className="space-y-2.5">{[...EVENTS.map((e) => ({ id: e.id, d: e.dayIn, t: e.title, tag: e.type })), ...FAMILY.map((e) => ({ id: e.id, d: e.dayIn, t: e.title, tag: e.who })), ...BIRTHDAYS.filter((b) => b.dayIn < 15).map((b) => ({ id: b.name, d: b.dayIn, t: `${b.name}'s birthday`, tag: 'Birthday' }))].sort((a, b) => a.d - b.d).map((e) => <li key={e.id} className="flex gap-3 text-sm"><span className="w-14 text-xs text-dim num pt-0.5">{e.d === 0 ? 'Today' : shortDate(addDays(today, e.d))}</span><span className="flex-1">{e.t}</span><Badge tone={e.tag === 'Birthday' ? 'warning' : 'neutral'}>{e.tag}</Badge></li>)}</ul></Panel>
        </div>
      )}
      {tab === 'commute' && <CommutePanel />}
      {tab === 'calendar' && (
        <div className="grid lg:grid-cols-2 gap-3">
          <Panel title="Personal calendar" demo><ul className="space-y-2">{EVENTS.map((e) => <li key={e.id} className="flex gap-3 text-sm"><span className="w-14 text-xs text-dim">{shortDate(addDays(today, e.dayIn))}</span>{e.time} · {e.title}</li>)}</ul></Panel>
          <Panel title="Family calendar" demo><ul className="space-y-2">{FAMILY.map((e) => <li key={e.id} className="flex gap-3 text-sm"><span className="w-14 text-xs text-dim">{shortDate(addDays(today, e.dayIn))}</span><span className="flex-1">{e.title}</span><Badge>{e.who}</Badge></li>)}</ul></Panel>
          <Panel title="Birthdays" demo className="lg:col-span-2"><div className="flex gap-3 flex-wrap">{BIRTHDAYS.map((b) => <div key={b.name} className="px-3 py-2 rounded-md border border-line bg-bg flex items-center gap-2 text-sm"><Cake size={14} className="text-warning" />{b.name}<span className="text-xs text-dim">in {b.dayIn} days</span></div>)}</div></Panel>
        </div>
      )}
      {tab === 'lists' && (
        <div className="grid lg:grid-cols-2 gap-3">
          <Panel title="Shopping list" demo>
            <form onSubmit={(e) => { e.preventDefault(); if (!item.trim()) return; set('shopping', (l) => [...l, { id: uid('s'), text: item.trim(), done: false }]); setItem(''); }} className="flex gap-2 mb-3"><input className="input" value={item} onChange={(e) => setItem(e.target.value)} placeholder="Add item…" aria-label="New item" /><Btn variant="primary" type="submit" disabled={!item.trim()}><Plus size={13} />Add</Btn></form>
            {s.shopping.length === 0 && <EmptyState title="List is empty" />}
            <ul className="space-y-1">{s.shopping.map((x) => <li key={x.id} className="flex items-center gap-2.5 py-1"><Check on={x.done} label={x.text} onChange={(v) => set('shopping', (l) => l.map((y) => (y.id === x.id ? { ...y, done: v } : y)))} /><span className={cn('flex-1 text-sm', x.done && 'line-through text-dim')}>{x.text}</span><Btn size="icon" variant="ghost" className="!h-6 !w-6" aria-label="Remove" onClick={() => set('shopping', (l) => l.filter((y) => y.id !== x.id))}><Trash2 size={12} /></Btn></li>)}</ul>
            {s.shopping.some((x) => x.done) && <Btn size="sm" variant="ghost" className="mt-2" onClick={() => set('shopping', (l) => l.filter((x) => !x.done))}>Clear checked</Btn>}
          </Panel>
          <Panel title="Reminders" demo><ul className="space-y-2">{rem.map((r) => <li key={r.id} className="flex items-center gap-3 text-sm"><span className="w-14 text-xs text-dim">{shortDate(addDays(today, r.dayIn))}</span><span className="flex-1">{r.text}</span><Btn size="sm" variant="ghost" onClick={() => { setRem((l) => l.filter((x) => x.id !== r.id)); toast('Reminder done'); }}>Done</Btn></li>)}{rem.length === 0 && <EmptyState title="No reminders" />}</ul></Panel>
        </div>
      )}
      {tab === 'goals' && <div className="grid md:grid-cols-3 gap-3">{GOALS.map((g) => <Panel key={g.id} title={g.name} demo><div className="text-2xl font-semibold num">{g.progress}%</div><div className="text-xs text-dim mb-2">Due {g.due}</div><Progress value={g.progress} tone="accent" /></Panel>)}</div>}
      {tab === 'habits' && (
        <Panel title="Daily habits · this week" demo><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th className="th">Habit</th>{days.map((d) => <th key={d} className="th text-center">{d}</th>)}<th className="th text-right">Streak</th></tr></thead>
          <tbody>{s.habits.map((h) => <tr key={h.id}><td className="td">{h.name}</td>{h.week.map((v, i) => <td key={i} className="td text-center"><button aria-label={`${h.name} ${days[i]}`} aria-pressed={!!v} onClick={() => set('habits', (l) => l.map((x) => (x.id === h.id ? { ...x, week: x.week.map((w, j) => (j === i ? (w ? 0 : 1) : w)) } : x)))} className={cn('w-6 h-6 rounded border', v ? 'bg-success/80 border-success' : 'border-line hover:border-mute')} /></td>)}<td className="td text-right num">{h.week.reduce((a, b) => a + b, 0)}/7</td></tr>)}</tbody></table></div></Panel>
      )}
      {tab === 'review' && <div className="grid md:grid-cols-3 gap-3">{([['Wins', WEEK_REVIEW.wins, 'success'], ['Misses', WEEK_REVIEW.misses, 'warning'], ['Next week focus', WEEK_REVIEW.focus, 'accent']] as const).map(([t, l, tone]) => <Panel key={t} title={t} demo><ul className="space-y-1.5 text-sm">{l.map((x) => <li key={x} className="flex gap-2"><Badge tone={tone} dot>{''}</Badge>{x}</li>)}</ul></Panel>)}</div>}
    </div>
  );
}
