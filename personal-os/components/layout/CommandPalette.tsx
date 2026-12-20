'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CornerDownLeft, FileText, ListChecks, Lock, Plus, RefreshCw, Search, Sparkles, Zap } from 'lucide-react';
import { useLock } from '@/components/layout/Gate';
import { NAV } from '@/lib/nav';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { keywords } from '@/data/demo/meteorec';

interface Item { id: string; label: string; group: string; hint?: string; icon: typeof Search; run: () => void }

export function CommandPalette() {
  const { palette, setPalette, s, set, resetDemo, toast } = useStore(); const lock = useLock();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { if (palette) { setQ(''); setI(0); setTimeout(() => inp.current?.focus(), 10); } }, [palette]);
  const go = (href: string) => { setPalette(false); router.push(href); };

  const items = useMemo<Item[]>(() => [
    ...NAV.map((n) => ({ id: n.id, label: n.label, group: 'Go to', hint: n.blurb, icon: ArrowRight, run: () => go(n.href) })),
    { id: 'a-ai', label: 'Toggle AI Assistant', group: 'Actions', icon: Sparkles, hint: 'Ctrl + .', run: () => { setPalette(false); set('aiOpen', !s.aiOpen); } },
    { id: 'a-task', label: 'Add task…', group: 'Actions', icon: Plus, run: () => go('/projects/?new=task') },
    { id: 'a-proj', label: 'New project…', group: 'Actions', icon: Plus, run: () => go('/projects/?new=project') },
    { id: 'a-idea', label: 'Capture idea', group: 'Actions', icon: Plus, run: () => go('/projects/?tab=ideas') },
    { id: 'a-approve', label: 'Review pending approvals', group: 'Actions', icon: Zap, run: () => go('/ai-intelligence/?tab=approvals') },
    { id: 'a-lock', label: 'Lock Personal OS', group: 'Actions', icon: Lock, run: () => { setPalette(false); lock(); } },
    { id: 'a-reset', label: 'Reset demo data', group: 'Actions', icon: RefreshCw, run: () => { setPalette(false); resetDemo(); } },
    { id: 'a-demo', label: 'About this prototype', group: 'Actions', icon: FileText, run: () => { setPalette(false); toast('All data is simulated. No APIs, accounts or AI actions are connected.', 'warn'); } },
    ...s.tasks.map((t) => ({ id: t.id, label: t.title, group: 'Tasks', hint: t.status, icon: ListChecks, run: () => go('/projects/?tab=table') })),
    ...s.projects.map((p) => ({ id: p.id, label: p.name, group: 'Projects', hint: p.status, icon: FileText, run: () => go('/projects/?tab=projects') })),
    ...s.automations.map((a) => ({ id: a.id, label: a.name, group: 'Automations', hint: a.status, icon: Zap, run: () => go('/ai-intelligence/?tab=automations') })),
    ...keywords.slice(0, 6).map((k) => ({ id: `k-${k.kw}`, label: k.kw, group: 'Keywords', hint: `pos ${k.pos}`, icon: Search, run: () => go('/meteorec/?tab=keywords') })),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [s.tasks, s.projects, s.automations, s.aiOpen]);

  const res = useMemo(() => {
    const l = q.trim().toLowerCase();
    const f = l ? items.filter((x) => (x.label + ' ' + x.group + ' ' + (x.hint ?? '')).toLowerCase().includes(l)) : items.filter((x) => x.group === 'Go to' || x.group === 'Actions');
    return f.slice(0, 40);
  }, [q, items]);

  if (!palette) return null;
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(res.length - 1, x + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
    if (e.key === 'Enter') res[i]?.run();
    if (e.key === 'Escape') setPalette(false);
  };
  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center pt-[12vh] px-3" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="absolute inset-0 bg-black/65 animate-fade" onClick={() => setPalette(false)} />
      <div className="relative w-full max-w-xl panel shadow-2xl animate-slideup overflow-hidden" onKeyDown={onKey}>
        <div className="flex items-center gap-2 px-3 h-11 border-b border-line"><Search size={15} className="text-dim" />
          <input ref={inp} value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder="Search sections, tasks, projects, automations, keywords…" className="flex-1 bg-transparent outline-none text-sm placeholder:text-dim" aria-label="Search" />
          <kbd className="text-2xs border border-line rounded px-1 text-dim">Esc</kbd></div>
        <div className="max-h-[50vh] overflow-y-auto py-1">
          {res.length === 0 && <div className="py-8 text-center text-sm text-dim">No results for “{q}”</div>}
          {res.map((r, idx) => {
            const head = r.group !== lastGroup; lastGroup = r.group;
            return (
              <div key={r.group + r.id}>
                {head && <div className="px-3 pt-2 pb-1 label">{r.group}</div>}
                <button onMouseEnter={() => setI(idx)} onClick={r.run} className={cn('w-full flex items-center gap-2.5 px-3 h-9 text-sm text-left', idx === i ? 'bg-accent/12' : '')}>
                  <r.icon size={14} className="text-dim shrink-0" /><span className="truncate">{r.label}</span>{r.hint && <span className="ml-auto text-xs text-dim truncate max-w-[45%]">{r.hint}</span>}{idx === i && <CornerDownLeft size={12} className="text-dim shrink-0" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
