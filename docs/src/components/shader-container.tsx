'use client';

import { useState } from 'react';
import { Leva } from 'leva';
import { createShaderUrl } from '@/helpers/url-serializer';
import { ShaderDef } from '@/shader-defs/shader-def-types';
import { CopyButton } from './copy-button';
import { AtelierTopbar } from './atelier-topbar';

/*
 * ShaderContainer — the atelier workspace for a shader detail page.
 *
 * The masthead-scale header (titlebar) distils into a sticky compact bar on
 * scroll (AtelierTopbar). Below it, the primary review surface: the live
 * specimen "plate" on the left and the control console (Leva) on the right,
 * both visible together, preserving the approved V1 full-width layout.
 *
 * `children` is the live shader element; the page's own `useControls` graph
 * populates the single global Leva store rendered here in the console.
 */

export function ShaderContainer({
  children,
  currentParams,
  shaderDef,
}: React.PropsWithChildren<{
  currentParams?: Record<string, unknown>;
  shaderDef?: ShaderDef;
}>) {
  const name = shaderDef?.name ?? '';
  const [display, accent] = splitName(name);
  const paramCount = shaderDef?.params.length ?? 0;

  const copyLink =
    shaderDef && currentParams
      ? () => {
          const href = typeof window !== 'undefined' ? window.location.href : '';
          return createShaderUrl(currentParams, shaderDef.params, href);
        }
      : null;

  return (
    <div className="atelier-detail">
      {shaderDef && (
        <>
          {/* Sticky compact header — the titlebar distilled */}
          <AtelierTopbar
            label={name}
            meta={`${paramCount} params`}
            showAt={220}
            actions={
              copyLink && (
                <CopyButton className="atelier-copylink atelier-copylink--sm" getText={copyLink}>
                  copy link
                </CopyButton>
              )
            }
          />

          {/* Full-size titlebar */}
          <section className="atelier-titlebar">
            <div className="atelier-titlebar__lead">
              <div className="atelier-eyebrow">Shader Specimen · WebGL</div>
              <h1 className="atelier-title">
                {display}
                {accent && (
                  <>
                    {' '}
                    <em>{accent}</em>
                  </>
                )}
              </h1>
              {shaderDef.description && <p className="atelier-lede">{shaderDef.description}</p>}
            </div>
            <div className="atelier-titlebar__meta">
              <div>
                PARAMS <b>{paramCount}</b>
              </div>
              <div>
                RUNTIME <b>WebGL</b>
              </div>
              {copyLink && (
                <CopyButton className="atelier-copylink" getText={copyLink}>
                  copy link
                </CopyButton>
              )}
            </div>
          </section>
        </>
      )}

      {/* Workspace — specimen plate (left) + control console (right) */}
      <div className="atelier-workspace">
        <div className="atelier-workspace__stage">
          <section className="atelier-stage">
            <span className="atelier-stage__index">Fig. 01 — Live Specimen</span>
            <span className="atelier-stage__crop atelier-stage__crop--tl" />
            <span className="atelier-stage__crop atelier-stage__crop--tr" />
            <span className="atelier-stage__crop atelier-stage__crop--bl" />
            <span className="atelier-stage__crop atelier-stage__crop--br" />
            <ResizableStage>{children}</ResizableStage>
          </section>
          <div className="atelier-caption">
            <span className="atelier-caption__tick">↳ Alt-drag an edge to resize the plate</span>
            <span className="atelier-caption__tick">LIVE · WEBGL</span>
          </div>
        </div>

        {shaderDef && currentParams && (
          <aside className="atelier-console">
            <div className="atelier-console__bar">
              <span>Control Console</span>
              <span>Live</span>
            </div>
            <div className="atelier-console__scroll">
              <div className="atelier-console__leva">
                <div className="atelier-leva-label">Parameters</div>
                <div data-leva-container>
                  <Leva
                    fill
                    flat
                    hideCopyButton
                    titleBar={false}
                    theme={{
                      fonts: { mono: 'var(--font-mono)' },
                      colors: {
                        elevation1: 'var(--hair)',
                        elevation2: 'transparent',
                        elevation3: 'var(--paper-sunken)',
                        accent1: 'var(--accent)',
                        accent2: 'var(--hair-strong)',
                        accent3: 'var(--accent)',
                        highlight2: 'var(--ink)',
                        folderTextColor: 'var(--ink-soft)',
                      },
                      sizes: { folderTitleHeight: '28px', numberInputMinWidth: '7ch' },
                    }}
                  />
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

/** Alt-drag to resize the specimen plate; letterboxes gracefully otherwise. */
function ResizableStage({ children }: React.PropsWithChildren) {
  const [canStartResize, setCanStartResize] = useState(false);

  return (
    <div
      className="atelier-stage__canvas"
      onPointerMove={(event) => setCanStartResize(event.altKey)}
      onPointerLeave={() => setCanStartResize(false)}
    >
      <div className="atelier-stage__resize" data-resizable={canStartResize ? 'true' : undefined}>
        {children}
      </div>
    </div>
  );
}

/** Split a shader name so the last word is emphasised (e.g. "Fluted Glass"). */
function splitName(name: string): [string, string | null] {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return [name, null];
  const accent = parts.pop() as string;
  return [parts.join(' '), accent];
}

export function CopyLinkButton({
  currentParams,
  shaderDef,
  className,
}: {
  currentParams: Record<string, unknown>;
  shaderDef: ShaderDef;
  className?: string;
}) {
  return (
    <CopyButton
      getText={() => {
        const href = typeof window !== 'undefined' ? window.location.href : '';
        return createShaderUrl(currentParams, shaderDef.params, href);
      }}
      className={className}
    >
      copy link
    </CopyButton>
  );
}
