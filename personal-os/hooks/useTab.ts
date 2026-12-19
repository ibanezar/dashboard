'use client';
import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/** Aktivni zavihek živi v URL (?tab=…), zato so globalno iskanje, obvestila in povezave globoke. */
export function useTab<T extends string>(valid: readonly T[], def: T): [T, (t: T) => void] {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const raw = sp.get('tab') as T | null;
  const tab = raw && valid.includes(raw) ? raw : def;
  const set = useCallback((t: T) => router.replace(`${path}?tab=${t}`, { scroll: false }), [router, path]);
  return [tab, set];
}
