'use client';
import { CalendarDays, ExternalLink, Inbox, LogIn, LogOut, Search } from 'lucide-react';
import { Badge, Btn, DataTable, Kpi, Panel, Skeleton } from '@/components/ui';
import { AreaC } from '@/components/charts';
import { loadEvents, loadGsc, loadInbox, signOut, useG, useGoogle, type GScope } from '@/lib/google';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const LABEL: Record<GScope, string> = { calendar: 'Calendar', gmail: 'Gmail', gsc: 'Search Console' };
const dayKey = (d: Date) => d.toDateString();
const dayName = (d: Date) => { const n = new Date(); return d.toDateString() === n.toDateString() ? 'Today' : d.toDateString() === new Date(n.getTime() + 864e5).toDateString() ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }); };
const hm = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export function ConnectPrompt({ what }: { what: string }) {
  const g = useGoogle();
  return <div className="text-sm text-dim flex items-center gap-3 flex-wrap">Connect Google to see {what}.<Btn size="sm" variant="primary" onClick={g.signIn}><LogIn size={12} />Connect Google</Btn>{g.err && <span className="text-warning text-xs">{g.err}</span>}</div>;
}
function Status({ r, off }: { r: { status: string; error?: string; retry: () => void }; off: string }) {
  const g = useGoogle();
  if (r.status === 'off') return <ConnectPrompt what={off} />;
  if (r.status === 'loading') return <Skeleton className="h-20" />;
  if (r.status === 'error') return <div className="text-sm text-warning flex items-center gap-2 flex-wrap">Could not load ({r.error}).<Btn size="sm" variant="outline" onClick={r.retry}>Retry</Btn>{!g.signedIn && <Btn size="sm" variant="primary" onClick={g.signIn}>Reconnect</Btn>}</div>;
  return null;
}

export function CalendarPanel({ days = 14 }: { days?: number }) {
  const r = useG('calendar', `cal${days}`, () => loadEvents(days));
  const groups = new Map<string, typeof r.data>();
  (r.data ?? []).forEach((e) => { const k = dayKey(e.start); groups.set(k, [...(groups.get(k) ?? []), e]); });
  return (
    <Panel title="Google Calendar" sub={`Next ${days} days`} actions={r.status === 'live' ? <Badge tone="success" dot>LIVE · Google</Badge> : undefined}>
      <Status r={r} off="your calendar events" />
      {r.status === 'live' && (groups.size === 0 ? <p className="text-sm text-dim">No events in the next {days} days.</p> : (
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {Array.from(groups.entries()).map(([k, es]) => (
            <div key={k}><div className="label mb-1">{dayName(es![0].start)}</div>
              <ul className="space-y-1">{es!.map((e) => (
                <li key={e.id}><a href={e.url || undefined} target="_blank" rel="noreferrer noopener" className="flex items-start gap-2.5 py-1 hover:bg-elevated/50 rounded px-1 -mx-1">
                  <span className="w-1 self-stretch rounded-full shrink-0" style={{ background: e.color }} />
                  <span className="w-[84px] text-xs text-dim num pt-0.5 shrink-0">{e.allDay ? 'All day' : `${hm(e.start)}–${hm(e.end)}`}</span>
                  <span className="min-w-0"><span className="block text-sm truncate">{e.title}</span><span className="block text-2xs text-dim truncate">{e.cal}{e.place ? ` · ${e.place}` : ''}</span></span>
                </a></li>))}</ul></div>
          ))}
        </div>))}
    </Panel>
  );
}

export function InboxPanel() {
  const r = useG('gmail', 'inbox', loadInbox, 2 * 60e3);
  return (
    <Panel title="Inbox" sub={r.status === 'live' ? `${r.data!.unread} unread in inbox` : 'Unread, primary'} actions={r.status === 'live' ? <Badge tone="success" dot>LIVE · Gmail</Badge> : undefined}>
      <Status r={r} off="unread mail" />
      {r.status === 'live' && (r.data!.items.length === 0 ? <p className="text-sm text-success">Inbox zero in Primary. 🎉</p> : (
        <ul className="divide-y divide-line/70">{r.data!.items.map((m) => (
          <li key={m.id}><a href={m.url} target="_blank" rel="noreferrer noopener" className="block py-2 hover:bg-elevated/40 -mx-1 px-1 rounded">
            <div className="flex justify-between gap-2"><span className="text-sm font-medium truncate">{m.from}</span><span className="text-2xs text-dim num shrink-0">{m.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} {hm(m.date)}</span></div>
            <div className="text-xs text-mute truncate">{m.subject}</div>
          </a></li>))}</ul>))}
    </Panel>
  );
}

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const d = (a: number, b: number) => (b ? ((a - b) / b) * 100 : undefined);
export function useGsc() { const { s } = useStore(); const days = s.range === '7d' ? 7 : s.range === '90d' ? 90 : 30; return { days, ...useG('gsc', `gsc${days}`, () => loadGsc(days), 15 * 60e3) }; }

