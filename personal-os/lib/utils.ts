import clsx, { type ClassValue } from 'clsx';

export const cn = (...a: ClassValue[]) => clsx(a);

/** Deterministični generator – isti seed vedno da isto serijo (brez hydration napak). */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Simulirana časovna serija. */
export function series(seed: number, n: number, base: number, vol: number, trend = 0, min = -Infinity): number[] {
  const r = rng(seed);
  let v = base;
  return Array.from({ length: n }, (_, i) => {
    v = base + trend * i + (r() - 0.5) * 2 * vol + (v - base) * 0.35;
    return Math.max(min, +v.toFixed(2));
  });
}

export const hashStr = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export const fmtNum = (n: number, d = 0) =>
  new Intl.NumberFormat('en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
export const fmtCompact = (n: number) =>
  new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
export const fmtEur = (n: number, d = 0) =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
export const fmtPct = (n: number, d = 1) => `${n >= 0 ? '' : ''}${n.toFixed(d)}%`;
export const delta = (cur: number, prev: number) => (prev === 0 ? 0 : ((cur - prev) / prev) * 100);
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const avg = (a: number[]) => (a.length ? sum(a) / a.length : 0);

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const dayLabels = (n: number, anchor: Date) =>
  Array.from({ length: n }, (_, i) => shortDate(addDays(anchor, i - n + 1)));
export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}`;
export const rangeDays = (r: '7d' | '30d' | '90d' | '12m') => ({ '7d': 7, '30d': 30, '90d': 90, '12m': 365 })[r];
