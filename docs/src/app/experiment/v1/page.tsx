'use client';

/*
 * /experiment/v1 — Fluted Glass, "Atelier Spec Sheet" direction (V1).
 *
 * A prototype detail page for review. It reuses the real FlutedGlass shader,
 * the real Leva control graph, the shader definition, and the baseline
 * query-param sharing behavior (useUrlParams) — only the presentation is new.
 */

import { FlutedGlass, flutedGlassPresets } from '@colabby-lab/shaders-react';
import { useControls, folder, Leva } from 'leva';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { setParamsSafe, useResetLevaParams } from '@/helpers/use-reset-leva-params';
import { cleanUpLevaParams } from '@/helpers/clean-up-leva-params';
import { levaImageButton } from '@/helpers/leva-image-button';
import { toHsla } from '@/helpers/color-utils';
import { createShaderUrl } from '@/helpers/url-serializer';
import { useUrlParams } from '@/helpers/use-url-params';
import {
  GlassGridShape,
  GlassGridShapes,
  GlassDistortionShape,
  GlassDistortionShapes,
  ShaderFit,
} from '@colabby-lab/shaders';
import { flutedGlassDef } from '@/shader-defs/fluted-glass-def';
import { commonParams } from '@/shader-defs/common-param-def';
import { CopyButton } from '@/components/copy-button';
import { AtelierTopbar } from '@/components/atelier-topbar';
import { SpecGrid, PropsTable, CodeBlock, buildCode } from './parts';

const { worldWidth, worldHeight, ...defaults } = flutedGlassPresets[0].params;

const imageFiles = [
  '001.webp', '002.webp', '003.webp', '004.webp', '005.webp', '006.webp',
  '007.webp', '008.webp', '009.webp', '0010.webp', '0011.webp', '0012.webp',
  '0013.webp', '0014.webp', '0015.webp', '0016.webp', '0017.webp', '0018.webp',
] as const;

// Keys used to decide which preset chip is "active" (colors excluded — the
// currentParams store colors as hsla while presets store hex).
const PRESET_MATCH_KEYS = [
  'size', 'shadows', 'highlights', 'shape', 'angle', 'distortionShape',
  'distortion', 'shift', 'stretch', 'blur', 'edges', 'margin',
  'grainMixer', 'grainOverlay', 'scale', 'fit',
] as const;

const roundish = (v: unknown) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);

const matchesPreset = (
  current: Record<string, unknown>,
  preset: Record<string, unknown>
): boolean => PRESET_MATCH_KEYS.every((k) => roundish(current[k]) === roundish(preset[k]));

