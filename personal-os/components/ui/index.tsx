'use client';
import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes, type ThHTMLAttributes } from 'react';
import { X, ArrowUp, ArrowDown, ChevronsUpDown, Search, TrendingUp, TrendingDown, Minus, AlertTriangle, Inbox, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tone } from '@/types';

export const toneText: Record<Tone, string> = { success: 'text-success', warning: 'text-warning', critical: 'text-critical', accent: 'text-accent', neutral: 'text-mute' };
const toneBg: Record<Tone, string> = { success: 'bg-success/12 text-success border-success/30', warning: 'bg-warning/12 text-warning border-warning/30', critical: 'bg-critical/12 text-critical border-critical/30', accent: 'bg-accent/12 text-accent border-accent/30', neutral: 'bg-elevated text-mute border-line' };

export function Badge({ tone = 'neutral', children, dot, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1 h-5 px-1.5 rounded border text-2xs font-medium whitespace-nowrap', toneBg[tone], className)}>{dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}{children}</span>;
}
export const statusTone = (s: string): Tone => {
  const k = s.toLowerCase();
  if (/(active|success|connected|published|winner|best|good|done|ok|working|green|scaling|indexed)/.test(k) && !/not connected/.test(k)) return 'success';
  if (/(approval|waiting|warning|learning|testing|yellow|review|draft|planning|low)/.test(k)) return 'warning';
  if (/(critical|losing|paused|disabled|red|error|hold|not connected)/.test(k)) return 'critical';
  if (/(demo|scheduled|idea|doing|todo|idle)/.test(k)) return 'accent';
  return 'neutral';
};
export const StatusBadge = ({ s }: { s: string }) => <Badge tone={statusTone(s)} dot>{s}</Badge>;
export const DemoBadge = ({ label = 'DEMO DATA', className }: { label?: string; className?: string }) => (
  <span className={cn('inline-flex items-center h-[18px] px-1.5 rounded-full border border-warning/30 bg-warning/[.08] text-warning/90 text-[9px] font-semibold tracking-[.1em]', className)} title="All values on this screen are simulated">{label}</span>
);

export function Btn({ variant = 'ghost', size = 'md', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline' | 'danger'; size?: 'sm' | 'md' | 'icon' }) {
  const v = { primary: 'bg-gradient-to-b from-[#4BB5F0] to-[#2E98D8] text-[#06222F] hover:brightness-110 font-semibold shadow-[0_1px_0_rgba(255,255,255,.25)_inset,0_4px_14px_-4px_rgba(53,167,232,.6)]', ghost: 'text-mute hover:text-fg hover:bg-elevated', outline: 'border border-line text-fg hover:bg-elevated', danger: 'text-critical hover:bg-critical/10 border border-critical/30' }[variant];
  const z = { sm: 'h-7 px-2 text-xs', md: 'h-8 px-3 text-sm', icon: 'h-8 w-8 justify-center' }[size];
  return <button {...p} className={cn('inline-flex items-center gap-1.5 rounded-md transition-colors disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap', v, z, className)} />;
}

export function Panel({ title, sub, actions, children, className, bodyClass, demo, onExpand }: { title?: ReactNode; sub?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; bodyClass?: string; demo?: boolean; onExpand?: () => void }) {
  return (
    <section className={cn('panel flex flex-col min-w-0', className)}>
      {(title || actions) && (
        <header className="panel-h">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-fg truncate flex items-center gap-2">{title}{demo && <DemoBadge label="SIMULATED" />}</h3>
            {sub && <p className="text-xs text-dim truncate">{sub}</p>}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">{actions}{onExpand && <Btn size="sm" variant="ghost" onClick={onExpand} aria-label="Open details">Details</Btn>}</div>
        </header>
      )}
      <div className={cn('p-3.5 flex-1 min-h-0', bodyClass)}>{children}</div>
    </section>
  );
}

export function Kpi({ label, value, delta, sub, tone, spark, invert, onClick }: { label: string; value: ReactNode; delta?: number; sub?: string; tone?: Tone; spark?: ReactNode; invert?: boolean; onClick?: () => void }) {
  const good = delta === undefined ? undefined : invert ? delta <= 0 : delta >= 0;
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} style={{ ['--k' as string]: tone === 'critical' ? '#E05252' : tone === 'warning' ? '#E5A33B' : tone === 'success' ? '#28B985' : delta !== undefined ? (good ? '#28B985' : '#E05252') : '#35A7E8' }} className={cn('panel kpi px-3.5 py-3 text-left min-w-0 flex flex-col gap-1', onClick && 'hover:border-accent/50 cursor-pointer')}>
      <span className="label truncate">{label}</span>
      <div className="flex items-end justify-between gap-2">
        <span className={cn('text-[24px] leading-8 font-semibold num tracking-tight', tone && toneText[tone])}>{value}</span>
        {spark && <div className="w-16 h-7 shrink-0">{spark}</div>}
      </div>
      <div className="flex items-center gap-1.5 text-xs">
        {delta !== undefined && (
          <span className={cn('inline-flex items-center gap-0.5 num', delta === 0 ? 'text-mute' : good ? 'text-success' : 'text-critical')}>
            {delta === 0 ? <Minus size={11} /> : delta > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}{Math.abs(delta).toFixed(1)}%
          </span>
        )}
        {sub && <span className="text-dim truncate">{sub}</span>}
      </div>
    </Tag>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (t: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('flex gap-0.5 overflow-x-auto border-b border-line -mx-1 px-1', className)}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cn('px-3 h-9 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors', value === t.id ? 'border-accent text-fg font-medium' : 'border-transparent text-mute hover:text-fg')}>
          {t.label}{t.count !== undefined && <span className="ml-1.5 text-2xs text-dim num">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
export function Segment<T extends string>({ options, value, onChange }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex p-0.5 rounded-md bg-bg border border-line" role="group">
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)} aria-pressed={value === o.id} className={cn('px-2.5 h-6 text-xs rounded transition-colors', value === o.id ? 'bg-elevated text-fg' : 'text-mute hover:text-fg')}>{o.label}</button>
      ))}
    </div>
  );
}
export function Select({ value, onChange, options, label, className }: { value: string; onChange: (v: string) => void; options: readonly string[]; label?: string; className?: string }) {
  return (
    <label className={cn('relative inline-flex items-center', className)}>
      {label && <span className="sr-only">{label}</span>}
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="appearance-none bg-bg border border-line rounded-md h-8 pl-2.5 pr-7 text-sm text-fg hover:border-mute/50 focus:border-accent outline-none cursor-pointer">
        {options.map((o) => <option key={o} value={o}>{label && o === 'All' ? `${label}: All` : o}</option>)}
      </select>
      <ChevronDown size={13} className="absolute right-2 text-dim pointer-events-none" />
    </label>
  );
}
export function SearchInput({ value, onChange, placeholder = 'Search…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-dim" />
      <input className="input pl-8" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  );
}

