import { Metadata } from 'next';
import { Suspense } from 'react';
// Atelier styles are now part of the shared global system (docs/src/atelier.css,
// imported in the root layout).

export const metadata: Metadata = {
  title: 'Fluted Glass — Atelier Spec Sheet • Collab.ly Lab',
  description: 'Design direction V1: an optical-instrument specimen sheet for the Fluted Glass shader.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
