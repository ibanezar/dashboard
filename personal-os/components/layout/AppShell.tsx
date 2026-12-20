'use client';
import { Suspense, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, ChevronsLeft, ChevronsRight, Command, Lock, Menu, MoreHorizontal, Search, Sparkles, X } from 'lucide-react';
import { useLock } from '@/components/layout/Gate';
import { NAV, MOBILE_PRIMARY } from '@/lib/nav';
import { useStore } from '@/lib/store';
import { Btn, DemoBadge, Segment, Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';
import { AIPanel } from '@/components/ai/AIPanel';
import { useSync } from '@/hooks/useSync';
import { useWeatherSignals } from '@/hooks/useWeatherSignals';
import { CommandPalette } from './CommandPalette';
import { NotificationCenter } from './NotificationCenter';
import type { RangeKey } from '@/types';

const useActive = () => { const p = usePathname(); return NAV.find((n) => p.startsWith(n.href.replace(/\/$/, ''))) ?? NAV[0]; };

function Sidebar() {
  const { s, set } = useStore();
  const active = useActive();
  return (
    <aside className={cn('hidden lg:flex flex-col shrink-0 border-r border-line bg-surface/60 transition-[width] duration-200', s.collapsed ? 'w-[56px]' : 'w-[232px]')} aria-label="Main navigation">
      <div className="h-12 flex items-center gap-2 px-3 border-b border-line">
        <div className="w-7 h-7 rounded-lg logo-mark border border-accent/40 flex items-center justify-center text-accent text-xs font-bold shrink-0">OS</div>
        {!s.collapsed && <div className="leading-tight"><div className="text-sm font-semibold">Personal OS</div><div className="text-2xs text-dim">Command Center</div></div>}
      </div>
      <nav className="flex-1 overflow-y-auto py-2 px-1.5 space-y-0.5">
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} title={s.collapsed ? n.label : undefined} aria-current={active.id === n.id ? 'page' : undefined}
            className={cn('flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-sm transition-colors', active.id === n.id ? 'nav-active text-fg font-medium' : 'text-mute hover:text-fg hover:bg-elevated/70')}>
            <n.icon size={16} className={active.id === n.id ? 'text-accent' : ''} />{!s.collapsed && <span className="truncate">{n.label}</span>}
          </Link>
        ))}
      </nav>
      <div className="p-2 border-t border-line">
        <Btn variant="ghost" size="sm" className="w-full justify-center" onClick={() => set('collapsed', !s.collapsed)} aria-label="Toggle sidebar">{s.collapsed ? <ChevronsRight size={15} /> : <><ChevronsLeft size={15} /> Collapse</>}</Btn>
      </div>
    </aside>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { s, set, setPalette, setNotifOpen, notifOpen } = useStore();
  const active = useActive(); const lock = useLock();
  const unread = s.notifications.filter((n) => !n.read).length;
  return (
    <header className="h-12 shrink-0 border-b border-line flex items-center gap-2 px-3 sm:px-4 bg-bg/90 backdrop-blur sticky top-0 z-30">
      <Btn size="icon" variant="ghost" className="lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={17} /></Btn>
      <div className="min-w-0 mr-auto">
        <div className="hidden sm:block text-2xs text-dim leading-none mb-0.5">Personal OS / {active.label}</div>
        <div className="text-sm font-semibold truncate leading-tight">{active.label}</div>
      </div>
      <button onClick={() => setPalette(true)} className="hidden md:flex items-center gap-2 h-8 w-64 px-2.5 rounded-md border border-line bg-surface text-dim hover:border-mute/50 text-sm" aria-label="Open command palette">
        <Search size={14} /><span>Search or jump to…</span><kbd className="ml-auto text-2xs border border-line rounded px-1 py-px flex items-center gap-0.5"><Command size={9} />K</kbd>
      </button>
      <Btn size="icon" variant="ghost" className="md:hidden" onClick={() => setPalette(true)} aria-label="Search"><Search size={16} /></Btn>
      <div className="hidden sm:block"><Segment<RangeKey> value={s.range} onChange={(v) => set('range', v)} options={[{ id: '7d', label: '7d' }, { id: '30d', label: '30d' }, { id: '90d', label: '90d' }]} /></div>
      <DemoBadge label="DEMO MODE" className="hidden sm:inline-flex" />
      <div className="relative">
        <Btn size="icon" variant="ghost" onClick={() => setNotifOpen(!notifOpen)} aria-label={`Notifications (${unread} unread)`} aria-expanded={notifOpen}><Bell size={16} />{unread > 0 && <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-[3px] rounded-full bg-critical text-[9px] font-bold flex items-center justify-center text-white">{unread}</span>}</Btn>
        <NotificationCenter />
      </div>
      <Btn size="sm" variant={s.aiOpen ? 'primary' : 'outline'} onClick={() => set('aiOpen', !s.aiOpen)} aria-pressed={s.aiOpen}><Sparkles size={13} /><span className="hidden sm:inline">Assistant</span></Btn>
      <button onClick={lock} className="w-7 h-7 rounded-full bg-elevated border border-line flex items-center justify-center text-mute hover:text-fg hover:border-accent/50" title="Lock Personal OS" aria-label="Lock Personal OS"><Lock size={13} /></button>
    </header>
  );
}

