import type { Metadata, Viewport } from 'next';
import '../index.css';
import { SavePreviousPathname } from '@/components/save-previous-pathname';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

export const metadata: Metadata = {
  title: 'Collab.ly Lab - Shader Playground',
  description: 'Internal shader playground for Collab.ly experiments, previews, and React component references.',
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
      color: '#f0efe4', // var(--color-cream)
      media: '(prefers-color-scheme: light)',
    },
    { color: '#000000', media: '(prefers-color-scheme: dark)' },
  ],
};

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="en">
      <body className="min-w-[320px] overflow-y-scroll antialiased">
        <NuqsAdapter>
          <div className="isolate min-h-dvh bg-background">
            <div inert className="absolute top-0 right-0 left-0 -z-1 h-800 bg-linear-to-b from-header" />
            {children}
          </div>
          <SavePreviousPathname />
        </NuqsAdapter>
      </body>
    </html>
  );
}
