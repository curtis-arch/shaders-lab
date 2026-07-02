'use client';

import { hexToHsl, hslToHex } from '@/helpers/color-utils';
import styles from './gallery.module.css';

/**
 * Instrument-panel control primitives for the /experiment/v2 gallery layout.
 * These are thin, presentational wrappers that read/write the same Leva param
 * object used by the baseline Fluted Glass page, so all downstream behavior
 * (URL query-param sharing, presets, reset) keeps working unchanged.
 */

export function Field({ label, code, children }: React.PropsWithChildren<{ label: string; code?: string }>) {
  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex items-baseline justify-between gap-8">
        <span className={`${styles.mono} text-[11px] tracking-[0.04em] lowercase`} style={{ color: 'var(--ink)' }}>
          {label}
        </span>
        {code !== undefined && (
          <span className={`${styles.mono} text-[11px] tabular-nums`} style={{ color: 'var(--ink-3)' }}>
            {code}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  const display = Number.isInteger(step) ? Math.round(value).toString() : value.toFixed(2);
  return (
    <Field label={label} code={display}>
      <input
        className={styles.range}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </Field>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <Field label={label}>
      <div className={styles.seg} role="group" aria-label={label}>
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            aria-pressed={opt === value}
            className={`${styles.segBtn} ${opt === value ? styles.segActive : ''}`}
            onClick={() => onChange(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </Field>
  );
}

export function Swatch({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string; // hsla string
  onChange: (hsla: string) => void;
}) {
  let hex = '#000000';
  try {
    const full = hslToHex(value);
    hex = full.length > 7 ? full.slice(0, 7) : full;
  } catch {
    /* keep fallback */
  }
  return (
    <Field label={label} code={hex.toUpperCase()}>
      <label className={styles.swatch} style={{ backgroundColor: hex, display: 'block' }}>
        <input
          className={styles.swatchInput}
          type="color"
          value={hex}
          aria-label={label}
          onChange={(e) => {
            try {
              onChange(hexToHsl(e.target.value));
            } catch {
              /* ignore invalid */
            }
          }}
        />
      </label>
    </Field>
  );
}

/** Backdrop selector: transparent / white / black — colorBack carries alpha. */
export function Backdrop({ value, onChange }: { value: string; onChange: (hsla: string) => void }) {
  const options: { key: string; hsla: string; swatchClass?: string; style?: React.CSSProperties }[] = [
    { key: 'clear', hsla: 'hsla(0, 0%, 0%, 0)', swatchClass: styles.checker },
    { key: 'paper', hsla: 'hsla(0, 0%, 100%, 1)', style: { backgroundColor: '#ffffff' } },
    { key: 'ink', hsla: 'hsla(0, 0%, 0%, 1)', style: { backgroundColor: '#000000' } },
  ];
  const active = (() => {
    const match = /hsla?\(\s*\d+,\s*\d+%,\s*(\d+)%,\s*([\d.]+)/.exec(value);
    if (!match) return 'clear';
    const l = Number(match[1]);
    const a = Number(match[2]);
    if (a === 0) return 'clear';
    return l > 50 ? 'paper' : 'ink';
  })();
  return (
    <Field label="backdrop" code={active}>
      <div className="flex gap-8">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            aria-label={`backdrop ${o.key}`}
            aria-pressed={active === o.key}
            className={`${styles.swatch} ${o.swatchClass ?? ''}`}
            style={{ ...o.style, outline: active === o.key ? '2px solid var(--ink)' : undefined, outlineOffset: 2 }}
            onClick={() => onChange(o.hsla)}
          />
        ))}
      </div>
    </Field>
  );
}
