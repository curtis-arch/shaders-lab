import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Fluted Glass — Exhibition (V2) • Collab.ly Lab',
  description: 'Prototype gallery instrument-panel detail page for the Fluted Glass shader. Experiment route V2.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