export function Progress({ value, tone = 'accent', color }: { value: number; tone?: Tone; color?: string }) {
  return <div className="h-1.5 rounded-full bg-elevated overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><div className={cn('h-full rounded-full', !color && { accent: 'bg-accent', success: 'bg-success', warning: 'bg-warning', critical: 'bg-critical', neutral: 'bg-mute' }[tone])} style={{ width: `${Math.min(100, value)}%`, background: color }} /></div>;
}
export const Toggle = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('w-8 h-[18px] rounded-full relative transition-colors shrink-0', on ? 'bg-accent' : 'bg-elevated border border-line')}>
    <span className={cn('absolute top-[2px] w-3.5 h-3.5 rounded-full bg-fg transition-all', on ? 'left-[15px]' : 'left-[2px] bg-mute')} />
  </button>
);
export const Check = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button role="checkbox" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors', on ? 'bg-success border-success text-bg' : 'border-mute/60 hover:border-fg')}>
    {on && <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5.2 4 7.5 8.5 2.5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </button>
);

/* ---------- Overlays ---------- */
function useEsc(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, close]);
}
export function Drawer({ open, onClose, title, sub, children, footer, width = 440 }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; width?: number }) {
  useEsc(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/55 animate-fade" onClick={onClose} />
      <aside className="absolute right-0 top-0 bottom-0 bg-surface border-l border-line flex flex-col animate-slidein w-full" style={{ maxWidth: width }}>
        <header className="flex items-start justify-between gap-3 px-4 py-3 border-b border-line">
          <div className="min-w-0"><h2 className="text-base font-semibold truncate">{title}</h2>{sub && <p className="text-xs text-dim mt-0.5">{sub}</p>}</div>
          <Btn size="icon" variant="ghost" onClick={onClose} aria-label="Close"><X size={16} /></Btn>
        </header>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">{children}</div>
        {footer && <footer className="px-4 py-3 border-t border-line flex gap-2 justify-end">{footer}</footer>}
      </aside>
    </div>
  );
}
export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  useEsc(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60 animate-fade" onClick={onClose} />
      <div className="relative bg-surface border border-line rounded-t-xl sm:rounded-xl w-full max-w-md animate-slideup shadow-2xl">
        <header className="flex items-center justify-between px-4 py-3 border-b border-line"><h2 className="font-semibold">{title}</h2><Btn size="icon" variant="ghost" onClick={onClose} aria-label="Close"><X size={16} /></Btn></header>
        <div className="p-4 space-y-3">{children}</div>
        {footer && <footer className="px-4 py-3 border-t border-line flex gap-2 justify-end">{footer}</footer>}
      </div>
    </div>
  );
}
export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block space-y-1"><span className="label">{label}</span>{children}</label>;

