import type { Project, Task, Idea } from '@/types';

export const PROJECTS: Project[] = [
  { id: 'p-meteorec', name: 'Meteorec.si', description: 'Slovenian weather portal with local forecasts and model analysis.', status: 'Active', priority: 'P1', goal: '60k organic clicks / month by Q2', progress: 68, dueIn: 45, color: '#35A7E8',
    notes: ['Winter content plan', 'Core Web Vitals fixes', 'Snow report template'], aiSummary: 'On track. Biggest lever is refreshing 6 winter articles before the snow season peak. LCP regression on /napoved/ needs a fix this week.',
    docs: ['SEO roadmap 2027.pdf', 'Content brief – snow guide.md'], history: [{ dayAgo: 1, text: 'Published "Snežna odeja na Golteh"' }, { dayAgo: 3, text: 'Fixed sitemap indexation' }, { dayAgo: 8, text: 'Added ICON-D2 comparison block' }] },
  { id: 'p-snegofili', name: 'Snegofili', description: 'Community and content brand for snow and winter-weather enthusiasts.', status: 'Active', priority: 'P2', goal: '5,000 newsletter subscribers', progress: 41, dueIn: 80, color: '#8E7CF0',
    notes: ['Welcome email sequence', 'Facebook group rules'], aiSummary: 'Audience growth is steady (+4.1% / week). The welcome sequence is the main blocker for conversion.',
    docs: ['Brand voice.md'], history: [{ dayAgo: 2, text: 'Drafted welcome email 1–3' }, { dayAgo: 9, text: 'Logo variants approved' }] },
  { id: 'p-crnivec', name: 'Črnivec.si', description: 'Local site for Črnivec pass: webcam, conditions, accommodation.', status: 'Planning', priority: 'P3', goal: 'Launch MVP before January', progress: 22, dueIn: 21, color: '#28B985',
    notes: ['Webcam feed options'], aiSummary: 'MVP scope is not frozen yet. Recommend cutting accommodation listing from v1.',
    docs: ['Site map.png'], history: [{ dayAgo: 5, text: 'Domain DNS prepared' }] },
  { id: 'p-weatherdata', name: 'Weather Data Projects', description: 'Station network, verification pipeline and open datasets.', status: 'Active', priority: 'P2', goal: 'Automated verification for 4 locations', progress: 55, dueIn: 60, color: '#E5A33B',
    notes: ['IREICA1 uptime log', 'Zenodo dataset v2'], aiSummary: 'Verification pipeline covers 3 of 4 locations. Golte needs a snow-depth sensor feed.',
    docs: ['Pipeline diagram.svg'], history: [{ dayAgo: 4, text: 'Backfilled November data' }] },
  { id: 'p-photo', name: 'Photography', description: 'Nature and storm photography portfolio and print shop ideas.', status: 'Active', priority: 'P3', goal: 'Publish 12-photo winter series', progress: 33, dueIn: 90, color: '#E05252',
    notes: ['Edit queue'], aiSummary: '7 of 12 frames are selected. Best light windows are forecast for Sunday morning.',
    docs: ['Series outline.md'], history: [{ dayAgo: 6, text: 'Selected 7 frames' }] },
  { id: 'p-tcg', name: 'TCG Collection', description: 'Pokémon and Yu-Gi-Oh! inventory, grading and sales.', status: 'On hold', priority: 'P3', goal: 'Catalogue 100% of collection', progress: 74, dueIn: 120, color: '#C77DBA',
    notes: ['Grading submission list'], aiSummary: 'Inventory is 74% catalogued. Three cards crossed the watchlist price alert.',
    docs: ['Inventory.csv'], history: [{ dayAgo: 12, text: 'Imported 40 cards' }] },
];

export const TASKS: Task[] = [
  { id: 't1', title: 'Fix LCP regression on /napoved/', projectId: 'p-meteorec', status: 'doing', priority: 'P1', dueIn: 1, tags: ['seo', 'performance'] },
  { id: 't2', title: 'Refresh 6 winter articles', projectId: 'p-meteorec', status: 'todo', priority: 'P1', dueIn: 5, tags: ['content'] },
  { id: 't3', title: 'Review Content Studio AI drafts', projectId: 'p-meteorec', status: 'review', priority: 'P2', dueIn: 2, tags: ['content', 'ai'] },
  { id: 't4', title: 'Write welcome email #3', projectId: 'p-snegofili', status: 'doing', priority: 'P2', dueIn: 3, tags: ['email'] },
  { id: 't5', title: 'Set up newsletter signup form', projectId: 'p-snegofili', status: 'todo', priority: 'P2', dueIn: 9, tags: ['dev'] },
  { id: 't6', title: 'Freeze Črnivec MVP scope', projectId: 'p-crnivec', status: 'todo', priority: 'P1', dueIn: 4, tags: ['planning'] },
  { id: 't7', title: 'Pick webcam provider', projectId: 'p-crnivec', status: 'todo', priority: 'P3', dueIn: 12, tags: ['research'] },
  { id: 't8', title: 'Add snow-depth feed for Golte', projectId: 'p-weatherdata', status: 'doing', priority: 'P2', dueIn: 7, tags: ['data'] },
  { id: 't9', title: 'Publish verification report (Nov)', projectId: 'p-weatherdata', status: 'review', priority: 'P2', dueIn: 2, tags: ['report'] },
  { id: 't10', title: 'Edit frames 8–12 of winter series', projectId: 'p-photo', status: 'todo', priority: 'P3', dueIn: 14, tags: ['edit'] },
  { id: 't11', title: 'Submit 5 cards for grading', projectId: 'p-tcg', status: 'todo', priority: 'P3', dueIn: 20, tags: ['grading'] },
  { id: 't12', title: 'Renew domain: meteorec.si', projectId: 'p-meteorec', status: 'done', priority: 'P1', dueIn: -2, tags: ['admin'] },
  { id: 't13', title: 'Submit sitemap to Search Console', projectId: 'p-meteorec', status: 'done', priority: 'P2', dueIn: -4, tags: ['seo'] },
  { id: 't14', title: 'Backup IREICA1 archive', projectId: 'p-weatherdata', status: 'done', priority: 'P3', dueIn: -6, tags: ['ops'] },
];

export const IDEAS: Idea[] = [
  { id: 'i1', text: 'Interactive "Will it snow tomorrow?" widget for Golte', category: 'Product', tags: ['meteorec', 'snow'], projectId: 'p-meteorec' },
  { id: 'i2', text: 'Monthly newsletter: model disagreement of the month', category: 'Content', tags: ['newsletter'], projectId: 'p-snegofili' },
  { id: 'i3', text: 'Time-lapse of Savinja river level during storm', category: 'Photography', tags: ['video'], projectId: 'p-photo' },
  { id: 'i4', text: 'Open dataset: 5 years of IREICA1 hourly data', category: 'Data', tags: ['zenodo'], projectId: 'p-weatherdata' },
];
