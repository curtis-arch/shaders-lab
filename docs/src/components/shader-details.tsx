'use client';

import type { ReactNode } from 'react';
import { ShaderDef } from '../shader-defs/shader-def-types';
import { commonParams } from '@/shader-defs/common-param-def';
import { SpecReadout, PropsTable, CodeBlock, buildCode } from './atelier-parts';

/*
 * ShaderDetails — the atelier spec-sheet body for a shader detail page.
 *
 * Numbered sections flow beneath the workspace: a description and a live
 * specimen readout share a row, then the reference snippet and prop tables
 * span the full width. Same information as before, in the atelier system.
 */

export function ShaderDetails({
  shaderDef,
  currentParams,
  notes,
  codeSampleImageName,
}: {
  shaderDef: ShaderDef;
  currentParams: Record<string, unknown>;
  notes?: ReactNode;
  codeSampleImageName?: string;
}) {
  const code = buildCode(shaderDef, currentParams, codeSampleImageName);

  const commonPropNames = Object.keys(commonParams);
  const shaderProps = shaderDef.params.filter((p) => !commonPropNames.includes(p.name));
  const commonProps = shaderDef.params.filter((p) => commonPropNames.includes(p.name));

  return (
    <div className="atelier-sheet">
      <div className="atelier-sheet__grid">
        <section className="atelier-section">
          <div className="atelier-section__head">
            <span className="atelier-section__num">01</span>
            <h2 className="atelier-section__title">Description</h2>
          </div>
          {shaderDef.description && <p className="atelier-prose">{shaderDef.description}</p>}
          {notes && <p className="atelier-prose">{notes}</p>}
        </section>

        <section className="atelier-section">
          <div className="atelier-section__head">
            <span className="atelier-section__num">02</span>
            <h2 className="atelier-section__title-mono">Specimen Readout</h2>
          </div>
          <SpecReadout shaderDef={shaderDef} currentParams={currentParams} />
        </section>

        <section className="atelier-section atelier-sheet__span">
          <div className="atelier-section__head">
            <span className="atelier-section__num">03</span>
            <h2 className="atelier-section__title-mono">Reference</h2>
          </div>
          <CodeBlock code={code} />
        </section>

        <section className="atelier-section atelier-sheet__span">
          <div className="atelier-section__head">
            <span className="atelier-section__num">04</span>
            <h2 className="atelier-section__title">Shader Props</h2>
          </div>
          <PropsTable params={shaderProps} />
        </section>

        <section className="atelier-section atelier-sheet__span">
          <div className="atelier-section__head">
            <span className="atelier-section__num">05</span>
            <h2 className="atelier-section__title">Common Props</h2>
          </div>
          <PropsTable params={commonProps} />
        </section>
      </div>
    </div>
  );
}