function MobileNav({ drawer, close }: { drawer: boolean; close: () => void }) {
  const active = useActive();
  const { s, set } = useStore();
  const primary = NAV.filter((n) => MOBILE_PRIMARY.includes(n.id));
  return (
    <>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-surface/95 backdrop-blur border-t border-line flex" aria-label="Mobile navigation">
        {primary.map((n) => (
          <Link key={n.id} href={n.href} className={cn('flex-1 flex flex-col items-center justify-center gap-0.5 text-2xs', active.id === n.id ? 'text-accent' : 'text-mute')}><n.icon size={18} />{n.label.split(' ')[0]}</Link>
        ))}
        <button onClick={() => set('aiOpen', !s.aiOpen)} className={cn('flex-1 flex flex-col items-center justify-center gap-0.5 text-2xs', s.aiOpen ? 'text-accent' : 'text-mute')}><Sparkles size={18} />Assistant</button>
        <button onClick={close} className="flex-1 flex flex-col items-center justify-center gap-0.5 text-2xs text-mute" aria-label="More sections"><MoreHorizontal size={18} />More</button>
      </nav>
      {drawer && (
        <div className="lg:hidden fixed inset-0 z-[65]">
          <div className="absolute inset-0 bg-black/60 animate-fade" onClick={close} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-surface border-r border-line animate-slidein flex flex-col">
            <div className="h-12 flex items-center justify-between px-3 border-b border-line"><span className="font-semibold">Personal OS</span><Btn size="icon" variant="ghost" onClick={close} aria-label="Close menu"><X size={16} /></Btn></div>
            <nav className="p-2 space-y-0.5 overflow-y-auto">
              {NAV.map((n) => <Link key={n.id} href={n.href} onClick={close} className={cn('flex items-center gap-3 h-11 px-3 rounded-md', active.id === n.id ? 'bg-accent/12 text-fg' : 'text-mute')}><n.icon size={17} />{n.label}</Link>)}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { s, set, setPalette, ready } = useStore();
  const [menu, setMenu] = useState(false);
  useWeatherSignals();
  useSync();
  const path = usePathname();
  useEffect(() => { setMenu(false); }, [path]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
      if ((e.metaKey || e.ctrlKey) && e.key === '.') { e.preventDefault(); set('aiOpen', !s.aiOpen); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [setPalette, set, s.aiOpen]);
  return (
    <div className="h-dvh flex bg-bg text-fg overflow-hidden">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar onMenu={() => setMenu(true)} />
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-6">
          <div className="max-w-[1600px] mx-auto p-3 sm:p-4 lg:p-5">
            <Suspense fallback={<div className="space-y-3"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /></div>}>
              {ready ? children : <div className="space-y-3"><Skeleton className="h-8 w-48" /><div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /></div><Skeleton className="h-64" /></div>}
            </Suspense>
          </div>
        </main>
      </div>
      <AIPanel />
      <MobileNav drawer={menu} close={() => setMenu((m) => !m)} />
      <CommandPalette />
    </div>
  );
}
