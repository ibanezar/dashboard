import { series } from '@/lib/utils';
import type { TcgCard } from '@/types';

const h = (s: number, base: number) => series(s, 20, base, base * 0.06, base * 0.002, 1).map((v) => +v.toFixed(2));
export const TCG0: TcgCard[] = [
  { id: 'k1', game: 'Pokémon', name: 'Charizard ex SIR', set: 'Obsidian Flames', rarity: 'Special Illustration Rare', condition: 'NM', buy: 120, value: 168, watch: true, hist: h(1, 160) },
  { id: 'k2', game: 'Pokémon', name: 'Pikachu VMAX', set: 'Vivid Voltage', rarity: 'Secret Rare', condition: 'NM', buy: 55, value: 71, watch: false, hist: h(2, 70) },
  { id: 'k3', game: 'Pokémon', name: 'Umbreon V Alt Art', set: 'Evolving Skies', rarity: 'Alt Art', condition: 'LP', buy: 210, value: 285, watch: true, hist: h(3, 280) },
  { id: 'k4', game: 'Pokémon', name: 'Mew ex', set: 'Paldean Fates', rarity: 'Ultra Rare', condition: 'NM', buy: 9, value: 12, watch: false, hist: h(4, 12) },
  { id: 'k5', game: 'Yu-Gi-Oh!', name: 'Blue-Eyes White Dragon', set: 'LDK2', rarity: 'Ultra Rare', condition: 'NM', buy: 18, value: 26, watch: false, hist: h(5, 25) },
  { id: 'k6', game: 'Yu-Gi-Oh!', name: 'Dark Magician Girl', set: 'MVP1', rarity: 'Ultimate Rare', condition: 'LP', buy: 44, value: 52, watch: true, hist: h(6, 51) },
  { id: 'k7', game: 'Yu-Gi-Oh!', name: 'Ash Blossom', set: 'Maximum Gold', rarity: 'Gold Rare', condition: 'NM', buy: 6, value: 4, watch: false, hist: h(7, 4.5) },
  { id: 'k8', game: 'Pokémon', name: 'Gengar VMAX', set: 'Fusion Strike', rarity: 'Alt Art', condition: 'NM', buy: 95, value: 140, watch: false, sold: true, hist: h(8, 138) },
];
export const SPECIES = ['Capercaillie', 'Alpine chough', 'Chamois', 'Peregrine falcon', 'Red deer', 'Golden eagle', 'Ural owl', 'Alpine ibex'];
export const PHOTOS = [
  { id: 'ph1', title: 'Savinja at dawn', species: 'Landscape', place: 'Rečica ob Savinji', cam: 'Camera body A', lens: '24–70 mm f/2.8', iso: 100, ap: 'f/8', sh: '1/60', fl: '35 mm', hue: 200, idea: 'Winter series cover' },
  { id: 'ph2', title: 'Ridge in blue hour', species: 'Landscape', place: 'Golte', cam: 'Camera body A', lens: '16–35 mm f/4', iso: 200, ap: 'f/11', sh: '1/30', fl: '20 mm', hue: 225, idea: 'Print candidate' },
  { id: 'ph3', title: 'Chamois on scree', species: 'Chamois', place: 'Golte', cam: 'Camera body A', lens: '100–400 mm', iso: 800, ap: 'f/6.3', sh: '1/1000', fl: '400 mm', hue: 35, idea: 'Wildlife post' },
  { id: 'ph4', title: 'Supercell base', species: 'Storm', place: 'Mozirje', cam: 'Camera body B', lens: '24 mm f/1.8', iso: 400, ap: 'f/5.6', sh: '1/250', fl: '24 mm', hue: 270, idea: 'Meteorec feature' },
  { id: 'ph5', title: 'Hoarfrost detail', species: 'Macro', place: 'Ljubno', cam: 'Camera body B', lens: '90 mm macro', iso: 200, ap: 'f/8', sh: '1/125', fl: '90 mm', hue: 185, idea: 'Winter series' },
  { id: 'ph6', title: 'Peregrine on cliff', species: 'Peregrine falcon', place: 'Črnivec', cam: 'Camera body A', lens: '100–400 mm', iso: 640, ap: 'f/7.1', sh: '1/1250', fl: '400 mm', hue: 15, idea: 'Wildlife post' },
];
export const GEAR = [{ item: 'Camera body A', note: 'Main, 41k shutter count' }, { item: 'Camera body B', note: 'Backup / storm' }, { item: '100–400 mm', note: 'Wildlife' }, { item: 'Tripod (carbon)', note: 'Landscape' }];
export const ANIMALS = [
  { id: 'an1', name: 'Kira', species: 'Leopard gecko', born: '2022-04', feeding: 'Every 2 days', lastFed: '1 day ago', nextShed: 'in ~12 days', weight: '62 g', note: 'Good appetite' },
  { id: 'an2', name: 'Rex', species: 'Bearded dragon', born: '2021-09', feeding: 'Daily', lastFed: 'today', nextShed: 'in ~30 days', weight: '410 g', note: 'UVB tube due in 3 weeks' },
  { id: 'an3', name: 'Zoja', species: 'Corn snake', born: '2020-06', feeding: 'Every 10 days', lastFed: '8 days ago', nextShed: 'soon', weight: '690 g', note: 'Blue eyes – skip feeding' },
];
export const ANIMAL_LOG = [
  { id: 'l1', when: 'Today', text: 'Rex fed – crickets + greens' }, { id: 'l2', when: 'Yesterday', text: 'Kira fed – 6 mealworms' }, { id: 'l3', when: '3 days ago', text: 'Zoja shed complete (full piece)' },
];
