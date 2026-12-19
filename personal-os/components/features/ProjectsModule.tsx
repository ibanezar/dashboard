'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar as CalIcon, Lightbulb, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useTab } from '@/hooks/useTab';
import { Badge, Btn, Check, DataTable, Drawer, EmptyState, Field, KV, Modal, PageHeader, Panel, Progress, Select, StatusBadge, Tabs, DemoBadge, type Col } from '@/components/ui';
import { addDays, cn, shortDate, uid } from '@/lib/utils';
import type { Priority, Project, Task, TaskStatus } from '@/types';

const TABS = ['projects', 'kanban', 'table', 'calendar', 'timeline', 'ideas'] as const;
const COLS: { id: TaskStatus; label: string }[] = [{ id: 'todo', label: 'To do' }, { id: 'doing', label: 'In progress' }, { id: 'review', label: 'Review' }, { id: 'done', label: 'Done' }];
const PRI_TONE = { P1: 'critical', P2: 'warning', P3: 'neutral' } as const;

export function ProjectsModule() {
  const { s, set, today, toast } = useStore();
  const [tab, setTab] = useTab(TABS, 'projects');
  const router = useRouter();
  const sp = useSearchParams();
  const [taskModal, setTaskModal] = useState<Partial<Task> | null>(null);
  const [projModal, setProjModal] = useState(false);
  const [proj, setProj] = useState<Project | null>(null);
  const [pf, setPf] = useState('All');

  useEffect(() => {
    const n = sp.get('new');
    if (n === 'task') setTaskModal({ status: 'todo', priority: 'P2', dueIn: 3, projectId: s.projects[0]?.id });
    if (n === 'project') setProjModal(true);
    if (n) router.replace(`/projects/${sp.get('tab') ? `?tab=${sp.get('tab')}` : ''}`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  const pname = (id: string) => s.projects.find((p) => p.id === id)?.name ?? '—';
  const pcolor = (id: string) => s.projects.find((p) => p.id === id)?.color ?? '#6B7889';
  const tasks = useMemo(() => (pf === 'All' ? s.tasks : s.tasks.filter((t) => t.projectId === pf)), [s.tasks, pf]);
  const projectNames = ['All', ...s.projects.map((p) => p.id)];
  const move = (id: string, status: TaskStatus) => { set('tasks', (l) => l.map((t) => (t.id === id ? { ...t, status } : t))); };
  const saveTask = (t: Partial<Task>) => {
    if (!t.title?.trim()) { toast('Title is required', 'warn'); return; }
    if (t.id) { set('tasks', (l) => l.map((x) => (x.id === t.id ? { ...x, ...t } as Task : x))); toast('Task updated'); }
    else { set('tasks', (l) => [{ id: uid('t'), title: t.title!, projectId: t.projectId ?? s.projects[0].id, status: t.status ?? 'todo', priority: t.priority ?? 'P2', dueIn: t.dueIn ?? 3, tags: t.tags ?? [], notes: t.notes }, ...l]); toast('Task created'); }
    setTaskModal(null);
  };

  const taskCols: Col<Task>[] = [
    { key: 'done', label: '', render: (t) => <span onClick={(e) => e.stopPropagation()}><Check on={t.status === 'done'} label="Toggle done" onChange={(v) => move(t.id, v ? 'done' : 'todo')} /></span>, value: (t) => t.status },
    { key: 'title', label: 'Task', render: (t) => <span className={t.status === 'done' ? 'line-through text-dim' : ''}>{t.title}</span> },
    { key: 'project', label: 'Project', value: (t) => pname(t.projectId), render: (t) => <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm" style={{ background: pcolor(t.projectId) }} />{pname(t.projectId)}</span> },
    { key: 'status', label: 'Status', render: (t) => <StatusBadge s={COLS.find((c) => c.id === t.status)!.label} /> },
    { key: 'priority', label: 'Priority', render: (t) => <Badge tone={PRI_TONE[t.priority]}>{t.priority}</Badge> },
    { key: 'dueIn', label: 'Due', align: 'right', render: (t) => (t.status === 'done' ? '—' : <span className={t.dueIn <= 1 ? 'text-critical' : ''}>{shortDate(addDays(today, t.dueIn))}</span>) },
    { key: 'tags', label: 'Tags', value: (t) => t.tags.join(' '), render: (t) => <span className="flex gap-1">{t.tags.map((x) => <Badge key={x}>{x}</Badge>)}</span> },
  ];

  return (
    <div>
      <PageHeader title="Projects & Tasks" sub="Plan, prioritise and track. Everything you add is stored only in this browser." actions={<><DemoBadge /><Btn variant="outline" onClick={() => setProjModal(true)}><Plus size={13} />Project</Btn><Btn variant="primary" onClick={() => setTaskModal({ status: 'todo', priority: 'P2', dueIn: 3, projectId: s.projects[0]?.id })}><Plus size={13} />Task</Btn></>} />
      <Tabs value={tab} onChange={setTab} className="mb-4" tabs={[{ id: 'projects', label: 'Projects', count: s.projects.length }, { id: 'kanban', label: 'Kanban' }, { id: 'table', label: 'Table', count: s.tasks.length }, { id: 'calendar', label: 'Calendar' }, { id: 'timeline', label: 'Timeline' }, { id: 'ideas', label: 'Ideas Inbox', count: s.ideas.length }]} />
      {(tab === 'kanban' || tab === 'table' || tab === 'calendar') && (
        <div className="mb-3 flex gap-2 items-center"><span className="label">Project</span>
          <select className="input w-52" value={pf} onChange={(e) => setPf(e.target.value)} aria-label="Filter by project">{projectNames.map((id) => <option key={id} value={id}>{id === 'All' ? 'All projects' : pname(id)}</option>)}</select></div>
      )}

      {tab === 'projects' && (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {s.projects.map((p) => {
            const pt = s.tasks.filter((t) => t.projectId === p.id);
            const open = pt.filter((t) => t.status !== 'done').length;
            return (
              <button key={p.id} onClick={() => setProj(p)} className="panel p-4 text-left space-y-2.5 hover:border-accent/40 transition-colors">
                <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }} /><h3 className="font-semibold">{p.name}</h3></div><div className="flex gap-1"><Badge tone={PRI_TONE[p.priority]}>{p.priority}</Badge><StatusBadge s={p.status} /></div></div>
                <p className="text-xs text-mute">{p.description}</p>
                <div><div className="flex justify-between text-xs mb-1"><span className="text-dim">Goal: {p.goal}</span><span className="num">{p.progress}%</span></div><Progress value={p.progress} color={p.color} /></div>
                <div className="flex justify-between text-xs text-dim"><span>{open} open tasks</span><span>Due {shortDate(addDays(today, p.dueIn))}</span></div>
                <p className="text-xs text-mute border-t border-line pt-2"><span className="text-accent">AI summary · </span>{p.aiSummary}</p>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-start">
          {COLS.map((c) => {
            const list = tasks.filter((t) => t.status === c.id);
            return (
              <div key={c.id} className="panel min-h-[200px]" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const id = e.dataTransfer.getData('text/plain'); if (id) { move(id, c.id); toast(`Moved to ${c.label}`); } }}>
                <div className="panel-h"><span className="text-sm font-semibold">{c.label}</span><span className="text-xs text-dim num">{list.length}</span></div>
                <div className="p-2 space-y-2">
                  {list.map((t) => (
                    <div key={t.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)} onClick={() => setTaskModal(t)} className="p-2.5 rounded-md bg-bg border border-line hover:border-mute/50 cursor-grab active:cursor-grabbing space-y-1.5">
                      <div className="text-sm leading-snug">{t.title}</div>
                      <div className="flex items-center gap-1.5 flex-wrap"><Badge tone={PRI_TONE[t.priority]}>{t.priority}</Badge><span className="flex items-center gap-1 text-2xs text-dim"><span className="w-1.5 h-1.5 rounded-sm" style={{ background: pcolor(t.projectId) }} />{pname(t.projectId)}</span><span className="ml-auto text-2xs text-dim num">{t.status === 'done' ? '✓' : shortDate(addDays(today, t.dueIn))}</span></div>
                      <div className="flex gap-1 pt-0.5" onClick={(e) => e.stopPropagation()}>{COLS.filter((x) => x.id !== c.id).map((x) => <button key={x.id} onClick={() => move(t.id, x.id)} className="text-2xs px-1.5 py-0.5 rounded border border-line text-dim hover:text-fg" title={`Move to ${x.label}`}>→ {x.label}</button>)}</div>
                    </div>
                  ))}
                  {list.length === 0 && <div className="text-xs text-dim text-center py-6">Drop a task here</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'table' && <Panel bodyClass="!p-2.5"><DataTable rows={tasks} cols={taskCols} onRow={setTaskModal} pageSize={10} initialSort={{ key: 'dueIn', dir: 1 }} empty="No tasks. Add one with the Task button." /></Panel>}

      {tab === 'calendar' && <MonthGrid tasks={tasks} today={today} onTask={setTaskModal} pcolor={pcolor} />}

      {tab === 'timeline' && (
        <Panel title="Project timeline" sub="Next 120 days" demo>
          <div className="overflow-x-auto"><div className="min-w-[640px] space-y-2.5">
            <div className="flex text-2xs text-dim pl-40">{[0, 30, 60, 90, 120].map((d) => <div key={d} className="flex-1">{shortDate(addDays(today, d))}</div>)}</div>
            {s.projects.map((p) => { const start = Math.max(0, p.dueIn - Math.round(70 * (p.status === 'Planning' ? 0.4 : 1))); const w = Math.max(6, ((p.dueIn - start) / 120) * 100); return (
              <div key={p.id} className="flex items-center gap-3 cursor-pointer" onClick={() => setProj(p)}>
                <div className="w-36 truncate text-sm shrink-0">{p.name}</div>
                <div className="flex-1 h-6 bg-bg rounded relative border border-line"><div className="absolute h-full rounded flex items-center px-2 text-2xs font-medium text-bg" style={{ left: `${(start / 120) * 100}%`, width: `${w}%`, background: p.color }}>{p.progress}%</div></div>
              </div>); })}
          </div></div>
        </Panel>
      )}

      {tab === 'ideas' && <Ideas onTask={(t) => setTaskModal(t)} />}

      <TaskModal task={taskModal} onClose={() => setTaskModal(null)} onSave={saveTask} onDelete={(id) => { set('tasks', (l) => l.filter((t) => t.id !== id)); setTaskModal(null); toast('Task deleted', 'warn'); }} />
      <ProjectModal open={projModal} onClose={() => setProjModal(false)} />
      <Drawer open={!!proj} onClose={() => setProj(null)} title={proj?.name ?? ''} sub={proj?.description} width={500}>
        {proj && (() => { const p = s.projects.find((x) => x.id === proj.id) ?? proj; return <>
          <div className="flex gap-2"><StatusBadge s={p.status} /><Badge tone={PRI_TONE[p.priority]}>{p.priority}</Badge></div>
          <div><KV k="Goal" v={p.goal} /><KV k="Progress" v={`${p.progress}%`} /><KV k="Due" v={shortDate(addDays(today, p.dueIn))} /></div>
          <div className="text-sm p-3 rounded-md border border-accent/25 bg-accent/5"><div className="label text-accent mb-1">AI summary (simulated)</div>{p.aiSummary}</div>
          <div><div className="label mb-1.5">Open tasks</div><ul className="space-y-1">{s.tasks.filter((t) => t.projectId === p.id && t.status !== 'done').map((t) => <li key={t.id} className="flex items-center gap-2 text-sm"><Check on={false} label="Complete" onChange={() => { move(t.id, 'done'); toast('Task completed'); }} />{t.title}</li>)}</ul></div>
          <div><div className="label mb-1.5">Linked notes & documents</div><div className="flex flex-wrap gap-1.5">{[...p.notes, ...p.docs].map((n) => <Badge key={n}>{n}</Badge>)}</div></div>
          <div><div className="label mb-1.5">History</div><ul className="space-y-1.5">{p.history.map((h, i) => <li key={i} className="text-sm text-mute"><span className="text-dim text-xs">{h.dayAgo}d ago · </span>{h.text}</li>)}</ul></div>
          <label className="block"><span className="label">Progress</span><input type="range" min={0} max={100} value={p.progress} onChange={(e) => set('projects', (l) => l.map((x) => (x.id === p.id ? { ...x, progress: +e.target.value } : x)))} className="w-full accent-[#35A7E8]" /></label>
        </>; })()}
      </Drawer>
    </div>
  );
}

function MonthGrid({ tasks, today, onTask, pcolor }: { tasks: Task[]; today: Date; onTask: (t: Task) => void; pcolor: (id: string) => string }) {
  const [off, setOff] = useState(0);
  const base = new Date(today.getFullYear(), today.getMonth() + off, 1);
  const lead = (base.getDay() + 6) % 7;
  const dim = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((lead + dim) / 7) * 7 }, (_, i) => i - lead + 1);
  const dayOf = (d: number) => Math.round((new Date(base.getFullYear(), base.getMonth(), d).getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / 86400000);
  return (
    <Panel title={base.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} actions={<><Btn size="sm" variant="outline" onClick={() => setOff(off - 1)}>←</Btn><Btn size="sm" variant="outline" onClick={() => setOff(0)}>Today</Btn><Btn size="sm" variant="outline" onClick={() => setOff(off + 1)}>→</Btn></>} bodyClass="!p-0 overflow-x-auto">
      <div className="min-w-[640px]">
        <div className="grid grid-cols-7 border-b border-line">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="label px-2 py-1.5">{d}</div>)}</div>
        <div className="grid grid-cols-7">
          {cells.map((d, i) => { const ok = d >= 1 && d <= dim; const off2 = ok ? dayOf(d) : null; const list = ok ? tasks.filter((t) => t.status !== 'done' && t.dueIn === off2) : [];
            return <div key={i} className={cn('min-h-[84px] border-b border-r border-line/60 p-1.5', !ok && 'bg-bg/50', off2 === 0 && 'bg-accent/5')}>
              {ok && <div className={cn('text-xs mb-1 num', off2 === 0 ? 'text-accent font-semibold' : 'text-dim')}>{d}</div>}
              {list.map((t) => <button key={t.id} onClick={() => onTask(t)} className="block w-full text-left text-2xs truncate px-1 py-0.5 rounded mb-0.5" style={{ background: pcolor(t.projectId) + '30', color: '#E8EDF3' }}>{t.title}</button>)}
            </div>; })}
        </div>
      </div>
    </Panel>
  );
}

function Ideas({ onTask }: { onTask: (t: Partial<Task>) => void }) {
  const { s, set, toast } = useStore();
  const [text, setText] = useState(''); const [cat, setCat] = useState('Product'); const [tags, setTags] = useState('');
  const add = () => { if (!text.trim()) return; set('ideas', (l) => [{ id: uid('i'), text: text.trim(), category: cat, tags: tags.split(',').map((x) => x.trim()).filter(Boolean) }, ...l]); setText(''); setTags(''); toast('Idea captured'); };
  return (
    <div className="grid lg:grid-cols-3 gap-3">
      <Panel title="Capture idea" className="lg:col-span-1 h-fit">
        <div className="space-y-2.5">
          <textarea className="input h-20 py-2 resize-none" placeholder="What if…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Idea" />
          <div className="grid grid-cols-2 gap-2"><Select value={cat} onChange={setCat} options={['Product', 'Content', 'Data', 'Photography', 'Business', 'Personal']} label="Category" /><input className="input" placeholder="tags, comma" value={tags} onChange={(e) => setTags(e.target.value)} aria-label="Tags" /></div>
          <Btn variant="primary" onClick={add} disabled={!text.trim()}><Lightbulb size={13} />Save idea</Btn>
        </div>
      </Panel>
      <div className="lg:col-span-2 space-y-2">
        {s.ideas.length === 0 && <EmptyState title="Inbox is empty" hint="Capture an idea on the left." />}
        {s.ideas.map((i) => (
          <div key={i.id} className="panel p-3 flex gap-3 items-start">
            <div className="flex-1 min-w-0"><p className="text-sm">{i.text}</p><div className="flex gap-1.5 flex-wrap mt-1.5"><Badge tone="accent">{i.category}</Badge>{i.tags.map((t) => <Badge key={t}>#{t}</Badge>)}{i.projectId && <Badge>{s.projects.find((p) => p.id === i.projectId)?.name}</Badge>}</div></div>
            <div className="flex gap-1 shrink-0 flex-wrap justify-end">
              <Btn size="sm" variant="outline" onClick={() => { onTask({ title: i.text, projectId: i.projectId ?? s.projects[0].id, status: 'todo', priority: 'P3', dueIn: 7 }); set('ideas', (l) => l.filter((x) => x.id !== i.id)); }}>→ Task</Btn>
              <Btn size="sm" variant="outline" onClick={() => { set('projects', (l) => [{ id: uid('p'), name: i.text.slice(0, 40), description: i.text, status: 'Planning', priority: 'P3', goal: 'Define goal', progress: 0, dueIn: 60, color: '#6FD3D0', notes: [], aiSummary: 'New project from idea. Define a goal and first 3 tasks.', docs: [], history: [{ dayAgo: 0, text: 'Created from Ideas Inbox' }] }, ...l]); set('ideas', (l) => l.filter((x) => x.id !== i.id)); toast('Idea converted to project'); }}>→ Project</Btn>
              <Btn size="icon" variant="ghost" aria-label="Delete idea" onClick={() => set('ideas', (l) => l.filter((x) => x.id !== i.id))}><Trash2 size={14} /></Btn>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TaskModal({ task, onClose, onSave, onDelete }: { task: Partial<Task> | null; onClose: () => void; onSave: (t: Partial<Task>) => void; onDelete: (id: string) => void }) {
  const { s } = useStore();
  const [d, setD] = useState<Partial<Task>>({});
  useEffect(() => { if (task) setD({ ...task }); }, [task]);
  const [tagText, setTagText] = useState('');
  useEffect(() => { setTagText((task?.tags ?? []).join(', ')); }, [task]);
  return (
    <Modal open={!!task} onClose={onClose} title={task?.id ? 'Edit task' : 'New task'}
      footer={<>{task?.id && <Btn variant="danger" className="mr-auto" onClick={() => onDelete(task.id!)}><Trash2 size={13} />Delete</Btn>}<Btn variant="ghost" onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={() => onSave({ ...d, tags: tagText.split(',').map((x) => x.trim()).filter(Boolean) })}>Save</Btn></>}>
      <Field label="Title"><input autoFocus className="input" value={d.title ?? ''} onChange={(e) => setD({ ...d, title: e.target.value })} placeholder="What needs doing?" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Project"><select className="input" value={d.projectId} onChange={(e) => setD({ ...d, projectId: e.target.value })}>{s.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Status"><select className="input" value={d.status} onChange={(e) => setD({ ...d, status: e.target.value as TaskStatus })}>{COLS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></Field>
        <Field label="Priority"><select className="input" value={d.priority} onChange={(e) => setD({ ...d, priority: e.target.value as Priority })}>{['P1', 'P2', 'P3'].map((p) => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Due in (days)"><input type="number" className="input" value={d.dueIn ?? 0} onChange={(e) => setD({ ...d, dueIn: +e.target.value })} /></Field>
      </div>
      <Field label="Tags"><input className="input" value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="seo, content" /></Field>
      <Field label="Notes"><textarea className="input h-16 py-2 resize-none" value={d.notes ?? ''} onChange={(e) => setD({ ...d, notes: e.target.value })} /></Field>
    </Modal>
  );
}
function ProjectModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { set, toast } = useStore();
  const [name, setName] = useState(''); const [goal, setGoal] = useState(''); const [pr, setPr] = useState<Priority>('P2'); const [desc, setDesc] = useState('');
  const save = () => {
    if (!name.trim()) { toast('Name is required', 'warn'); return; }
    set('projects', (l) => [{ id: uid('p'), name: name.trim(), description: desc || 'New demo project', status: 'Planning', priority: pr, goal: goal || 'Define goal', progress: 0, dueIn: 60, color: ['#35A7E8', '#28B985', '#E5A33B', '#B58CF0', '#6FD3D0'][l.length % 5], notes: [], docs: [], aiSummary: 'New project. Suggested next step: define the goal and the first three tasks.', history: [{ dayAgo: 0, text: 'Project created' }] }, ...l]);
    toast('Demo project created'); setName(''); setGoal(''); setDesc(''); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="New project" footer={<><Btn variant="ghost" onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={save}>Create</Btn></>}>
      <Field label="Name"><input autoFocus className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Description"><input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Goal"><input className="input" value={goal} onChange={(e) => setGoal(e.target.value)} /></Field><Field label="Priority"><select className="input" value={pr} onChange={(e) => setPr(e.target.value as Priority)}>{['P1', 'P2', 'P3'].map((p) => <option key={p}>{p}</option>)}</select></Field></div>
    </Modal>
  );
}
