import type { Agent, Automation, Approval } from '@/types';

export const AGENTS: Agent[] = [
  { id: 'a-chief', name: 'Chief of Staff Agent', role: 'Coordination & daily priorities', status: 'Idle', responsibilities: ['Compile the daily briefing', 'Rank priorities across modules', 'Flag conflicts between deadlines'], lastRun: 'Today 06:30', lastResult: 'Briefing generated – 3 priorities, 2 alerts', tools: ['Calendar (demo)', 'Tasks', 'All module summaries'], runs7d: 7 },
  { id: 'a-weather', name: 'Weather Intelligence Agent', role: 'Weather data & model analysis', status: 'Working', responsibilities: ['Compare ECMWF / GFS / ICON / MTR', 'Detect high-impact changes', 'Draft forecast notes'], lastRun: 'Today 11:05', lastResult: 'Model disagreement flagged for Sunday precipitation', tools: ['Station IREICA1 (demo)', 'Model grids (demo)'], runs7d: 31 },
  { id: 'a-marketing', name: 'Marketing Agent', role: 'Meta Ads & Google Ads analysis', status: 'Waiting approval', responsibilities: ['Detect CPA / ROAS anomalies', 'Recommend budget shifts', 'Summarise creative performance'], lastRun: 'Today 08:10', lastResult: 'Proposed +15% budget on "Winter-Bundle DE" (needs approval)', tools: ['Meta Ads (demo)', 'Google Ads (demo)'], runs7d: 14 },
  { id: 'a-seo', name: 'SEO Agent', role: 'Search analysis & opportunities', status: 'Idle', responsibilities: ['Weekly keyword gap scan', 'Track position changes', 'Technical issue triage'], lastRun: 'Mon 07:00', lastResult: '14 keyword opportunities, 3 technical issues', tools: ['Search Console (demo)', 'Crawler (demo)'], runs7d: 5 },
  { id: 'a-content', name: 'Content Agent', role: 'Article & content suggestions', status: 'Idle', responsibilities: ['Link weather events to content topics', 'Suggest article updates', 'Draft outlines'], lastRun: 'Yesterday 18:20', lastResult: '5 content ideas saved to calendar', tools: ['Meteorec CMS (demo)', 'SEO Agent output'], runs7d: 9 },
  { id: 'a-finance', name: 'Finance Agent', role: 'Budget & investment tracking', status: 'Idle', responsibilities: ['Categorise expenses', 'Budget variance alerts', 'Crypto / ETF watchlist summary'], lastRun: 'Today 07:00', lastResult: 'Groceries 12% over monthly pace', tools: ['Bank import (demo)', 'Price feeds (demo)'], runs7d: 7 },
  { id: 'a-pm', name: 'Project Manager Agent', role: 'Projects, deadlines, tasks', status: 'Idle', responsibilities: ['Weekly project review', 'Detect slipping deadlines', 'Suggest task splits'], lastRun: 'Fri 16:00', lastResult: '2 projects at risk: Črnivec.si, Snegofili', tools: ['Tasks', 'Projects'], runs7d: 4 },
  { id: 'a-creative', name: 'Creative Agent', role: 'Ad creatives, photography, prompts', status: 'Disabled', responsibilities: ['Generate ad angle variations', 'Photo edit ideas', 'Prompt library upkeep'], lastRun: '3 days ago', lastResult: '8 creative variants drafted', tools: ['Creative Lab (demo)'], runs7d: 2 },
];

const h = (a: [string, boolean, string][]) => a.map(([when, ok, note]) => ({ when, ok, note }));
export const AUTOMATIONS: Automation[] = [
  { id: 'au1', name: 'Daily Briefing', description: 'Every morning prepares a summary across all modules.', status: 'Active', trigger: 'Schedule', frequency: 'Daily 06:30', lastRun: 'Today 06:30', nextRun: 'Tomorrow 06:30', result: 'Success – 3 priorities, 2 alerts', agent: 'Chief of Staff', history: h([['Today 06:30', true, 'Briefing generated'], ['Yesterday 06:30', true, 'Briefing generated'], ['2 days ago 06:30', true, 'Briefing generated'], ['3 days ago 06:30', false, 'Weather source timeout – retried OK']]) },
  { id: 'au2', name: 'Weather Alert', description: 'Detects significant weather changes and warnings.', status: 'Active', trigger: 'Data change', frequency: 'Every 30 min', lastRun: 'Today 11:30', nextRun: 'Today 12:00', result: 'Yellow wind warning for Savinjska', agent: 'Weather Intelligence', history: h([['Today 11:30', true, 'Yellow wind warning detected'], ['Today 11:00', true, 'No change'], ['Today 10:30', true, 'No change']]) },
  { id: 'au3', name: 'SEO Monitor', description: 'Weekly review of SEO opportunities and drops.', status: 'Active', trigger: 'Schedule', frequency: 'Weekly Mon 07:00', lastRun: 'Mon 07:00', nextRun: 'Mon 07:00', result: '14 opportunities, 3 issues', agent: 'SEO', history: h([['Mon 07:00', true, '14 opportunities'], ['Last Mon 07:00', true, '11 opportunities']]) },
  { id: 'au4', name: 'Ads Monitor', description: 'Checks campaign deviations in CPA / ROAS.', status: 'Needs approval', trigger: 'Threshold', frequency: 'Every 6 h', lastRun: 'Today 08:10', nextRun: 'Today 14:10', result: 'Budget shift proposal pending', agent: 'Marketing', history: h([['Today 08:10', true, 'CPA +18% on DE – proposal created'], ['Yesterday 14:10', true, 'No anomalies']]) },
  { id: 'au5', name: 'Content Opportunities', description: 'Suggests content from weather events and search interest.', status: 'Active', trigger: 'Event', frequency: 'On weather event', lastRun: 'Yesterday 18:20', nextRun: 'On next event', result: '5 ideas saved', agent: 'Content', history: h([['Yesterday 18:20', true, '5 ideas'], ['5 days ago', true, '3 ideas']]) },
  { id: 'au6', name: 'Weekly Project Review', description: 'Prepares a project overview every Friday.', status: 'Paused', trigger: 'Schedule', frequency: 'Weekly Fri 16:00', lastRun: 'Fri 16:00', nextRun: '—', result: '2 projects at risk', agent: 'Project Manager', history: h([['Fri 16:00', true, '2 at risk']]) },
  { id: 'au7', name: 'TCG Watchlist', description: 'Simulated price tracking for watched cards.', status: 'Draft', trigger: 'Schedule', frequency: 'Daily 20:00', lastRun: '—', nextRun: '—', result: 'Not yet run', agent: 'Finance', history: [] },
  { id: 'au8', name: 'Backup Monitor', description: 'Shows state of backups for station and sites.', status: 'Active', trigger: 'Schedule', frequency: 'Daily 03:00', lastRun: 'Today 03:00', nextRun: 'Tomorrow 03:00', result: '3 / 3 backups OK', agent: 'Chief of Staff', history: h([['Today 03:00', true, '3 / 3 OK'], ['Yesterday 03:00', true, '3 / 3 OK']]) },
];

