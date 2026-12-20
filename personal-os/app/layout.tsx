import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/inter';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { Gate } from '@/components/layout/Gate';
import { AppShell } from '@/components/layout/AppShell';

export const metadata: Metadata = { title: 'Personal OS – Command Center (prototype)', description: 'High-fidelity prototype with simulated demo data. No real integrations.' };
export const viewport: Viewport = { themeColor: '#0B0F14', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body><Gate><StoreProvider><AppShell>{children}</AppShell></StoreProvider></Gate></body>
    </html>
  );
}
