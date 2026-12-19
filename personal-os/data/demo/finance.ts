import { series } from '@/lib/utils';

const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const cashflow = M.map((m, i) => ({ m, income: Math.round(series(81, 12, 3400, 380, 20)[i]), expenses: Math.round(series(82, 12, 2650, 330, 10)[i]) }));
export const categories = [
  { name: 'Housing', budget: 800, spent: 800 }, { name: 'Groceries', budget: 420, spent: 472 }, { name: 'Transport', budget: 180, spent: 141 },
  { name: 'Equipment & hobby', budget: 250, spent: 188 }, { name: 'Subscriptions & SaaS', budget: 140, spent: 128 }, { name: 'Dining', budget: 150, spent: 96 }, { name: 'Health', budget: 90, spent: 54 },
];
export const transactions = [
  { id: 'x1', date: '2026-12-18', desc: 'Supermarket', cat: 'Groceries', amount: -64.2 },
  { id: 'x2', date: '2026-12-17', desc: 'Server hosting', cat: 'Subscriptions & SaaS', amount: -22.0 },
  { id: 'x3', date: '2026-12-16', desc: 'Affiliate payout', cat: 'Income', amount: 412.0 },
  { id: 'x4', date: '2026-12-15', desc: 'Fuel', cat: 'Transport', amount: -58.4 },
  { id: 'x5', date: '2026-12-14', desc: 'Camera strap', cat: 'Equipment & hobby', amount: -29.9 },
  { id: 'x6', date: '2026-12-12', desc: 'Freelance invoice', cat: 'Income', amount: 1200.0 },
  { id: 'x7', date: '2026-12-10', desc: 'Restaurant', cat: 'Dining', amount: -41.5 },
  { id: 'x8', date: '2026-12-08', desc: 'Pharmacy', cat: 'Health', amount: -18.7 },
  { id: 'x9', date: '2026-12-05', desc: 'Rent', cat: 'Housing', amount: -800.0 },
  { id: 'x10', date: '2026-12-02', desc: 'Salary', cat: 'Income', amount: 2100.0 },
];
export const savingsGoals = [
  { id: 'sg1', name: 'Emergency fund (6 mo)', target: 16000, saved: 11200 }, { id: 'sg2', name: 'Camera lens', target: 1400, saved: 850 }, { id: 'sg3', name: 'Station upgrade', target: 900, saved: 300 },
];
export const holdings = [
  { id: 'h1', asset: 'Global equity ETF', type: 'ETF', qty: 82, price: 118.4, cost: 101.2, chg: 0.6 },
  { id: 'h2', asset: 'Europe small-cap ETF', type: 'ETF', qty: 40, price: 64.1, cost: 59.8, chg: -0.3 },
  { id: 'h3', asset: 'Gold ETC', type: 'ETC', qty: 14, price: 212.6, cost: 188.0, chg: 0.9 },
  { id: 'h4', asset: 'Bond ETF', type: 'ETF', qty: 55, price: 92.3, cost: 94.1, chg: 0.1 },
];
export const portfolio = series(83, 12, 14800, 380, 210, 10000).map((v, i) => ({ m: M[i], value: Math.round(v) }));
export const crypto = [
  { sym: 'BTC', name: 'Bitcoin', price: 94210, chg24: 1.8, chg7: -3.4, hist: series(1, 20, 94000, 2400, 20) },
  { sym: 'ETH', name: 'Ethereum', price: 3480, chg24: -0.7, chg7: 2.1, hist: series(2, 20, 3450, 120, 2) },
  { sym: 'SOL', name: 'Solana', price: 186.4, chg24: 3.2, chg7: 8.9, hist: series(3, 20, 180, 9, 0.4) },
  { sym: 'ADA', name: 'Cardano', price: 0.92, chg24: -1.9, chg7: -5.2, hist: series(4, 20, 0.93, 0.05, -0.002) },
];
