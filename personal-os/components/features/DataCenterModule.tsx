'use client';
import { useState } from 'react';
import { Plug } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Badge, Btn, DemoBadge, Drawer, KV, PageHeader, Panel, Segment, StatusBadge } from '@/components/ui';
import { INTEGRATIONS, type Integration, type IntStatus } from '@/data/demo/integrations';

export function DataCenterModule() {
  const { s, set, toast } = useStore();
  const [f, setF] = useState<'all' | IntStatus>('all'); const [sel, setSel] = useState<Integration | null>(null);
  const list = INTEGRATIONS.filter((i) => f === 'all' || s.integrations[i.id] === f);
  const st = sel ? s.integrations[sel.id] : null;
  return (
    <div>
      <PageHeader title="Data Center" sub="Where real integrations will be configured later. In this prototype nothing connects and no API keys are requested." actions={<DemoBadge label="NO LIVE CONNECTIONS" />} />
      <div className="mb-4"><Segment value={f} onChange={setF} options={[{ id: 'all', label: 'All' }, { id: 'Demo', label: 'Demo' }, { id: 'Not connected', label: 'Not connected' }, { id: 'Connected', label: 'Connected' }]} /></div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {list.map((i) => (
          <div key={i.id} className="panel p-3.5 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-md bg-elevated border border-line flex items-center justify-center"><Plug size={14} className="text-mute" /></div><b>{i.name}</b></div><StatusBadge s={s.integrations[i.id]} /></div>
            <p className="text-xs text-mute flex-1">{i.desc}</p>
            <div className="flex gap-1 flex-wrap">{i.categories.map((c) => <Badge key={c}>{c}</Badge>)}</div>
            <div className="flex items-center justify-between text-xs text-dim"><span>Last sync: {s.integrations[i.id] === 'Not connected' ? 'Never' : i.lastSync}</span><Btn size="sm" variant="outline" onClick={() => setSel(i)}>Configure</Btn></div>
          </div>
        ))}
        {list.length === 0 && <Panel className="md:col-span-3"><p className="text-sm text-dim text-center py-6">No integrations with this status.</p></Panel>}
      </div>
      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''} sub="Configuration preview (no real connection)"
        footer={sel && <Btn variant="primary" onClick={() => { set('integrations', (m) => ({ ...m, [sel.id]: m[sel.id] === 'Demo' ? 'Not connected' : 'Demo' })); toast(m2(st)); setSel(null); }}>{st === 'Demo' ? 'Switch to Not connected' : 'Enable demo data'}</Btn>}>
        {sel && <>
          <StatusBadge s={st!} /><p className="text-sm text-mute">{sel.desc}</p>
          <div><div className="label mb-1.5">Data categories</div><div className="flex gap-1.5 flex-wrap">{sel.categories.map((c) => <Badge key={c}>{c}</Badge>)}</div></div>
          <div><KV k="Status" v={st} /><KV k="Last sync" v={st === 'Not connected' ? 'Never' : sel.lastSync} /><KV k="Auth method (planned)" v={sel.id === 'supabase' ? 'Project URL + anon key' : 'OAuth 2.0 / API key'} /></div>
          <div className="p-3 rounded-md border border-warning/30 bg-warning/5 text-xs text-warning">This prototype never asks for real credentials. “Enable demo data” only switches the module to simulated data.</div>
        </>}
      </Drawer>
    </div>
  );
}
const m2 = (s: IntStatus | null) => (s === 'Demo' ? 'Set to Not connected' : 'Demo data enabled (simulated)');