export const APPROVALS: Approval[] = [
  { id: 'ap1', agent: 'Marketing Agent', title: 'Increase budget +15% on "Winter-Bundle DE"', detail: 'ROAS 4.1 vs. target 3.2 over 7 days; CPA stable. Simulated action – nothing is changed in an ad account.', risk: 'warning', state: 'pending' },
  { id: 'ap2', agent: 'Content Agent', title: 'Schedule article "Snežna odeja – kaj pričakovati"', detail: 'Draft ready, scheduled for Tue 08:00. Simulated – nothing is published.', risk: 'accent', state: 'pending' },
  { id: 'ap3', agent: 'Finance Agent', title: 'Move €150 to savings goal "Camera lens"', detail: 'Surplus detected in November budget. Simulated – no money moves.', risk: 'success', state: 'pending' },
];

export const CHAT_HISTORY = [
  { id: 'c1', title: 'Why do ECMWF and GFS disagree on Sunday?', when: 'Today', module: 'Weather' },
  { id: 'c2', title: 'Plan this week\'s content for Meteorec', when: 'Today', module: 'Meteorec' },
  { id: 'c3', title: 'Which Meta campaigns should I pause?', when: 'Yesterday', module: 'Business' },
  { id: 'c4', title: 'Summarise project risks', when: 'Fri', module: 'Projects' },
  { id: 'c5', title: 'Savings plan for new lens', when: 'Thu', module: 'Finance' },
];

export const SOURCES = [
  { name: 'Station IREICA1', kind: 'Weather', used: 41, state: 'Simulated' },
  { name: 'Model grids (ECMWF, GFS, ICON, MTR)', kind: 'Weather', used: 33, state: 'Simulated' },
  { name: 'Search Console export', kind: 'SEO', used: 18, state: 'Simulated' },
  { name: 'Meta Ads account', kind: 'Ads', used: 22, state: 'Simulated' },
  { name: 'Google Ads account', kind: 'Ads', used: 15, state: 'Simulated' },
  { name: 'Project & task store', kind: 'Productivity', used: 27, state: 'Local demo' },
];

/** Skriptirani odgovori asistenta – nič se ne pošilja nikamor. */
export const ASSISTANT_REPLIES: { match: RegExp; text: string; link?: { label: string; href: string } }[] = [
  { match: /weather|vreme|model|sunday|snow|sneg/i, text: 'Simulated analysis: ECMWF and ICON agree on 8–12 mm for Sunday, GFS is drier (3 mm). Agreement is 62% – medium confidence. I would wait for the 12 UTC run before publishing a snow-cover article.', link: { label: 'Open Model Center', href: '/weather/?tab=models' } },
  { match: /ads|meta|google|roas|cpa|campaign/i, text: 'Simulated analysis: 2 campaigns drive 61% of spend. "Winter-Bundle DE" is above ROAS target; "Retarget AT 30d" has CPA +22%. Suggested: shift 15% budget – requires your approval (nothing is changed).', link: { label: 'Open Business & Marketing', href: '/business/' } },
  { match: /seo|meteorec|content|article|keyword/i, text: 'Simulated analysis: the biggest opportunity is refreshing "snežna odeja Golte" (position 9.4, 4.2k impressions/week). 3 further winter queries are rising ahead of the weekend forecast.', link: { label: 'Open Meteorec', href: '/meteorec/?tab=seo' } },
  { match: /project|task|deadline|nalog|projekt/i, text: 'Simulated analysis: 4 tasks are due within 3 days. Highest priority: "Fix LCP regression on /napoved/". Črnivec.si is at risk because the scope is not frozen.', link: { label: 'Open Projects', href: '/projects/' } },
  { match: /money|budget|finance|spend|save|invest/i, text: 'Simulated analysis: groceries are 12% over pace; everything else is on plan. Projected month-end surplus is €412 (demo values).', link: { label: 'Open Finance', href: '/finance/' } },
];
export const ASSISTANT_FALLBACK = 'This is a prototype: I answer from scripted demo data and do not connect to any external service. Try asking about weather models, ads, SEO, projects or budget.';
