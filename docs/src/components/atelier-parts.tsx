'use client';

import type { ReactNode } from 'react';
import type { ParamDef, ParamOption, ShaderDef } from '@/shader-defs/shader-def-types';
import { commonParams } from '@/shader-defs/common-param-def';
import { hslToHex } from '@/helpers/color-utils';
import { CopyButton } from './copy-button';

/*
 * Shared atelier presentational parts used by the real shader-detail pages.
 * Mirrors the approved /experiment/v1 spec-sheet vocabulary, but generalised
 * to any shader (the V1 versions were tuned to Fluted Glass only).
 */

/* ── value formatting ──────────────────────────────────────────────────── */

const fmt = (value: unknown): string => {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? String(value) : String(parseFloat(value.toFixed(2)));
  }
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  if (typeof value === 'string') return value;
  return String(value);
};

// "colorHighlight" → "color · highlight", "distortionShape" → "distortion shape"
const humanizeKey = (key: string): string =>
  key
    .replace(/^color([A-Z])/, 'color·$1')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace('·', ' · ')
    .toLowerCase();

/* ── Specimen readout — generic dotted-leader spec grid ─────────────────── */

const isColorString = (v: unknown): v is string =>
  typeof v === 'string' && /^(#|rgb|hsl)/i.test(v.trim());

export function SpecReadout({
  shaderDef,
  currentParams,
}: {
  shaderDef: ShaderDef;
  currentParams: Record<string, unknown>;
}) {
  const commonNames = new Set(Object.keys(commonParams));
  const defByName = new Map(shaderDef.params.map((p) => [p.name, p] as const));

  const entries = Object.entries(currentParams).filter(([key, value]) => {
    if (key === 'image') return false;
    if (typeof value === 'function') return false;
    if (value === undefined || value === null) return false;
    // arrays / objects (e.g. multi-stop color arrays) don't fit a one-line
    // readout — they're covered by the props table below
    if (typeof value === 'object') return false;
    // only surface params the shader actually documents
    if (!defByName.has(key)) return false;
    return true;
  });

  const isColor = (key: string, value: unknown) =>
    Boolean(defByName.get(key)?.isColor) || isColorString(value);

  const scalars = entries.filter(([key, value]) => !isColor(key, value) && !commonNames.has(key));
  const commons = entries.filter(([key, value]) => !isColor(key, value) && commonNames.has(key));
  const colors = entries.filter(([key, value]) => isColor(key, value));

  const ordered = [...scalars, ...commons, ...colors];

  return (
    <div className="atelier-spec">
      {ordered.map(([key, value]) => (
        <SpecRow key={key} label={humanizeKey(key)} value={value} color={isColor(key, value)} />
      ))}
    </div>
  );
}

function SpecRow({ label, value, color }: { label: string; value: unknown; color: boolean }) {
  let display: ReactNode;
  if (color && typeof value === 'string') {
    let hex = value;
    try {
      hex = hslToHex(value);
    } catch {
      /* keep raw */
    }
    display = (
      <>
        <span className="atelier-spec__swatch" style={{ background: value }} />
        {hex.toUpperCase()}
      </>
    );
  } else {
    display = fmt(value);
  }

  return (
    <div className="atelier-spec__row">
      <span className="atelier-spec__key">{label}</span>
      <span className="atelier-spec__leader" aria-hidden />
      <span className="atelier-spec__val">{display}</span>
    </div>
  );
}

/* ── Props table ───────────────────────────────────────────────────────── */

function ValuesCell({ param }: { param: ParamDef }) {
  if (param.options && param.options.length > 0) {
    if (typeof param.options[0] === 'string') {
      return (
        <span>
          {(param.options as string[]).map((option, i) => (
            <span key={option}>
              {i > 0 && <span className="atelier-table__sep"> | </span>}
              <code>{param.type === 'enum' ? `"${option}"` : option}</code>
            </span>
          ))}
        </span>
      );
    }
    return (
      <span>
        {(param.options as ParamOption[]).map((option) => (
          <div key={option.name}>
            <code>{param.type === 'enum' ? `"${option.name}"` : option.name}</code>
            <span className="atelier-table__sep"> — </span>
            {option.description}
          </div>
        ))}
      </span>
    );
  }
  if (param.min !== undefined && param.max !== undefined) {
    return (
      <span>
        <code>{param.min}</code>
        <span className="atelier-table__sep"> → </span>
        <code>{param.max}</code>
        {param.step === 1 && ' (int)'}
      </span>
    );
  }
  if (param.isColor) return <span>Hex, RGB, or HSL</span>;
  if (param.name === 'image') return <span>Image object or URL</span>;
  return <span className="atelier-table__sep">—</span>;
}

export function PropsTable({ params }: { params: ParamDef[] }) {
  return (
    <div className="atelier-table-wrap custom-scrollbar">
      <table className="atelier-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Type</th>
            <th>Values</th>
          </tr>
        </thead>
        <tbody>
          {params.map((param) => (
            <tr key={param.name}>
              <td className="atelier-table__name">{param.name}</td>
              <td className="atelier-table__desc">{param.description}</td>
              <td className="atelier-table__type">
                <code>{param.type}</code>
              </td>
              <td className="atelier-table__val">
                <ValuesCell param={param} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Code block ────────────────────────────────────────────────────────── */

const formatJsxAttribute = (key: string, value: unknown): string => {
  if (value === true) return key;
  if (value === false) return `${key}={false}`;
  if (typeof value === 'string') return `${key}="${value}"`;
  if (typeof value === 'number') {
    const n = Number.isInteger(value) ? value : parseFloat(value.toFixed(2));
    return `${key}={${n}}`;
  }
  if (Array.isArray(value)) return `${key}={[${value.map((v) => JSON.stringify(v)).join(', ')}]}`;
  return `${key}={${JSON.stringify(value)}}`;
};

export function buildCode(
  shaderDef: ShaderDef,
  currentParams: Record<string, unknown>,
  codeSampleImageName?: string
): string {
  const componentName =
    shaderDef.name === 'Halftone CMYK' ? 'HalftoneCmyk' : shaderDef.name.replace(/ /g, '');
  const hasImage = shaderDef.params.some((p) => p.name === 'image');
  const image = codeSampleImageName ? `/${codeSampleImageName}` : '/flowers.webp';
  const attrs = Object.entries(currentParams)
    .filter(([key, value]) => {
      if (key === 'image') return false;
      if (typeof value === 'function') return false;
      if (['offsetX', 'offsetY', 'rotation'].includes(key) && value === 0) return false;
      if (key === 'scale' && value === 1) return false;
      return true;
    })
    .map(([key, value]) => {
      const isColor = shaderDef.params.find((p) => p.name === key && p.isColor);
      if (!isColor) return formatJsxAttribute(key, value);
      if (typeof value === 'string') return formatJsxAttribute(key, hslToHex(value));
      if (Array.isArray(value)) return formatJsxAttribute(key, value.map((v) => hslToHex(v as string)));
      return formatJsxAttribute(key, value);
    })
    .join('\n  ');

  return `import { ${componentName} } from '@colabby-lab/shaders-react';

<${componentName}
  width={1280}
  height={720}${hasImage ? `\n  image="${image}"` : ''}
  ${attrs}
/>`;
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <div className="atelier-code">
      <div className="atelier-code__bar">
        <span>react · @colabby-lab/shaders-react</span>
        <CopyButton className="atelier-code__copy" getText={() => code}>
          copy
        </CopyButton>
      </div>
      <pre className="custom-scrollbar">{code}</pre>
    </div>
  );
}
