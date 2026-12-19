'use client';
import Link from 'next/link';
import { CheckCheck } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Badge, Btn, EmptyState } from '@/components/ui';
import { cn } from '@/lib/utils';

export function NotificationCenter() {
  const { s, set, notifOpen, setNotifOpen, addTask, toast } = useStore();
  if (!notifOpen) return null;
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
      <div className="absolute right-0 top-10 z-50 w-[340px] max-w-[calc(100vw-1.5rem)] panel shadow-2xl animate-slideup" role="dialog" aria-label="Notifications">
        <div className="panel-h"><span className="text-sm font-semibold">Notifications <Badge tone="warning">demo</Badge></span>
          <Btn size="sm" variant="ghost" onClick={() => set('notifications', (n) => n.map((x) => ({ ...x, read: true })))}><CheckCheck size={13} /> Mark all read</Btn></div>
        <div className="max-h-[420px] overflow-y-auto">
          {s.notifications.length === 0 && <EmptyState title="You're all caught up" hint="New alerts from agents and modules appear here." />}
          {s.notifications.map((n) => (
            <Link key={n.id} href={n.href} onClick={() => { set('notifications', (l) => l.map((x) => (x.id === n.id ? { ...x, read: true } : x))); setNotifOpen(false); }}
              className={cn('flex gap-2.5 px-3.5 py-2.5 border-b border-line/60 hover:bg-elevated/60', !n.read && 'bg-accent/5')}>
              <span className={cn('mt-1.5 w-1.5 h-1.5 rounded-full shrink-0', n.read ? 'bg-transparent' : { success: 'bg-success', warning: 'bg-warning', critical: 'bg-critical', accent: 'bg-accent', neutral: 'bg-mute' }[n.tone])} />
              <div className="min-w-0 flex-1"><div className="text-sm font-medium">{n.title}</div><p className="text-xs text-mute">{n.body}</p><div className="text-2xs text-dim mt-0.5 flex items-center gap-2">{n.module} · {n.when}{n.tone !== 'success' && !s.tasks.some((t) => t.title === `Follow up: ${n.title}`) && <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); addTask({ title: `Follow up: ${n.title}`, priority: n.tone === 'critical' ? 'P1' : 'P2', dueIn: 1, tags: ['from-alert'] }, { silent: true }); toast('Task created from notification'); }} className="ml-auto text-accent hover:underline">+ Task</button>}</div></div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