/* ---------- Table ---------- */
export interface Col<T> { key: string; label: string; render?: (r: T) => ReactNode; value?: (r: T) => string | number; align?: 'right'; className?: string }
export function DataTable<T extends { id?: string }>({ rows, cols, searchable = true, onRow, pageSize = 8, empty = 'No matching rows', initialSort, toolbar, searchKeys }: {
  rows: T[]; cols: Col<T>[]; searchable?: boolean; onRow?: (r: T) => void; pageSize?: number; empty?: string; initialSort?: { key: string; dir: 1 | -1 }; toolbar?: ReactNode; searchKeys?: (r: T) => string;
}) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(initialSort ?? null);
  const [page, setPage] = useState(0);
  const get = (c: Col<T>, r: T) => (c.value ? c.value(r) : ((r as Record<string, unknown>)[c.key] as string | number));
  const data = (() => {
    let d = rows;
    if (q) { const l = q.toLowerCase(); d = d.filter((r) => (searchKeys ? searchKeys(r) : cols.map((c) => String(get(c, r))).join(' ')).toLowerCase().includes(l)); }
    if (sort) { const c = cols.find((x) => x.key === sort.key); if (c) d = [...d].sort((a, b) => { const x = get(c, a), y = get(c, b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir; }); }
    return d;
  })();
  const pages = Math.max(1, Math.ceil(data.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const view = data.slice(cur * pageSize, cur * pageSize + pageSize);
  return (
    <div className="flex flex-col gap-2 min-w-0">
      {(searchable || toolbar) && <div className="flex gap-2 items-center flex-wrap">{searchable && <SearchInput className="w-52" value={q} onChange={(v) => { setQ(v); setPage(0); }} />}{toolbar}<span className="ml-auto text-xs text-dim num">{data.length} rows</span></div>}
      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full text-sm">
          <thead className="bg-bg/60"><tr>{cols.map((c) => <SortTh key={c.key} c={c} sort={sort} onSort={() => setSort((s) => (s?.key === c.key ? (s.dir === 1 ? { key: c.key, dir: -1 } : null) : { key: c.key, dir: 1 }))} />)}</tr></thead>
          <tbody>
            {view.map((r, i) => (
              <tr key={r.id ?? i} onClick={onRow ? () => onRow(r) : undefined} className={cn('hover:bg-elevated/50 transition-colors', onRow && 'cursor-pointer')}>
                {cols.map((c) => <td key={c.key} className={cn('td', c.align === 'right' && 'text-right num', c.className)}>{c.render ? c.render(r) : String(get(c, r))}</td>)}
              </tr>
            ))}
            {view.length === 0 && <tr><td className="td text-center text-dim py-6" colSpan={cols.length}>{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && <div className="flex items-center justify-end gap-2 text-xs text-mute"><Btn size="sm" variant="outline" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Prev</Btn><span className="num">{cur + 1} / {pages}</span><Btn size="sm" variant="outline" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</Btn></div>}
    </div>
  );
}
function SortTh<T>({ c, sort, onSort, ...p }: { c: Col<T>; sort: { key: string; dir: 1 | -1 } | null; onSort: () => void } & ThHTMLAttributes<HTMLTableCellElement>) {
  const on = sort?.key === c.key;
  return <th {...p} className={cn('th cursor-pointer hover:text-fg', c.align === 'right' && 'text-right')} onClick={onSort} aria-sort={on ? (sort!.dir === 1 ? 'ascending' : 'descending') : 'none'}><span className="inline-flex items-center gap-1">{c.label}{on ? (sort!.dir === 1 ? <ArrowUp size={11} /> : <ArrowDown size={11} />) : <ChevronsUpDown size={11} className="opacity-40" />}</span></th>;
}

/* ---------- States ---------- */
export const EmptyState = ({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center justify-center text-center py-8 gap-1.5"><Inbox size={22} className="text-dim" /><p className="text-sm font-medium">{title}</p>{hint && <p className="text-xs text-dim max-w-xs">{hint}</p>}{action && <div className="mt-2">{action}</div>}</div>
);
export const ErrorState = ({ title = 'Could not load', hint, onRetry }: { title?: string; hint?: string; onRetry?: () => void }) => (
  <div className="flex flex-col items-center text-center py-8 gap-1.5"><AlertTriangle size={22} className="text-critical" /><p className="text-sm font-medium">{title}</p>{hint && <p className="text-xs text-dim">{hint}</p>}{onRetry && <Btn variant="outline" size="sm" onClick={onRetry}>Retry</Btn>}</div>
);
export const Skeleton = ({ className }: { className?: string }) => <div className={cn('rounded bg-elevated animate-pulse2', className)} />;

/** Krajši loading state za grafe/KPI ob osvežitvi. */
export function useFakeLoad(dep: unknown, ms = 450) {
  const [l, setL] = useState(false);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } setL(true); const t = setTimeout(() => setL(false), ms); return () => clearTimeout(t); }, [dep, ms]);
  return l;
}
export const Tip = ({ text, children }: { text: string; children: ReactNode }) => (
  <span className="relative group inline-flex">{children}<span role="tooltip" className="pointer-events-none absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded bg-elevated border border-line text-xs text-fg whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">{text}</span></span>
);
export const KV = ({ k, v }: { k: string; v: ReactNode }) => <div className="flex justify-between gap-3 py-1.5 border-b border-line/60 last:border-0 text-sm"><span className="text-mute">{k}</span><span className="text-right num">{v}</span></div>;
export const PageHeader = ({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) => (
  <div className="flex items-start justify-between gap-3 flex-wrap mb-4"><div><h1 className="text-xl font-semibold tracking-tight">{title}</h1>{sub && <p className="text-sm text-mute mt-0.5 max-w-2xl">{sub}</p>}</div><div className="flex gap-2 items-center flex-wrap">{actions}</div></div>
);
