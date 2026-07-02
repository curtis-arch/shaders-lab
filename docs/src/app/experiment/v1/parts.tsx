'use client';

import type { ReactNode } from 'react';
import type { ParamDef, ParamOption, ShaderDef } from '@/shader-defs/shader-def-types';
import { hslToHex } from '@/helpers/color-utils';
import { CopyButton } from '@/components/copy-button';

/* ── value formatting ──────────────────────────────────────────────────── */

const fmt = (value: unknown): string => {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? String(value) : String(parseFloat(value.toFixed(2)));
  }
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  if (typeof value === 'string') return value;
  return String(value);
};

/* ── Spec grid ─────────────────────────────────────────────────────────── */

type SpecItem = { key: string; label: string; isColor?: boolean };

// Curated, human-ordered specimen readout (not every raw prop).
const SPEC_ITEMS: SpecItem[] = [
  { key: 'shape', label: 'grid shape' },
  { key: 'distortionShape', label: 'distortion' },
  { key: 'size', label: 'grid size' },
  { key: 'angle', label: 'grid angle' },
  { key: 'distortion', label: 'distort. amt' },
  { key: 'shift', label: 'shift' },
  { key: 'stretch', label: 'stretch' },
  { key: 'blur', label: 'blur' },
  { key: 'edges', label: 'edges' },
  { key: 'shadows', label: 'shadows' },
  { key: 'highlights', label: 'highlights' },
  { key: 'margin', label: 'margin' },
  { key: 'grainMixer', label: 'grain mix' },
  { key: 'grainOverlay', label: 'grain overlay' },
  { key: 'scale', label: 'scale' },
  { key: 'fit', label: 'fit' },
];

const COLOR_ITEMS: SpecItem[] = [
  { key: 'colorBack', label: 'color · back', isColor: true },
  { key: 'colorShadow', label: 'color · shadow', isColor: true },
  { key: 'colorHighlight', label: 'color · highlight', isColor: true },
];

function SpecRow({ item, value }: { item: SpecItem; value: unknown }) {
  let display: ReactNode;
  if (item.isColor && typeof value === 'string') {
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
      <span className="atelier-spec__key">{item.label}</span>
      <span className="atelier-spec__leader" aria-hidden />
      <span className="atelier-spec__val">{display}</span>
    </div>
  );
}

export function SpecGrid({ currentParams }: { currentParams: Record<string, unknown> }) {
  const items = [...SPEC_ITEMS.filter((i) => currentParams[i.key] !== undefined), ...COLOR_ITEMS];
  return (
    <div className="atelier-spec">
      {items.map((item) => (
        <SpecRow key={item.key} item={item} value={currentParams[item.key]} />
      ))}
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

export function buildCode(shaderDef: ShaderDef, currentParams: Record<string, unknown>): string {
  const componentName = shaderDef.name.replace(/ /g, '');
  const hasImage = shaderDef.params.some((p) => p.name === 'image');
  const attrs = Object.entries(currentParams)
    .filter(([key, value]) => {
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
  height={720}${hasImage ? `\n  image="/flowers.webp"` : ''}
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
