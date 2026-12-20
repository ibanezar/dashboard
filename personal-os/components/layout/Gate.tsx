'use client';
import { Lock, LogIn } from 'lucide-react';
import { createContext, useContext, type ReactNode } from 'react';
import { useGate } from '@/lib/gate';

const LockCtx = createContext<() => void>(() => {});
export const useLock = () => useContext(LockCtx);

export function Gate({ children }: { children: ReactNode }) {
  const g = useGate();
  if (g.state === 'open') return <LockCtx.Provider value={g.lock}>{children}</LockCtx.Provider>;
  if (g.state === 'checking') return <div className="h-dvh bg-bg" />;
  return (
    <main className="h-dvh flex items-center justify-center p-6 bg-bg text-fg">
      <div className="panel max-w-sm w-full p-6 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-xl logo-mark border border-accent/40 flex items-center justify-center text-accent"><Lock size={20} /></div>
        <div><h1 className="text-lg font-semibold">Personal OS</h1><p className="text-sm text-mute">This workspace is private. Sign in with the owner&apos;s Google account to continue.</p></div>
        <button onClick={g.unlock} className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-md bg-gradient-to-b from-[#4BB5F0] to-[#2E98D8] text-[#06222F] font-semibold hover:brightness-110"><LogIn size={15} />Sign in with Google</button>
        {g.state === 'denied' && <p role="alert" className="text-sm text-critical">This Google account is not allowed.</p>}
        {g.err && <p role="alert" className="text-xs text-warning">{g.err}</p>}
        <p className="text-2xs text-dim">Only a sign-in check runs here; nothing is loaded until you are in.</p>
      </div>
    </main>
  );
}
