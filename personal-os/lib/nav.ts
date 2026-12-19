import { LayoutDashboard, Sparkles, CloudSun, Megaphone, Radar, KanbanSquare, Wallet, HeartHandshake, Layers, Database, type LucideIcon } from 'lucide-react';

export interface NavItem { id: string; label: string; href: string; icon: LucideIcon; blurb: string; }

/** Centralna definicija navigacije – edini vir resnice za sidebar, mobilni meni in command palette. */
export const NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', href: '/overview/', icon: LayoutDashboard, blurb: 'Daily briefing and cross-module snapshot' },
  { id: 'ai', label: 'AI Intelligence', href: '/ai-intelligence/', icon: Sparkles, blurb: 'Agents, automations, approvals' },
  { id: 'weather', label: 'Weather Intelligence', href: '/weather/', icon: CloudSun, blurb: 'Station, models, ensemble, verification' },
  { id: 'business', label: 'Business & Marketing', href: '/business/', icon: Megaphone, blurb: 'Meta Ads, Google Ads, e-commerce, creatives' },
  { id: 'meteorec', label: 'Meteorec Control Center', href: '/meteorec/', icon: Radar, blurb: 'SEO, content, health, monetization' },
  { id: 'projects', label: 'Projects & Tasks', href: '/projects/', icon: KanbanSquare, blurb: 'Projects, kanban, calendar, ideas' },
  { id: 'finance', label: 'Finance', href: '/finance/', icon: Wallet, blurb: 'Budget, savings, investments, crypto' },
  { id: 'personal', label: 'Personal Life', href: '/personal/', icon: HeartHandshake, blurb: 'Today, calendars, habits, goals' },
  { id: 'hobbies', label: 'Hobbies & Collections', href: '/hobbies/', icon: Layers, blurb: 'TCG, photography, animals' },
  { id: 'data', label: 'Data Center', href: '/data-center/', icon: Database, blurb: 'Integrations (not connected in prototype)' },
];
export const MOBILE_PRIMARY = ['overview', 'ai', 'projects', 'weather'];
