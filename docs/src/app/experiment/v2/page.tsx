'use client';

import { FlutedGlass, flutedGlassPresets } from '@colabby-lab/shaders-react';
import { useControls, button, folder, Leva } from 'leva';
import { GlassGridShape, GlassGridShapes, GlassDistortionShape, GlassDistortionShapes } from '@colabby-lab/shaders';
import { ShaderFit } from '@colabby-lab/shaders';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';

import { setParamsSafe, useResetLevaParams } from '@/helpers/use-reset-leva-params';
import { usePresetHighlight } from '@/helpers/use-preset-highlight';
import { cleanUpLevaParams } from '@/helpers/clean-up-leva-params';
import { levaImageButton } from '@/helpers/leva-image-button';
import { toHsla, hslToHex } from '@/helpers/color-utils';
import { useUrlParams } from '@/helpers/use-url-params';
import { createShaderUrl } from '@/helpers/url-serializer';
import { flutedGlassDef } from '@/shader-defs/fluted-glass-def';
import { commonParams } from '@/shader-defs/common-param-def';
import { CopyButton } from '@/components/copy-button';

import styles from './gallery.module.css';
import { Slider, Segmented, Swatch, Backdrop } from './parts';

const { worldWidth, worldHeight, ...defaults } = flutedGlassPresets[0].params;

const imageFiles = [
  '0018.webp',
  '001.webp',
  '002.webp',
  '003.webp',
  '004.webp',
  '005.webp',
  '006.webp',
  '007.webp',
  '008.webp',
  '009.webp',
  '0010.webp',
  '0011.webp',
  '0012.webp',
  '0013.webp',
  '0014.webp',
  '0015.webp',
  '0016.webp',
  '0017.webp',
] as const;

const gridShapes = Object.keys(GlassGridShapes) as GlassGridShape[];
const distortionShapes = Object.keys(GlassDistortionShapes) as GlassDistortionShape[];

// ---- code sample generation (kept faithful to the library's public API) ----
const fmt = (key: string, value: unknown): string => {
  if (value === true) return key;
  if (value === false) return `${key}={false}`;
  if (typeof value === 'string') return `${key}="${value}"`;
  if (typeof value === 'number') return `${key}={${Number.isInteger(value) ? value : parseFloat(value.toFixed(2))}}`;
  return `${key}={${JSON.stringify(value)}}`;
};

const buildCode = (params: Record<string, unknown>): string => {
  const props = Object.entries(params)
    .filter(([key, value]) => {
      if (['offsetX', 'offsetY', 'rotation'].includes(key) && value === 0) return false;
      if (key === 'scale' && value === 1) return false;
      return true;
    })
    .map(([key, value]) => {
      const isColor = flutedGlassDef.params.find((p) => p.name === key && p.isColor);
      if (isColor && typeof value === 'string') return fmt(key, hslToHex(value));
      return fmt(key, value);
    })
    .join('\n  ');

  return `import { FlutedGlass } from '@colabby-lab/shaders-react';\n\n<FlutedGlass\n  width={1280}\n  height={720}\n  image="/flowers.webp"\n  ${props}\n/>`;
};

const commonPropNames = Object.keys(commonParams);
const shaderParams = flutedGlassDef.params.filter((p) => !commonPropNames.includes(p.name) && p.name !== 'image');