export function GscPanel() {
  const r = useGsc();
  return (
    <Panel title="Search Console · meteorec.si" sub={r.status === 'live' ? `${r.data!.site} · until ${r.data!.endDate} (Google data lags ~3 days)` : `Last ${r.days} days`} actions={r.status === 'live' ? <Badge tone="success" dot>LIVE · Google</Badge> : undefined}>
      <Status r={r} off="real search performance" />
      {r.status === 'live' && (() => { const g = r.data!; return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <Kpi label="Clicks" value={g.totals.clicks.toLocaleString('en-GB')} delta={d(g.totals.clicks, g.prev.clicks)} sub="vs previous period" />
            <Kpi label="Impressions" value={g.totals.impr.toLocaleString('en-GB')} delta={d(g.totals.impr, g.prev.impr)} sub="vs previous period" />
            <Kpi label="CTR" value={pct(g.totals.ctr)} delta={d(g.totals.ctr, g.prev.ctr)} sub="vs previous period" />
            <Kpi label="Avg position" value={g.totals.pos.toFixed(1)} delta={d(g.totals.pos, g.prev.pos)} invert sub="lower is better" />
          </div>
          <AreaC data={g.days.map((x) => ({ d: x.d.slice(5), clicks: x.clicks }))} x="d" series={[{ key: 'clicks', name: 'Clicks', color: '#35A7E8' }]} height={160} xInterval={Math.max(1, Math.floor(g.days.length / 6))} />
          <div className="grid lg:grid-cols-2 gap-3">
            <DataTable rows={g.queries.map((q) => ({ ...q, id: q.key }))} pageSize={10} cols={[{ key: 'key', label: 'Top queries' }, { key: 'clicks', label: 'Clicks', align: 'right' }, { key: 'impr', label: 'Impr.', align: 'right' }, { key: 'pos', label: 'Pos.', align: 'right', render: (q) => q.pos.toFixed(1) }]} />
            <DataTable rows={g.pages.map((q) => ({ ...q, id: q.key }))} pageSize={8} cols={[{ key: 'key', label: 'Top pages', render: (q) => <span className="block max-w-[260px] truncate">{q.key.replace(/^https?:\/\/[^/]+/, '') || '/'}</span> }, { key: 'clicks', label: 'Clicks', align: 'right' }, { key: 'ctr', label: 'CTR', align: 'right', render: (q) => pct(q.ctr) }]} />
          </div>
        </div>); })()}
    </Panel>
  );
}

export function GoogleForm() {
  const g = useGoogle();
  return (
    <div className="space-y-3">
      <p className="text-sm text-mute">Sign-in runs in your browser through Google. Personal OS asks for <b>read-only</b> access: Calendar events, Search Console, and Gmail <b>headers only</b> (sender, subject, date; never message bodies or attachments). Nothing is written or sent, and nothing is stored on a server. The 1-hour access token lives only in this tab&apos;s session storage and disappears when you close it.</p>
      <div className="panel p-3 space-y-1.5">
        {(Object.keys(LABEL) as GScope[]).map((k) => <div key={k} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2">{k === 'calendar' ? <CalendarDays size={14} /> : k === 'gmail' ? <Inbox size={14} /> : <Search size={14} />}{LABEL[k]}</span><Badge tone={g.scopes.includes(k) ? 'success' : 'neutral'} dot>{g.scopes.includes(k) ? 'Allowed' : g.signedIn ? 'Not granted' : 'Not connected'}</Badge></div>)}
      </div>
      {g.signedIn && <p className="text-xs text-dim">Session valid until {new Date(g.expiresAt).toLocaleTimeString('en-GB')}. After that, press Connect again (one click, no new consent).</p>}
      <div className="flex gap-2 flex-wrap">
        <Btn variant="primary" onClick={g.signIn}><LogIn size={13} />{g.signedIn ? 'Reconnect / grant more' : 'Connect Google'}</Btn>
        {g.signedIn && <Btn variant="danger" onClick={signOut}><LogOut size={13} />Disconnect &amp; revoke</Btn>}
      </div>
      {g.err && <p className={cn('text-xs text-warning')}>{g.err}</p>}
      <a className="text-xs text-accent inline-flex items-center gap-1" href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer noopener"><ExternalLink size={11} />Review permissions in your Google account</a>
    </div>
  );
}
