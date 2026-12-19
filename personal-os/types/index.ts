export type RangeKey = '7d' | '30d' | '90d';
export type Tone = 'success' | 'warning' | 'critical' | 'accent' | 'neutral';

export type TaskStatus = 'todo' | 'doing' | 'review' | 'done';
export type Priority = 'P1' | 'P2' | 'P3';
export interface Task {
  id: string; title: string; projectId: string; status: TaskStatus; priority: Priority;
  /** zamik v dneh glede na danes (demo podatki so vedno relativni) */
  dueIn: number; tags: string[]; notes?: string;
}
export interface Project {
  id: string; name: string; description: string; status: 'Active' | 'Planning' | 'On hold' | 'Done';
  priority: Priority; goal: string; progress: number; dueIn: number; color: string; notes: string[]; aiSummary: string;
  docs: string[]; history: { dayAgo: number; text: string }[];
}
export interface Idea { id: string; text: string; category: string; tags: string[]; projectId?: string; }

export type AutoStatus = 'Active' | 'Paused' | 'Draft' | 'Needs approval';
export interface Automation {
  id: string; name: string; description: string; status: AutoStatus; trigger: string; frequency: string;
  lastRun: string; nextRun: string; result: string; agent: string;
  history: { when: string; ok: boolean; note: string }[];
}
export interface Agent {
  id: string; name: string; role: string; status: 'Idle' | 'Working' | 'Waiting approval' | 'Disabled';
  responsibilities: string[]; lastRun: string; lastResult: string; tools: string[]; runs7d: number;
}
export interface Approval { id: string; agent: string; title: string; detail: string; risk: Tone; state: 'pending' | 'approved' | 'rejected'; }

export interface NotificationItem { id: string; title: string; body: string; tone: Tone; when: string; module: string; href: string; read: boolean; }

export interface WidgetPref { id: string; visible: boolean; }
export interface ContentIdea { id: string; title: string; type: 'New article' | 'Update'; reason: string[]; score: number; est: string; saved?: boolean; }
export interface CalendarItem { id: string; title: string; dayIn: number; status: 'Idea' | 'Draft' | 'Scheduled' | 'Published'; }
export interface TcgCard { id: string; game: 'Pokémon' | 'Yu-Gi-Oh!'; name: string; set: string; rarity: string; condition: string; buy: number; value: number; watch: boolean; sold?: boolean; hist: number[]; live?: boolean; priceAt?: number; }
export interface ActivityItem { id: string; who: string; what: string; tone: 'success' | 'warning' | 'accent'; when?: string; at?: number; }
