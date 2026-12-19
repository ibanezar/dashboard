'use client';
import { useState } from 'react';
import { Check as CheckI, Play, Plus, X, Pause, ArrowRight, GitBranch, Database, Brain, Filter, Zap, ShieldCheck } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useTab } from '@/hooks/useTab';
import { Badge, Btn, DataTable, Drawer, EmptyState, KV, PageHeader, Panel, Select, StatusBadge, Tabs, Toggle, DemoBadge, type Col } from '@/components/ui';
import { CHAT_HISTORY, SOURCES } from '@/data/demo/ai';
import { cn } from '@/lib/utils';
import type { Agent, Automation, AutoStatus } from '@/types';
import { AreaC } from '@/components/charts';

const TABS = ['agents', 'automations', 'workflow', 'approvals', 'history', 'sources'] as const;

export function AIModule() {
  const { s, set, toast, log } = useStore();
  const [tab, setTab] = useTab(TABS, 'agents');
  const [agent, setAgent] = useState<Agent | null>(null);
  const [auto, setAuto] = useState<Automation | null>(null);
  const [filter, setFilter] = useState('All');
  const pending = s.approvals.filter((a) => a.state === 'pending').length;
  const setAuto2 = (id: string, status: AutoStatus) => { set('automations', (l) => l.map((a) => (a.id === id ? { ...a, status } : a))); toast(`Automation → ${status} (simulated)`); };

  const autoCols: Col<Automation>[] = [
    { key: 'name', label: 'Automation', render: (a) => <div><div className="font-medium">{a.name}</div><div className="text-2xs text-dim">{a.agent} Agent</div></div> },
    { key: 'status', label: 'Status', render: (a) => <StatusBadge s={a.status} /> },
    { key: 'trigger', label: 'Trigger' }, { key: 'frequency', label: 'Frequency' }, { key: 'lastRun', label: 'Last run' }, { key: 'nextRun', label: 'Next run' },
    { key: 'result', label: 'Result', className: '!whitespace-normal min-w-[180px] text-mute' },
    { key: 'ctl', label: '', render: (a) => (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        {a.status === 'Active' ? <Btn size="sm" variant="outline" onClick={() => setAuto2(a.id, 'Paused')}><Pause size={12} />Pause</Btn> : <Btn size="sm" variant="outline" onClick={() => setAuto2(a.id, 'Active')}><Play size={12} />{a.status === 'Draft' ? 'Activate' : 'Resume'}</Btn>}
        <Btn size="sm" variant="ghost" onClick={() => { toast(`"${a.name}" run simulated`); set('automations', (l) => l.map((x) => (x.id === a.id ? { ...x, lastRun: 'Just now', history: [{ when: 'Just now', ok: true, note: 'Manual simulated run' }, ...x.history] } : x))); }}>Run</Btn>
      </div>) },
  ];

  return (
    <div>
      <PageHeader title="AI Intelligence" sub="Agents, automations and approvals. This is a UX prototype: no AI service is called and no real action is ever executed." actions={<DemoBadge label="SIMULATED · NO REAL AI ACTIONS" />} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'agents', label: 'Agents', count: s.agents.length }, { id: 'automations', label: 'Automation Center', count: s.automations.length }, { id: 'workflow', label: 'Workflow builder' }, { id: 'approvals', label: 'Approvals', count: pending }, { id: 'history', label: 'Conversations' }, { id: 'sources', label: 'Sources used' }]} className="mb-4" />

      {tab === 'agents' && (
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
          {s.agents.map((a) => (
            <div key={a.id} className="panel p-3.5 flex flex-col gap-2 hover:border-accent/40 transition-colors cursor-pointer" onClick={() => setAgent(a)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setAgent(a)}>
              <div className="flex items-start justify-between gap-2"><div><div className="font-semibold text-sm">{a.name}</div><div className="text-xs text-dim">{a.role}</div></div><StatusBadge s={a.status} /></div>
              <p className="text-xs text-mute flex-1">{a.lastResult}</p>
              <div className="flex items-center justify-between text-2xs text-dim"><span>Last run: {a.lastRun}</span><span className="num">{a.runs7d} runs / 7d</span></div>
            </div>
          ))}
        </div>
      )}

      {tab === 'automations' && (
        <Panel title="Automations" sub="Status toggles only simulate a state change" demo>
          <DataTable rows={filter === 'All' ? s.automations : s.automations.filter((a) => a.status === filter)} cols={autoCols} onRow={setAuto} pageSize={10}
            toolbar={<Select value={filter} onChange={setFilter} label="Status" options={['All', 'Active', 'Paused', 'Draft', 'Needs approval']} />}
            searchKeys={(a) => `${a.name} ${a.agent} ${a.trigger}`} />
        </Panel>
      )}

      {tab === 'workflow' && <Workflow />}

      {tab === 'approvals' && (
        <div className="grid lg:grid-cols-2 gap-3">
          {s.approvals.map((a) => (
            <div key={a.id} className="panel p-3.5 space-y-2">
              <div className="flex items-center justify-between"><span className="text-xs text-dim">{a.agent}</span><StatusBadge s={a.state === 'pending' ? 'Needs approval' : a.state === 'approved' ? 'Approved' : 'Rejected'} /></div>
              <div className="font-medium">{a.title}</div><p className="text-xs text-mute">{a.detail}</p>
              {a.state === 'pending' ? (
                <div className="flex gap-2 pt-1">
                  <Btn variant="primary" size="sm" onClick={() => { set('approvals', (l) => l.map((x) => (x.id === a.id ? { ...x, state: 'approved' } : x))); const link = { 'Marketing Agent': 'au4', 'Content Agent': 'au5', 'Finance Agent': 'au7' }[a.agent]; if (link) set('automations', (l) => l.map((x) => (x.id === link ? { ...x, status: x.status === 'Needs approval' ? 'Active' : x.status, lastRun: 'Just now', result: `Approved: ${a.title}`, history: [{ when: 'Just now', ok: true, note: `Approved (simulated): ${a.title}` }, ...x.history] } : x))); log(a.agent, `proposal approved by you: ${a.title} (simulated)`, 'success'); toast('Approved (simulated – nothing was executed)'); }}><CheckI size={13} />Approve</Btn>
                  <Btn variant="danger" size="sm" onClick={() => { set('approvals', (l) => l.map((x) => (x.id === a.id ? { ...x, state: 'rejected' } : x))); log(a.agent, `proposal rejected by you: ${a.title}`, 'warning'); toast('Rejected', 'warn'); }}><X size={13} />Reject</Btn>
                </div>
              ) : <Btn size="sm" variant="ghost" onClick={() => set('approvals', (l) => l.map((x) => (x.id === a.id ? { ...x, state: 'pending' } : x)))}>Undo</Btn>}
            </div>
          ))}
          {s.approvals.length === 0 && <EmptyState title="Nothing to approve" />}
        </div>
      )}

      {tab === 'history' && (
        <Panel title="Conversation history" demo>
          <ul className="divide-y divide-line/60">{CHAT_HISTORY.map((c) => <li key={c.id} className="flex items-center justify-between py-2.5 text-sm"><span>{c.title}</span><span className="flex items-center gap-2 text-xs text-dim"><Badge>{c.module}</Badge>{c.when}</span></li>)}</ul>
          <p className="text-xs text-dim mt-3">Open the Assistant panel (top right) to start a scripted conversation.</p>
        </Panel>
      )}

      {tab === 'sources' && (
        <Panel title="Sources referenced by agents (last 7 days)" demo>
          <DataTable rows={SOURCES.map((x, i) => ({ ...x, id: String(i) }))} cols={[{ key: 'name', label: 'Source' }, { key: 'kind', label: 'Type' }, { key: 'used', label: 'References', align: 'right' }, { key: 'state', label: 'State', render: (r) => <Badge tone="warning">{r.state}</Badge> }]} searchable={false} />
        </Panel>
      )}

      <Drawer open={!!agent} onClose={() => setAgent(null)} title={agent?.name ?? ''} sub={agent?.role}
        footer={agent && <><Btn variant="outline" onClick={() => { set('agents', (l) => l.map((x) => (x.id === agent.id ? { ...x, status: x.status === 'Disabled' ? 'Idle' : 'Disabled' } : x))); setAgent(null); toast('Agent state changed (simulated)'); }}>{agent.status === 'Disabled' ? 'Enable' : 'Disable'}</Btn><Btn variant="primary" onClick={() => { toast(`${agent.name} run simulated`); setAgent(null); }}><Play size={13} />Run now</Btn></>}>
        {agent && <>
          <div className="flex gap-2"><StatusBadge s={agent.status} /><Badge>{agent.runs7d} runs / 7d</Badge></div>
          <div><div className="label mb-1.5">Responsibilities</div><ul className="space-y-1 text-sm">{agent.responsibilities.map((r) => <li key={r}>• {r}</li>)}</ul></div>
          <div><div className="label mb-1.5">Last result · {agent.lastRun}</div><p className="text-sm text-mute">{agent.lastResult}</p></div>
          <div><div className="label mb-1.5">Data sources (simulated)</div><div className="flex gap-1.5 flex-wrap">{agent.tools.map((t) => <Badge key={t}>{t}</Badge>)}</div></div>
          <p className="text-xs text-dim border border-line rounded-md p-2.5">Actions that change something outside Personal OS always require your approval. In this prototype none are executed.</p>
        </>}
      </Drawer>

      <Drawer open={!!auto} onClose={() => setAuto(null)} title={auto?.name ?? ''} sub={auto?.description}>
        {auto && <>
          <div className="flex gap-2"><StatusBadge s={auto.status} /></div>
          <div><KV k="Trigger" v={auto.trigger} /><KV k="Frequency" v={auto.frequency} /><KV k="Agent" v={auto.agent} /><KV k="Last run" v={auto.lastRun} /><KV k="Next run" v={auto.nextRun} /></div>
          <div><div className="label mb-1.5">Run history</div>{auto.history.length === 0 ? <EmptyState title="No runs yet" hint="Activate or run this draft to create history." /> : <ul className="space-y-1.5">{auto.history.map((h, i) => <li key={i} className="flex gap-2 text-sm"><span className={cn('mt-1.5 w-1.5 h-1.5 rounded-full', h.ok ? 'bg-success' : 'bg-critical')} /><div><div>{h.note}</div><div className="text-2xs text-dim">{h.when}</div></div></li>)}</ul>}</div>
        </>}
      </Drawer>
    </div>
  );
}

