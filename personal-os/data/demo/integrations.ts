export type IntStatus = 'Not connected' | 'Demo' | 'Connected';
export interface Integration { id: string; name: string; desc: string; status: IntStatus; lastSync: string; categories: string[]; }
export const INTEGRATIONS: Integration[] = [
  { id: 'weather', name: 'Weather APIs', desc: 'Open-Meteo models, station IREICA1, ARSO warnings, radar and nowcast (via api.meteorec.si).', status: 'Demo', lastSync: 'Simulated – 2 min ago', categories: ['Forecast', 'Observations', 'Warnings'] },
  { id: 'meta', name: 'Meta Ads', desc: 'Campaigns, ad sets, creatives and spend.', status: 'Not connected', lastSync: 'Never', categories: ['Campaigns', 'Creatives', 'Spend'] },
  { id: 'gads', name: 'Google Ads', desc: 'Search, PMax, assets and conversions.', status: 'Not connected', lastSync: 'Never', categories: ['Campaigns', 'Search terms', 'Conversions'] },
  { id: 'ga', name: 'Google Analytics', desc: 'Traffic, engagement and e-commerce events.', status: 'Not connected', lastSync: 'Never', categories: ['Traffic', 'Events', 'E-commerce'] },
  { id: 'gsc', name: 'Google Search Console', desc: 'Real clicks, impressions, CTR, position, top queries and pages for meteorec.si (read-only).', status: 'Demo', lastSync: 'Simulated – 1 h ago', categories: ['Queries', 'Pages', 'Indexation'] },
  { id: 'supabase', name: 'Supabase', desc: 'Database, users and file storage (planned backend).', status: 'Not connected', lastSync: 'Never', categories: ['Database', 'Auth', 'Storage'] },
  { id: 'calendar', name: 'Calendar', desc: 'Google Calendar events for the next 14 days (read-only).', status: 'Demo', lastSync: 'Simulated – 10 min ago', categories: ['Events', 'Reminders'] },
  { id: 'email', name: 'Email', desc: 'Gmail unread count and latest primary headers: sender and subject only (read-only).', status: 'Not connected', lastSync: 'Never', categories: ['Threads', 'Labels'] },
  { id: 'tcg', name: 'TCG Market Data', desc: 'Cardmarket prices via pokemontcg.io and YGOPRODeck; refresh in Hobbies → TCG.', status: 'Demo', lastSync: 'Simulated – 6 h ago', categories: ['Prices', 'Sales'] },
  { id: 'files', name: 'File Storage', desc: 'Photos, documents and backups.', status: 'Not connected', lastSync: 'Never', categories: ['Photos', 'Documents', 'Backups'] },
];
