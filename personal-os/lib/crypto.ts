'use client';
import { useEffect, useState } from 'react';
export interface Coin { sym: string; name: string; price: number; chg24: number; chg7: number; hist: number[] }
const IDS: Record<string, string> = { bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', cardano: 'ADA' };
let cache: { at: number; data: Coin[] } | null = null;
export async function fetchCoins(): Promise<Coin[]> {
  if (cache && Date.now() - cache.at < 5 * 60e3) return cache.data;
  const r = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=eur&ids=${Object.keys(IDS).join(',')}&sparkline=true&price_change_percentage=24h,7d`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const d = (await r.json()) as any[];
  const data = d.map((c): Coin => { const sp: number[] = c.sparkline_in_7d?.price ?? []; const step = Math.max(1, Math.floor(sp.length / 20)); return { sym: IDS[c.id] ?? String(c.symbol).toUpperCase(), name: c.name, price: c.current_price, chg24: +(c.price_change_percentage_24h_in_currency ?? 0).toFixed(1), chg7: +(c.price_change_percentage_7d_in_currency ?? 0).toFixed(1), hist: sp.filter((_, i) => i % step === 0).slice(-20) }; });
  if (!data.length) throw new Error('empty');
  cache = { at: Date.now(), data }; return data;
}
export function useCoins() {
  const [st, setSt] = useState<{ status: 'loading' | 'live' | 'error'; data?: Coin[]; error?: string }>({ status: 'loading' }); const [k, setK] = useState(0);
  useEffect(() => { let on = true; setSt({ status: 'loading' }); fetchCoins().then((data) => on && setSt({ status: 'live', data })).catch((e) => { cache = null; on && setSt({ status: 'error', error: String(e?.message ?? e) }); }); return () => { on = false; }; }, [k]);
  return { ...st, retry: () => setK((x) => x + 1) };
}
