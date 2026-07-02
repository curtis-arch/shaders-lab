import type { Metadata, Viewport } from 'next';
import '../index.css';
import '../atelier.css';
import { SavePreviousPathname } from '@/components/save-previous-pathname';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

export const metadata: Metadata = {
  title: 'Collab.ly Lab — Shader Atelier',
  description: 'A working index of Collab.ly Lab’s WebGL shaders — tune parameters live, copy a shareable link, and lift the React snippet.',
  openGraph: {
    title: 'Collab.ly Lab - Shader Playground',
    description: 'Internal shader playground for Collab.ly experiments, previews, and React component references.',
  },
  twitter: {
    title: 'Collab.ly Lab - Shader Playground',
    description: 'Internal shader playground for Collab.ly experiments, previews, and React component references.',
  },
  icons: {
    icon: '/collably-lab-icon.svg',
    apple: '/collably-lab-icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: [
    {
      color: '#eceeeb', // atelier --paper
      media: '(prefers-color-scheme: light)',
    },
    { color: '#eceeeb', media: '(prefers-color-scheme: dark)' },
  ],
};

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="en">
      <body className="min-w-[320px] overflow-y-scroll antialiased">
        <NuqsAdapter>
          <div className="isolate min-h-dvh bg-background">{children}</div>
          <SavePreviousPathname />
        </NuqsAdapter>
      </body>
    </html>
  );
}