const STEPS = [
  { id: 'trigger', label: 'Trigger', icon: Zap, opts: ['Schedule: daily 06:30', 'Weather data change', 'Ad CPA threshold', 'New content idea'], desc: 'What starts the workflow.' },
  { id: 'data', label: 'Data collection', icon: Database, opts: ['Station + model grids', 'Search Console + keywords', 'Meta + Google Ads', 'Tasks and projects'], desc: 'Sources pulled in (simulated).' },
  { id: 'ai', label: 'AI analysis', icon: Brain, opts: ['Summarise changes', 'Detect anomalies', 'Compare models', 'Rank opportunities'], desc: 'What the agent analyses.' },
  { id: 'cond', label: 'Condition', icon: Filter, opts: ['Impact ≥ medium', 'CPA +15% vs 7d avg', 'Agreement < 70%', 'Always'], desc: 'Only continue when true.' },
  { id: 'action', label: 'Action', icon: GitBranch, opts: ['Send briefing', 'Create task', 'Propose budget change', 'Save to content calendar'], desc: 'What happens next.' },
  { id: 'approval', label: 'Approval', icon: ShieldCheck, opts: ['Always ask me', 'Auto for read-only', 'Ask if > €100'], desc: 'Human-in-the-loop gate.' },
];
function Workflow() {
  const { toast } = useStore();
  const [sel, setSel] = useState('trigger');
  const [vals, setVals] = useState<Record<string, string>>({ trigger: STEPS[0].opts[0], data: STEPS[0].opts[0], ai: 'Detect anomalies', cond: 'CPA +15% vs 7d avg', action: 'Propose budget change', approval: 'Always ask me' });
  const [name, setName] = useState('Ads anomaly → budget proposal');
  const [ran, setRan] = useState(-1);
  const step = STEPS.find((x) => x.id === sel)!;
  const run = () => { setRan(0); STEPS.forEach((_, i) => setTimeout(() => setRan(i), i * 380)); setTimeout(() => { setRan(-1); toast('Dry run complete (simulated). Nothing was executed.'); }, STEPS.length * 380 + 500); };
  return (
    <Panel title="Workflow builder" sub="Trigger → Data collection → AI analysis → Condition → Action → Approval" demo actions={<><Btn variant="outline" size="sm" onClick={run}><Play size={12} />Dry run</Btn><Btn variant="primary" size="sm" onClick={() => toast('Workflow saved as draft (local, simulated)')}>Save draft</Btn></>}>
      <input className="input max-w-sm mb-4" value={name} onChange={(e) => setName(e.target.value)} aria-label="Workflow name" />
      <div className="flex items-stretch gap-1 overflow-x-auto pb-2">
        {STEPS.map((x, i) => (
          <div key={x.id} className="flex items-center gap-1">
            <button onClick={() => setSel(x.id)} className={cn('w-36 shrink-0 text-left rounded-lg border p-2.5 transition-colors', sel === x.id ? 'border-accent bg-accent/10' : 'border-line bg-bg hover:border-mute/50', ran === i && 'ring-2 ring-success/60')}>
              <div className="flex items-center gap-1.5 text-xs text-dim"><x.icon size={13} />{i + 1}. {x.label}</div>
              <div className="text-sm mt-1 font-medium leading-snug">{vals[x.id]}</div>
            </button>
            {i < STEPS.length - 1 && <ArrowRight size={14} className="text-dim shrink-0" />}
          </div>
        ))}
      </div>
      <div className="mt-3 p-3 rounded-lg border border-line bg-bg max-w-lg">
        <div className="flex items-center gap-2 mb-1"><step.icon size={14} className="text-accent" /><b className="text-sm">{step.label}</b></div>
        <p className="text-xs text-dim mb-2">{step.desc}</p>
        <div className="grid sm:grid-cols-2 gap-1.5">{step.opts.map((o) => <button key={o} onClick={() => setVals((v) => ({ ...v, [sel]: o }))} className={cn('text-left text-sm px-2.5 py-1.5 rounded-md border', vals[sel] === o ? 'border-accent bg-accent/10' : 'border-line hover:bg-elevated')}>{o}</button>)}</div>
      </div>
    </Panel>
  );
}
