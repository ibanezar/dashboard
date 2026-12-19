import type { NotificationItem } from '@/types';

export const NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', title: 'Yellow wind warning', body: 'ARSO (simulated): gusts up to 85 km/h in Savinjska from 18:00.', tone: 'warning', when: '12 min ago', module: 'Weather', href: '/weather/?tab=alerts', read: false },
  { id: 'n2', title: 'Approval needed: ad budget shift', body: 'Marketing Agent proposes +15% on Winter-Bundle DE.', tone: 'accent', when: '1 h ago', module: 'AI', href: '/ai-intelligence/?tab=approvals', read: false },
  { id: 'n3', title: 'LCP regression on /napoved/', body: 'Largest Contentful Paint rose to 3.4 s (target ≤ 2.5 s).', tone: 'critical', when: '3 h ago', module: 'Meteorec', href: '/meteorec/?tab=health', read: false },
  { id: 'n4', title: 'TCG price alert', body: 'Charizard ex SIR crossed your watch price (demo).', tone: 'success', when: 'Yesterday', module: 'Hobbies', href: '/hobbies/', read: true },
  { id: 'n5', title: 'Task due tomorrow', body: 'Fix LCP regression on /napoved/', tone: 'warning', when: 'Yesterday', module: 'Projects', href: '/projects/', read: true },
];

export const ACTIVITY = [
  { id: 'ac1', who: 'Weather Intelligence Agent', what: 'flagged model disagreement for Sunday precipitation', when: '12 min ago', tone: 'warning' as const },
  { id: 'ac2', who: 'You', what: 'completed "Renew domain: meteorec.si"', when: '2 days ago', tone: 'success' as const },
  { id: 'ac3', who: 'Content Agent', what: 'saved 5 content ideas to the calendar', when: 'Yesterday 18:20', tone: 'accent' as const },
  { id: 'ac4', who: 'Marketing Agent', what: 'created a budget proposal (awaiting approval)', when: 'Today 08:10', tone: 'warning' as const },
  { id: 'ac5', who: 'Backup Monitor', what: 'verified 3 / 3 backups', when: 'Today 03:00', tone: 'success' as const },
  { id: 'ac6', who: 'SEO Agent', what: 'found 14 keyword opportunities', when: 'Mon 07:00', tone: 'accent' as const },
];

export const EVENTS = [
  { id: 'e1', title: 'Model run 12 UTC – check Sunday precip', dayIn: 0, time: '14:00', type: 'Weather' },
  { id: 'e2', title: 'Call with ad freelancer', dayIn: 1, time: '10:30', type: 'Business' },
  { id: 'e3', title: 'Publish: Snow cover guide', dayIn: 2, time: '08:00', type: 'Meteorec' },
  { id: 'e4', title: 'Sunrise shoot – Golte', dayIn: 3, time: '06:45', type: 'Photography' },
  { id: 'e5', title: 'Weekly review', dayIn: 5, time: '16:00', type: 'Projects' },
];