const FlutedGlassExperimentV1 = () => {
  const [imageIdx, setImageIdx] = useState(-1);
  const [image, setImage] = useState<HTMLImageElement | string>('/images/image-filters/0018.webp');

  useEffect(() => {
    if (imageIdx >= 0) {
      const name = imageFiles[imageIdx];
      const img = new Image();
      img.src = `/images/image-filters/${name}`;
      img.onload = () => setImage(img);
    }
  }, [imageIdx]);

  const cycleImage = useCallback(() => {
    setImageIdx((prev) => (prev + 1) % imageFiles.length);
  }, []);

  const setImageWithoutStatus = useCallback((img?: HTMLImageElement) => {
    setImage(img ?? '');
    setImageIdx(-1);
  }, []);

  const [params, setParams] = useControls(() => ({
    colorBack: { value: toHsla(defaults.colorBack), order: 100 },
    colorShadow: { value: toHsla(defaults.colorShadow), order: 101 },
    colorHighlight: { value: toHsla(defaults.colorHighlight), order: 102 },
    size: { value: defaults.size, min: 0.01, max: 1, step: 0.01, order: 210 },
    shadows: { value: defaults.shadows, min: 0, max: 1, order: 200 },
    highlights: { value: defaults.highlights, min: 0, max: 1, order: 201 },
    shape: { value: defaults.shape, options: Object.keys(GlassGridShapes) as GlassGridShape[], order: 211 },
    angle: { value: defaults.angle, min: 0, max: 180, order: 212 },
    distortionShape: {
      value: defaults.distortionShape,
      options: Object.keys(GlassDistortionShapes) as GlassDistortionShape[],
      order: 213,
    },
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
  }));

  // Reset to defaults on mount so Leva doesn't carry values across shaders.
  useResetLevaParams(params, setParams, defaults);
  // Baseline query-param sharing — preserved.
  useUrlParams(params, setParams, flutedGlassDef);
  cleanUpLevaParams(params);

  const applyPreset = useCallback(
    (preset: Record<string, unknown>) => {
      const { worldWidth: _w, worldHeight: _h, ...rest } = preset;
      setParamsSafe(params, setParams, rest);
    },
    [params, setParams]
  );

  const activePresetName = useMemo(() => {
    const found = flutedGlassPresets.find((p) => matchesPreset(params, p.params));
    return found?.name ?? null;
  }, [params]);

  const code = useMemo(() => buildCode(flutedGlassDef, params), [params]);

  const commonPropNames = Object.keys(commonParams);
  const shaderProps = flutedGlassDef.params.filter((p) => !commonPropNames.includes(p.name));
  const commonProps = flutedGlassDef.params.filter((p) => commonPropNames.includes(p.name));

  return (
    <div className="atelier">
      {/* Sticky compact header — the masthead/titlebar distilled */}
      <AtelierTopbar
        label="Fluted Glass"
        meta="Ref FG-016"
        showAt={220}
        actions={
          <CopyButton
            className="atelier-copylink atelier-copylink--sm"
            getText={() => {
              const href = typeof window !== 'undefined' ? window.location.href : '';
              return createShaderUrl(params, flutedGlassDef.params, href);
            }}
          >
            copy link
          </CopyButton>
        }
      />
      <div className="atelier-shell">
        {/* Masthead */}
        <header className="atelier-masthead">
          <span className="atelier-masthead__mark">
            <span className="atelier-masthead__dot" />
            <a href="/">Collab.ly Lab</a>
            <span>· Shader Atelier</span>
          </span>
          <span className="atelier-masthead__meta">Specimen № 07 / Optical Filters</span>
        </header>

        {/* Title line */}
        <section className="atelier-titlebar">
          <div>
            <div className="atelier-eyebrow">Optical Filter — Fluted Glass</div>
            <h1 className="atelier-title">
              Fluted <em>Glass</em>
            </h1>
            <p className="atelier-lede" style={{ marginTop: 18 }}>
              Ribbed refraction that splits an image into streaked channels — a study in clarity
              and obscurity.
            </p>
          </div>
          <div className="atelier-titlebar__meta">
            <div>
              REF <b>FG-016</b>
            </div>
            <div>
              PLATE <b>16 / 9</b>
            </div>
            <div>
              RUNTIME <b>WebGL</b>
            </div>
            <CopyLink params={params} />
          </div>
        </section>

        {/* Workspace — live specimen (left) + control console (right), both in view */}
        <div className="atelier-workspace">
          <div className="atelier-workspace__stage">
            {/* Specimen plate — first-viewport signal */}
            <section className="atelier-stage">
              <span className="atelier-stage__index">Fig. 01 — Live Specimen</span>
              <span className="atelier-stage__crop atelier-stage__crop--tl" />
              <span className="atelier-stage__crop atelier-stage__crop--tr" />
              <span className="atelier-stage__crop atelier-stage__crop--bl" />
              <span className="atelier-stage__crop atelier-stage__crop--br" />
              <div className="atelier-stage__canvas">
                <FlutedGlass onClick={cycleImage} {...params} image={image} />
              </div>
            </section>
            <div className="atelier-caption">
              <span>
                <span className="atelier-caption__tick">↳ </span>
                Alt-drag an edge to resize the plate ·{' '}
                <button type="button" onClick={cycleImage}>
                  cycle sample plate
                </button>
              </span>
              <span className="atelier-caption__tick">
                {activePresetName ? `PRESET · ${activePresetName.toUpperCase()}` : 'PRESET · CUSTOM'}
              </span>
            </div>
          </div>

          {/* Control console — sticky right rail, scrolls internally to stay in view */}
          <aside className="atelier-console">
            <div className="atelier-console__bar">
              <span>Control Console</span>
              <span>Live</span>
            </div>
            <div className="atelier-console__scroll">
              <div className="atelier-presets">
                {flutedGlassPresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    className="atelier-preset"
                    data-active={activePresetName === preset.name}
                    onClick={() => applyPreset(preset.params)}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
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
        </div>

        {/* Body — spec sheet, full width */}
        <div className="atelier-body">
          {/* 01 — Description */}
          <section className="atelier-section">
            <div className="atelier-section__head">
              <span className="atelier-section__num">01</span>
              <h2 className="atelier-section__title">Description</h2>
            </div>
            <p className="atelier-prose">{flutedGlassDef.description}</p>
            <p className="atelier-prose">
              The effect samples the source plate through a repeating distortion grid. Adjust the
              grid geometry, refraction depth, and grain to move between a legible pane and a fully
              abstracted surface.
            </p>
          </section>

          {/* 02 — Specimen readout */}
          <section className="atelier-section">
            <div className="atelier-section__head">
              <span className="atelier-section__num">02</span>
              <h2 className="atelier-section__title-mono">Specimen Readout</h2>
            </div>
            <SpecGrid currentParams={params} />
          </section>

          {/* 03 — Reference implementation */}
          <section className="atelier-section">
            <div className="atelier-section__head">
              <span className="atelier-section__num">03</span>
              <h2 className="atelier-section__title-mono">Reference</h2>
            </div>
            <CodeBlock code={code} />
          </section>

          {/* 04 — Shader props */}
          <section className="atelier-section">
            <div className="atelier-section__head">
              <span className="atelier-section__num">04</span>
              <h2 className="atelier-section__title">Shader Props</h2>
            </div>
            <PropsTable params={shaderProps} />
          </section>

          {/* 05 — Common props */}
          <section className="atelier-section">
            <div className="atelier-section__head">
              <span className="atelier-section__num">05</span>
              <h2 className="atelier-section__title">Common Props</h2>
            </div>
            <PropsTable params={commonProps} />
          </section>
        </div>

        <footer className="atelier-colophon">
          <span>Collab.ly Lab · Shader Atelier</span>
          <span>Design Direction V1 — Atelier Spec Sheet</span>
        </footer>
      </div>
    </div>
  );
};

function CopyLink({ params }: { params: Record<string, unknown> }) {
  return (
    <CopyButton
      className="atelier-copylink"
      getText={() => {
        const href = typeof window !== 'undefined' ? window.location.href : '';
        return createShaderUrl(params, flutedGlassDef.params, href);
      }}
    >
      copy link
    </CopyButton>
  );
}

export default FlutedGlassExperimentV1;
