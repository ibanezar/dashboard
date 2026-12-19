'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Send, Sparkles, X, ShieldCheck } from 'lucide-react';
import { useStore } from '@/lib/store';
import { NAV } from '@/lib/nav';
import { Badge, Btn } from '@/components/ui';
import { ASSISTANT_FALLBACK, ASSISTANT_REPLIES } from '@/data/demo/ai';
import { cn } from '@/lib/utils';

interface Msg { id: number; role: 'user' | 'ai'; text: string; link?: { label: string; href: string } }
const SUGGEST: Record<string, string[]> = {
  overview: ['What matters today?', 'Summarise project risks', 'Any weather concerns?'],
  ai: ['Which automations need approval?', 'Summarise agent activity'],
  weather: ['Why do models disagree on Sunday?', 'Will it snow at Golte?'],
  business: ['Which Meta campaigns should I pause?', 'Where is CPA rising?'],
  meteorec: ['Best SEO opportunity this week?', 'Which article to update first?'],
  projects: ['What is due in 3 days?', 'Which project is at risk?'],
  finance: ['Am I on budget?', 'Summarise savings goals'],
  personal: ['Plan my day', 'What is coming up this week?'],
  hobbies: ['Which cards crossed the watch price?', 'Best photo window this weekend?'],
  data: ['What can I connect first?'],
};

export function AIPanel() {
  const { s, set } = useStore();
  const path = usePathname();
  const mod = NAV.find((n) => path.startsWith(n.href.replace(/\/$/, ''))) ?? NAV[0];
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, role: 'ai', text: 'Hi! I am the Personal OS assistant prototype. I answer from scripted demo data – I do not call any AI service, connect to accounts or perform real actions.' }]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const pending = s.approvals.filter((a) => a.state === 'pending').length;
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, busy, s.aiOpen]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setMsgs((m) => [...m, { id: Date.now(), role: 'user', text: t }]); setQ(''); setBusy(true);
    setTimeout(() => {
      const hit = ASSISTANT_REPLIES.find((r) => r.match.test(t));
      setMsgs((m) => [...m, { id: Date.now() + 1, role: 'ai', text: hit?.text ?? ASSISTANT_FALLBACK, link: hit?.link }]); setBusy(false);
    }, 650);
  };
  if (!s.aiOpen) return null;
  return (
    <>
      <div className="lg:hidden fixed inset-0 z-[45] bg-black/50 animate-fade" onClick={() => set('aiOpen', false)} />
      <aside aria-label="AI Assistant" className="fixed lg:static z-[46] lg:z-auto inset-x-0 bottom-0 top-12 lg:top-auto w-auto lg:w-[360px] shrink-0 flex flex-col bg-surface border-l border-line lg:animate-slidein animate-slideup rounded-t-xl lg:rounded-none border-t lg:border-t-0">
        <header className="h-12 shrink-0 flex items-center gap-2 px-3.5 border-b border-line">
          <Sparkles size={15} className="text-accent" /><div className="leading-tight min-w-0"><div className="text-sm font-semibold">AI Assistant</div><div className="text-2xs text-dim truncate">Context: {mod.label}</div></div>
          <Badge tone="warning" className="ml-auto">SCRIPTED</Badge>
          <Btn size="icon" variant="ghost" onClick={() => set('aiOpen', false)} aria-label="Close assistant"><X size={16} /></Btn>
        </header>
        {pending > 0 && (
          <Link href="/ai-intelligence/?tab=approvals" onClick={() => window.innerWidth < 1024 && set('aiOpen', false)} className="mx-3 mt-3 flex items-center gap-2 px-2.5 py-2 rounded-md border border-warning/30 bg-warning/8 text-xs text-warning hover:bg-warning/12"><ShieldCheck size={14} />{pending} action{pending > 1 ? 's' : ''} waiting for your approval</Link>
        )}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {msgs.map((m) => (
            <div key={m.id} className={cn('max-w-[92%] text-sm rounded-lg px-3 py-2', m.role === 'user' ? 'ml-auto bg-accent/15 border border-accent/25' : 'bg-bg border border-line')}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.link && <Link href={m.link.href} className="inline-block mt-1.5 text-xs text-accent hover:underline">{m.link.label} →</Link>}
              {m.role === 'ai' && m.id > 0 && <div className="text-2xs text-dim mt-1.5">Sources: simulated demo data</div>}
            </div>
          ))}
          {busy && <div className="bg-bg border border-line rounded-lg px-3 py-2 w-16 flex gap-1" aria-label="Assistant is typing">{[0, 1, 2].map((i) => <span key={i} className="w-1.5 h-1.5 rounded-full bg-mute animate-pulse2" style={{ animationDelay: `${i * 0.2}s` }} />)}</div>}
          <div ref={end} />
        </div>
        <div className="p-3 border-t border-line space-y-2">
          <div className="flex gap-1.5 flex-wrap">{(SUGGEST[mod.id] ?? SUGGEST.overview).map((x) => <button key={x} onClick={() => send(x)} className="text-xs px-2 py-1 rounded-full border border-line text-mute hover:text-fg hover:border-mute/60">{x}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="flex gap-2">
            <input className="input h-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about weather, ads, SEO, projects…" aria-label="Message the assistant" />
            <Btn variant="primary" size="icon" className="h-9 w-9" type="submit" aria-label="Send" disabled={!q.trim() || busy}><Send size={14} /></Btn>
          </form>
        </div>
      </aside>
    </>
  );
}
