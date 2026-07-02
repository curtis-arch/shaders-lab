'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { HomeShaderConfig, homeThumbnails } from './home-thumbnails';
import { AtelierTopbar } from '@/components/atelier-topbar';

/*
 * Homepage — the Collab.ly Lab Shader Atelier index.
 *
 * A working catalogue of every WebGL specimen, not a marketing page: numbered
 * category sections, mounted specimen plates with live hover previews, and a
 * quick-nav. Opening any card leads to the full spec sheet where parameters can
 * be tuned live and shared. Same atelier system as the detail pages.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export default function Home() {
  const total = homeThumbnails.reduce((sum, c) => sum + c.shaders.length, 0);
  const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  // running specimen number across all categories
  let running = 0;

  return (
    <div className="atelier">
      <div className="atelier-shell">
        <header className="atelier-masthead">
          <span className="atelier-masthead__mark">
            <span className="atelier-masthead__dot" />
            <Link href="/">Collab.ly Lab</Link>
            <span>· Shader Atelier</span>
          </span>
          <span className="atelier-masthead__meta">Index / {total} Specimens</span>
        </header>

        <AtelierTopbar label="Shader Atelier — Index" meta={`${total} specimens`} showAt={240} />

        <section className="atelier-titlebar">
          <div className="atelier-titlebar__lead">
            <div className="atelier-eyebrow">Component Library · WebGL</div>
            <h1 className="atelier-title">
              Shader <em>Atelier</em>
            </h1>
            <p className="atelier-lede">
              A working index of Collab.ly Lab’s WebGL shaders. Open any specimen to tune its
              parameters live, copy a shareable link, or lift the React snippet.
            </p>
          </div>
          <div className="atelier-titlebar__meta">
            <div>
              COLLAB.LY <b>LAB</b>
            </div>
            <div>
              CATALOGUE <b>№ 01</b>
            </div>
          </div>
        </section>

        <div className="atelier-stats">
          <span>
            Specimens <b>{total}</b>
          </span>
          <span>
            Categories <b>{homeThumbnails.length}</b>
          </span>
          <span>
            Runtime <b>WebGL</b>
          </span>
          <span>
            Package <b>@colabby-lab/shaders-react</b>
          </span>
        </div>

        <nav className="atelier-nav" aria-label="Shader categories">
          {homeThumbnails.map((category) => (
            <a key={category.name} href={`#${slug(category.name)}`}>
              {category.name}
            </a>
          ))}
        </nav>

        <main className="atelier-index">
          {homeThumbnails.map((category, ci) => (
            <section key={category.name} id={slug(category.name)} className="atelier-index__section">
              <div className="atelier-index__head">
                <span className="atelier-index__num">{pad(ci + 1)}</span>
                <h2 className="atelier-index__title">{category.name}</h2>
                <span className="atelier-index__count">{category.shaders.length} specimens</span>
              </div>
              <div className="atelier-cardgrid">
                {category.shaders.map((shader) => {
                  running += 1;
                  return <ShaderCard key={shader.name} index={running} {...shader} />;
                })}
              </div>
            </section>
          ))}
        </main>

        <footer className="atelier-colophon">
          <span>Collab.ly Lab · Shader Atelier</span>
          <span>{total} Specimens · WebGL Runtime</span>
        </footer>
      </div>
    </div>
  );
}

function ShaderCard({
  index,
  name,
  image,
  url,
  pixelated,
  shaderConfig,
  ShaderComponent,
  alwaysLivePreview,
}: HomeShaderConfig & { index: number }) {
  const [shaderVisibility, setShaderVisibility] = useState<'hidden' | 'visible' | 'fading-out'>(
    'hidden'
  );

  return (
    <Link href={url} className="atelier-card">
      <div
        className="atelier-card__plate"
        data-pixelated={pixelated ? 'true' : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') setShaderVisibility('visible');
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'touch') setShaderVisibility('fading-out');
        }}
        {...(alwaysLivePreview && {
          style: { background: `${shaderConfig.colorBack ?? 'black'} url(${image.src}) center/cover` },
        })}
      >
        <span className="atelier-card__crop atelier-card__crop--tl" />
        <span className="atelier-card__crop atelier-card__crop--br" />

        {alwaysLivePreview ? (
          <ShaderComponent
            className="atelier-card__media"
            {...shaderConfig}
            speed={0}
            worldWidth={400}
            worldHeight={300}
            fit="contain"
          />
        ) : (
          <Image
            className="atelier-card__media"
            src={image}
            alt={`Preview of ${name}`}
            unoptimized
            priority
          />
        )}

        {shaderVisibility !== 'hidden' && shaderConfig.speed !== 0 && (
          <ShaderComponent
            className="atelier-card__media"
            style={{
              opacity: shaderVisibility === 'fading-out' ? 0 : 1,
              filter: shaderVisibility === 'fading-out' ? 'blur(4px)' : 'none',
              transitionProperty: 'opacity, filter',
              transitionDuration: '100ms',
              transitionTimingFunction: 'ease-out',
            }}
            {...shaderConfig}
            worldWidth={400}
            worldHeight={300}
            fit="contain"
            onTransitionEnd={() => {
              if (shaderVisibility === 'fading-out') setShaderVisibility('hidden');
            }}
          />
        )}
      </div>

      <div className="atelier-card__foot">
        <span className="atelier-card__index">№ {pad(index)}</span>
        <span className="atelier-card__name">{name}</span>
        <span className="atelier-card__arrow" aria-hidden>
          ↗
        </span>
      </div>
    </Link>
  );
}