const Gallery = () => {
  const [imageIdx, setImageIdx] = useState(0);
  const [image, setImage] = useState<HTMLImageElement | string>('/images/image-filters/0018.webp');

  useEffect(() => {
    const name = imageFiles[imageIdx];
    const img = new Image();
    img.src = `/images/image-filters/${name}`;
    img.onload = () => setImage(img);
  }, [imageIdx]);

  const advancePlate = useCallback(() => {
    setImageIdx((prev) => (prev + 1) % imageFiles.length);
  }, []);

  const setImageWithoutStatus = useCallback((img?: HTMLImageElement) => {
    setImage(img ?? '');
    setImageIdx(0);
  }, []);

  // Same Leva store as the baseline page — guarantees identical param keys,
  // preset behavior, reset, and URL query-param sharing. The panel itself is
  // intentionally not rendered; the instrument modules below drive it directly.
  const [params, setParams] = useControls(() => {
    const presets = Object.fromEntries(
      flutedGlassPresets.map(({ name, params: { worldWidth, worldHeight, ...preset } }) => [
        name,
        button(() => setParamsSafe(params, setParams, preset)),
      ])
    );
    return {
      colorBack: { value: toHsla(defaults.colorBack), order: 100 },
      colorShadow: { value: toHsla(defaults.colorShadow), order: 101 },
      colorHighlight: { value: toHsla(defaults.colorHighlight), order: 102 },
      size: { value: defaults.size, min: 0.01, max: 1, step: 0.01, order: 210 },
      shadows: { value: defaults.shadows, min: 0, max: 1, order: 200 },
      highlights: { value: defaults.highlights, min: 0, max: 1, order: 201 },
      shape: { value: defaults.shape, options: gridShapes, order: 211 },
      angle: { value: defaults.angle, min: 0, max: 180, order: 212 },
      distortionShape: { value: defaults.distortionShape, options: distortionShapes, order: 213 },
      distortion: { value: defaults.distortion, min: 0, max: 1, order: 214 },
      shift: { value: defaults.shift, min: -1, max: 1, order: 215 },
      stretch: { value: defaults.stretch, min: 0, max: 1, order: 216 },
      blur: { value: defaults.blur, min: 0, max: 1, order: 220 },
      edges: { value: defaults.edges, min: 0, max: 1, order: 221 },
      margin: { value: defaults.margin, min: 0, max: 0.5, order: 500 },
      grainMixer: { value: defaults.grainMixer, min: 0, max: 1, order: 550 },
      grainOverlay: { value: defaults.grainOverlay, min: 0, max: 1, order: 551 },
      scale: { value: defaults.scale, min: 0.5, max: 4, order: 600 },
      fit: { value: defaults.fit, options: ['contain', 'cover'] as ShaderFit[], order: 604 },

      Image: folder({ 'Upload image': levaImageButton(setImageWithoutStatus) }, { order: 0 }),
      Presets: folder(presets, { order: -1 }),
    };
  });

  useResetLevaParams(params, setParams, defaults);
  useUrlParams(params, setParams, flutedGlassDef);
  usePresetHighlight(flutedGlassPresets, params);
  cleanUpLevaParams(params);

  const setP = useCallback(
    (patch: Record<string, unknown>) => setParamsSafe(params, setParams, patch),
    [params, setParams]
  );

  // Which preset (if any) matches the current params — for the exhibit plates.
  const activePreset = (() => {
    for (const preset of flutedGlassPresets) {
      const { worldWidth: _w, worldHeight: _h, ...p } = preset.params as Record<string, unknown>;
      const match = Object.entries(p).every(([k, v]) => {
        if (!(k in params)) return true;
        const cur = (params as Record<string, unknown>)[k];
        if (typeof v === 'number' && typeof cur === 'number') return Math.abs(v - cur) < 1e-6;
        if (flutedGlassDef.params.find((d) => d.name === k && d.isColor) && typeof cur === 'string' && typeof v === 'string') {
          try {
            return toHsla(v) === toHsla(cur) || v === cur;
          } catch {
            return v === cur;
          }
        }
        return v === cur;
      });
      if (match) return preset.name;
    }
    return null;
  })();

  // Leva's value object; folder/button entries are pruned at runtime.
  const p = params as any;
  const currentPlate = String(imageIdx + 1).padStart(2, '0');

  return (
    <div className={styles.root}>
      {/* Leva store powers the params but its default panel is suppressed;
          the instrument modules below are the only visible controls. */}
      <Leva hidden />
      <div className="mx-auto box-content max-w-1280 px-20 pb-96 sm:px-32 md:px-48">
        {/* ---- catalog masthead ---- */}
        <header className="flex items-center justify-between border-b py-18" style={{ borderColor: 'var(--hairline-2)' }}>
          <Link
            href="/"
            className={`${styles.mono} text-[12px] tracking-[0.18em] uppercase transition-opacity hover:opacity-60`}
            style={{ color: 'var(--ink)' }}
          >
            ← Collab.ly Lab
          </Link>
          <span className={`${styles.mono} text-[11px] tracking-[0.2em] uppercase`} style={{ color: 'var(--ink-3)' }}>
            Experiment · V2 · Exhibition
          </span>
        </header>

        {/* ---- hero exhibit (first viewport) ---- */}
        <section className="grid grid-cols-1 gap-32 pt-32 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-40 lg:pt-48">
          {/* plate / caption rail */}
          <div className={`${styles.reveal} flex flex-col`} style={{ animationDelay: '0.05s' }}>
            <div className={`${styles.mono} text-[11px] tracking-[0.22em] uppercase`} style={{ color: 'var(--ink-3)' }}>
              Plate No. 07 — Image Filter
            </div>
            <h1
              className={`${styles.mono} mt-14 text-[40px] leading-[0.98] tracking-[-0.01em] uppercase sm:text-[52px]`}
              style={{ color: 'var(--ink)', fontWeight: 700 }}
            >
              Fluted
              <br />
              Glass
            </h1>
            <div className={`${styles.rule} mt-20 mb-20`} />
            <p className={`${styles.serif} max-w-[42ch] text-[16px] leading-[1.55]`} style={{ color: 'var(--ink-2)' }}>
              A ribbed refraction filter. Light is sliced into vertical channels, each bending the image
              through its own small lens — a study in clarity and obscurity, rendered live in a WebGL
              fragment shader.
            </p>

            <dl className={`${styles.mono} mt-24 grid grid-cols-2 gap-y-12 text-[11px] uppercase tracking-[0.06em]`}>
              {[
                ['Medium', 'GLSL · WebGL'],
                ['Package', 'shaders-react'],
                ['Component', 'FlutedGlass'],
                ['Exhibit', activePreset ?? 'custom'],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-3">
                  <dt style={{ color: 'var(--ink-3)' }}>{k}</dt>
                  <dd style={{ color: 'var(--ink)' }}>{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-28 flex flex-wrap gap-10">
              <CopyButton
                className={styles.textBtn}
                getText={() =>
                  createShaderUrl(
                    params as Record<string, unknown>,
                    flutedGlassDef.params,
                    typeof window !== 'undefined' ? window.location.href : ''
                  )
                }
              >
                copy link ↗
              </CopyButton>
              <button type="button" className={styles.textBtn} onClick={advancePlate}>
                next plate →
              </button>
            </div>
          </div>

          {/* the exhibit stage */}
          <div className={`${styles.reveal}`} style={{ animationDelay: '0.15s' }}>
            <figure className={styles.stage}>
              {/* top annotation strip */}
              <figcaption
                className={`${styles.mono} flex items-center justify-between border-b px-16 py-10 text-[10.5px] tracking-[0.14em] uppercase`}
                style={{ borderColor: 'var(--hairline)', color: 'var(--ink-3)' }}
              >
                <span>Fig. 07 — Fluted Glass</span>
                <span>
                  Plate {currentPlate}/{String(imageFiles.length).padStart(2, '0')} · fit:{p.fit}
                </span>
              </figcaption>

              <div
                className={styles.stageCanvas}
                onClick={advancePlate}
                style={{ aspectRatio: '16 / 10', minHeight: '46vh' }}
                title="Click to advance the sample plate"
              >
                <span className={`${styles.reg} ${styles.regTL}`} />
                <span className={`${styles.reg} ${styles.regTR}`} />
                <span className={`${styles.reg} ${styles.regBL}`} />
                <span className={`${styles.reg} ${styles.regBR}`} />
                <FlutedGlass {...params} image={image} />
              </div>

              {/* bottom annotation strip */}
              <div
                className={`${styles.mono} flex items-center justify-between border-t px-16 py-10 text-[10.5px] tracking-[0.14em] uppercase`}
                style={{ borderColor: 'var(--hairline)', color: 'var(--ink-3)' }}
              >
                <span>distortion {Number(p.distortion).toFixed(2)} · size {Number(p.size).toFixed(2)}</span>
                <span>shape · {p.shape}</span>
              </div>
            </figure>
            <p className={`${styles.mono} mt-12 text-[10.5px] tracking-[0.06em] uppercase`} style={{ color: 'var(--ink-3)' }}>
              ↑ Alt-drag any edge to resize · click the plate to cycle the sample image
            </p>
          </div>
        </section>

        {/* ---- exhibits / presets ---- */}
        <section className="pt-64">
          <SectionHead index="i" title="Exhibits" note="calibrated configurations" />
          <div className="mt-20 grid grid-cols-2 gap-12 sm:grid-cols-4">
            {flutedGlassPresets.map((preset, i) => {
              const { worldWidth: _w, worldHeight: _h, ...presetParams } = preset.params as Record<string, unknown>;
              const active = activePreset === preset.name;
              return (
                <button
                  key={preset.name}
                  type="button"
                  className={`${styles.plate} ${active ? styles.plateActive : ''}`}
                  onClick={() => setP(presetParams)}
                >
                  <div className={`${styles.mono} text-[10px] tracking-[0.16em] uppercase`} style={{ opacity: 0.6 }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div className={`${styles.mono} mt-8 text-[14px] tracking-[0.02em] lowercase`}>{preset.name}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ---- instrument panel ---- */}
        <section className="pt-64">
          <SectionHead index="ii" title="Instrument" note="live parameters" />
          <div className="mt-20 grid grid-cols-1 gap-16 md:grid-cols-2 xl:grid-cols-4">
            <Module title="Optics">
              <Segmented
                label="distortion shape"
                value={p.distortionShape}
                options={distortionShapes}
                onChange={(v) => setP({ distortionShape: v })}
              />
              <Slider label="distortion" value={p.distortion} min={0} max={1} onChange={(v) => setP({ distortion: v })} />
              <Slider label="edges" value={p.edges} min={0} max={1} onChange={(v) => setP({ edges: v })} />
              <Slider label="blur" value={p.blur} min={0} max={1} onChange={(v) => setP({ blur: v })} />
            </Module>

            <Module title="Grid & Weave">
              <Segmented label="grid shape" value={p.shape} options={gridShapes} onChange={(v) => setP({ shape: v })} />
              <Slider label="size" value={p.size} min={0.01} max={1} onChange={(v) => setP({ size: v })} />
              <Slider label="angle" value={p.angle} min={0} max={180} step={1} onChange={(v) => setP({ angle: v })} />
              <Slider label="shift" value={p.shift} min={-1} max={1} onChange={(v) => setP({ shift: v })} />
              <Slider label="stretch" value={p.stretch} min={0} max={1} onChange={(v) => setP({ stretch: v })} />
            </Module>

            <Module title="Surface">
              <Slider label="shadows" value={p.shadows} min={0} max={1} onChange={(v) => setP({ shadows: v })} />
              <Slider label="highlights" value={p.highlights} min={0} max={1} onChange={(v) => setP({ highlights: v })} />
              <div className="flex gap-16">
                <Swatch label="shadow" value={p.colorShadow} onChange={(v) => setP({ colorShadow: v })} />
                <Swatch label="highlight" value={p.colorHighlight} onChange={(v) => setP({ colorHighlight: v })} />
              </div>
              <Backdrop value={p.colorBack} onChange={(v) => setP({ colorBack: v })} />
            </Module>

            <Module title="Grain & Frame">
              <Slider label="grain mixer" value={p.grainMixer} min={0} max={1} onChange={(v) => setP({ grainMixer: v })} />
              <Slider label="grain overlay" value={p.grainOverlay} min={0} max={1} onChange={(v) => setP({ grainOverlay: v })} />
              <Slider label="margin" value={p.margin} min={0} max={0.5} onChange={(v) => setP({ margin: v })} />
              <Slider label="scale" value={p.scale} min={0.5} max={4} onChange={(v) => setP({ scale: v })} />
              <Segmented label="fit" value={p.fit} options={['contain', 'cover'] as const} onChange={(v) => setP({ fit: v })} />
            </Module>
          </div>
        </section>

        {/* ---- technical spec ---- */}
        <section className="pt-64">
          <SectionHead index="iii" title="Specification" note="shader parameters" />
          <div className="mt-20 overflow-x-auto" style={{ border: '1px solid var(--hairline)' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Range</th>
                  <th style={{ width: '45%' }}>Description</th>
                </tr>
              </thead>
              <tbody>
                {shaderParams.map((param) => (
                  <tr key={param.name}>
                    <td>{param.name}</td>
                    <td>{param.type}</td>
                    <td>
                      {param.options
                        ? (param.options as string[]).join(' · ')
                        : param.min !== undefined && param.max !== undefined
                          ? `${param.min} – ${param.max}`
                          : param.isColor
                            ? 'hex / rgb / hsl'
                            : '—'}
                    </td>
                    <td style={{ fontFamily: 'var(--serif)', fontSize: '13.5px' }}>{param.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ---- code ---- */}
        <section className="pt-64">
          <SectionHead
            index="iv"
            title="Reference"
            note="current configuration"
            action={
              <CopyButton className={styles.textBtn} getText={() => buildCode(params as Record<string, unknown>)}>
                copy code
              </CopyButton>
            }
          />
          <pre className={`${styles.code} mt-20`}>{buildCode(params as Record<string, unknown>)}</pre>
        </section>

        {/* ---- colophon ---- */}
        <footer
          className={`${styles.mono} mt-64 flex flex-col gap-6 border-t pt-24 text-[10.5px] tracking-[0.14em] uppercase sm:flex-row sm:justify-between`}
          style={{ borderColor: 'var(--hairline-2)', color: 'var(--ink-3)' }}
        >
          <span>Collab.ly Lab · Shader Exhibition</span>
          <span>Prototype route · /experiment/v2</span>
        </footer>
      </div>
    </div>
  );
};

function SectionHead({
  index,
  title,
  note,
  action,
}: {
  index: string;
  title: string;
  note: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-16 border-b pb-12" style={{ borderColor: 'var(--hairline-2)' }}>
      <div className="flex items-baseline gap-14">
        <span className={`${styles.mono} text-[11px] tracking-[0.16em] uppercase`} style={{ color: 'var(--ink-3)' }}>
          {index}
        </span>
        <h2 className={`${styles.mono} text-[22px] tracking-[0.02em] lowercase`} style={{ color: 'var(--ink)' }}>
          {title}
        </h2>
        <span className={`${styles.serif} hidden text-[14px] italic sm:inline`} style={{ color: 'var(--ink-3)' }}>
          {note}
        </span>
      </div>
      {action}
    </div>
  );
}

function Module({ title, children }: React.PropsWithChildren<{ title: string }>) {
  return (
    <div className={styles.module}>
      <div className={styles.moduleHead}>
        <span className={`${styles.mono} text-[11px] tracking-[0.16em] uppercase`} style={{ color: 'var(--ink)' }}>
          {title}
        </span>
        <span className={`${styles.mono} text-[10px]`} style={{ color: 'var(--ink-3)' }}>
          ◇
        </span>
      </div>
      <div className="flex flex-col px-14 py-8">{children}</div>
    </div>
  );
}

export default Gallery;
