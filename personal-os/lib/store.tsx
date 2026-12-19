'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Agent, Approval, Automation, ContentIdea, CalendarItem, Idea, NotificationItem, Project, RangeKey, Task, TcgCard } from '@/types';
import { PROJECTS, TASKS, IDEAS } from '@/data/demo/projects';
import { AGENTS, AUTOMATIONS, APPROVALS } from '@/data/demo/ai';
import { NOTIFICATIONS } from '@/data/demo/notifications';
import { CONTENT_IDEAS, CAL_ITEMS } from '@/data/demo/meteorec';
import { TCG0 } from '@/data/demo/hobbies';
import { SHOPPING0, HABITS0, TODAY_ITEMS } from '@/data/demo/personal';
import { INTEGRATIONS, type IntStatus } from '@/data/demo/integrations';
import { addDays } from '@/lib/utils';

export const WIDGETS = ['briefing', 'weather', 'business', 'meteorec', 'projects', 'tasks', 'activity', 'quick'] as const;
export type WidgetId = (typeof WIDGETS)[number];

interface State {
  collapsed: boolean; aiOpen: boolean; range: RangeKey; seed: number;
  widgets: { id: WidgetId; visible: boolean }[];
  tasks: Task[]; projects: Project[]; ideas: Idea[];
  automations: Automation[]; agents: Agent[]; approvals: Approval[];
  notifications: NotificationItem[];
  contentIdeas: ContentIdea[]; calItems: CalendarItem[];
  tcg: TcgCard[]; shopping: { id: string; text: string; done: boolean }[];
  habits: { id: string; name: string; week: number[] }[]; today: { id: string; time: string; title: string; kind: string; done: boolean }[];
  integrations: Record<string, IntStatus>;
}
const initial = (): State => ({
  collapsed: false, aiOpen: false, range: '30d', seed: 1,
  widgets: WIDGETS.map((id) => ({ id, visible: true })),
  tasks: TASKS, projects: PROJECTS, ideas: IDEAS, automations: AUTOMATIONS, agents: AGENTS, approvals: APPROVALS,
  notifications: NOTIFICATIONS, contentIdeas: CONTENT_IDEAS, calItems: CAL_ITEMS, tcg: TCG0, shopping: SHOPPING0, habits: HABITS0, today: TODAY_ITEMS,
  integrations: Object.fromEntries(INTEGRATIONS.map((i) => [i.id, i.status])),
});

interface Ctx {
  s: State; ready: boolean; today: Date;
  set: <K extends keyof State>(k: K, v: State[K] | ((p: State[K]) => State[K])) => void;
  toast: (msg: string, tone?: 'ok' | 'warn') => void;
  resetDemo: () => void;
  palette: boolean; setPalette: (b: boolean) => void;
  notifOpen: boolean; setNotifOpen: (b: boolean) => void;
}
const C = createContext<Ctx | null>(null);
const KEY = 'personal-os:v1';
const FIXED_TODAY = new Date('2026-12-19T09:00:00');

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState<Date>(FIXED_TODAY);
  const [palette, setPalette] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; msg: string; tone: 'ok' | 'warn' }[]>([]);
  const tid = useRef(0);

  useEffect(() => {
    setToday(new Date());
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS((p) => ({ ...p, ...JSON.parse(raw), aiOpen: false }));
    } catch { /* ignore corrupt prototype settings */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota */ } }, [s, ready]);

  const set = useCallback<Ctx['set']>((k, v) => setS((p) => ({ ...p, [k]: typeof v === 'function' ? (v as unknown as (x: unknown) => unknown)(p[k]) : v })), []);
  const toast = useCallback((msg: string, tone: 'ok' | 'warn' = 'ok') => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  const resetDemo = useCallback(() => { localStorage.removeItem(KEY); setS(initial()); toast('Demo data reset to defaults'); }, [toast]);

  const value = useMemo(() => ({ s, ready, today, set, toast, resetDemo, palette, setPalette, notifOpen, setNotifOpen }), [s, ready, today, set, toast, resetDemo, palette, notifOpen]);
  return (
    <C.Provider value={value}>
      {children}
      <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-[80] flex flex-col gap-2 items-center pointer-events-none" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`animate-slideup pointer-events-auto px-3 py-2 rounded-md border text-sm bg-elevated shadow-lg ${t.tone === 'ok' ? 'border-success/50' : 'border-warning/50'}`}>
            <span className={t.tone === 'ok' ? 'text-success' : 'text-warning'}>●</span> {t.msg}
          </div>
        ))}
      </div>
    </C.Provider>
  );
}
export const useStore = () => { const c = useContext(C); if (!c) throw new Error('StoreProvider missing'); return c; };
export const useDays = () => { const { s } = useStore(); return { '7d': 7, '30d': 30, '90d': 90 }[s.range]; };
export const useDate = (offset: number) => { const { today } = useStore(); return addDays(today, offset); };
