'use client';
/** Iskanje kart in cen: Pokémon TCG API (cardmarket trend, EUR) in YGOPRODeck (cardmarket, EUR). Brez ključev, CORS odprt. */
export interface CardHit { id: string; game: 'Pokémon' | 'Yu-Gi-Oh!'; name: string; set: string; rarity: string; price: number | null; image?: string }

const num = (x: unknown) => { const n = typeof x === 'number' ? x : parseFloat(String(x)); return Number.isFinite(n) && n > 0 ? n : null; };
/** pokemontcg.io občasno vrne 500/502, zato do 3 poskusi (404 = ni zadetkov, brez ponovitve). */
async function j(url: string, signal?: AbortSignal) {
  let last = 'error';
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { signal }); if (r.ok) return r.json(); last = `HTTP ${r.status}`; if (r.status < 500) break; } catch (e) { if (signal?.aborted) throw e; last = String((e as Error).message ?? e); }
    await new Promise((res) => setTimeout(res, 600 * (i + 1)));
  }
  throw new Error(last);
}

export async function searchPokemon(name: string, signal?: AbortSignal): Promise<CardHit[]> {
  const q = encodeURIComponent(`name:"${name.replace(/"/g, '')}"`);
  const d = await j(`https://api.pokemontcg.io/v2/cards?q=${q}&pageSize=12&orderBy=-set.releaseDate&select=id,name,rarity,set,images,cardmarket`, signal);
  return (d.data ?? []).map((c: any): CardHit => ({ id: c.id, game: 'Pokémon', name: c.name, set: c.set?.name ?? '—', rarity: c.rarity ?? '—', price: num(c.cardmarket?.prices?.trendPrice) ?? num(c.cardmarket?.prices?.averageSellPrice), image: c.images?.small }));
}
export async function searchYgo(name: string, signal?: AbortSignal): Promise<CardHit[]> {
  const d = await j(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(name)}&num=12&offset=0`, signal);
  return (d.data ?? []).map((c: any): CardHit => ({ id: String(c.id), game: 'Yu-Gi-Oh!', name: c.name, set: c.card_sets?.[0]?.set_name ?? '—', rarity: c.card_sets?.[0]?.set_rarity ?? '—', price: num(c.card_prices?.[0]?.cardmarket_price), image: c.card_images?.[0]?.image_url_small }));
}
export const searchCards = (game: CardHit['game'], name: string, signal?: AbortSignal) => (game === 'Pokémon' ? searchPokemon(name, signal) : searchYgo(name, signal));

/** Osveži ceno: najde karto z istim imenom in setom; če seta ne najde, preskoči (ne ugiba). */
export async function priceFor(c: { game: CardHit['game']; name: string; set: string }): Promise<number | null> {
  const hits = await searchCards(c.game, c.name);
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const m = hits.find((h) => norm(h.name) === norm(c.name) && norm(h.set) === norm(c.set) && h.price !== null);
  return m?.price ?? null;
}
