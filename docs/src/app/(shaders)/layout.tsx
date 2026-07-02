import Link from 'next/link';
import { Suspense } from 'react';

/*
 * Shared shell for every shader detail page. Full-width atelier surface with a
 * global masthead and colophon; the per-page ShaderContainer supplies the
 * titlebar, sticky compact header, workspace, and spec sheet.
 */
export default function Layout({ children }: React.PropsWithChildren) {
  return (
    <div className="atelier">
      <div className="atelier-shell">
        <header className="atelier-masthead">
          <span className="atelier-masthead__mark">
            <span className="atelier-masthead__dot" />
            <Link href="/">Collab.ly Lab</Link>
            <span>· Shader Atelier</span>
          </span>
          <span className="atelier-masthead__meta">Specimen Sheet / WebGL Runtime</span>
        </header>

        <main>
          <Suspense>{children}</Suspense>
        </main>

        <footer className="atelier-colophon">
          <span>Collab.ly Lab · Shader Atelier</span>
          <Link href="/">Index →</Link>
        </footer>
      </div>
    </div>
  );
}
