'use client';

import { useEffect, useMemo, useRef } from 'react';
import { createParser, useQueryStates } from 'nuqs';
import {
  deserializeParamValue,
  deserializeParams,
  getSerializableShaderParams,
  isSerializableValue,
  serializeParamValue,
  type SerializableValue,
} from './url-serializer';
import { setParamsSafe } from './use-reset-leva-params';
import type { ParamDef, ShaderDef } from '../shader-defs/shader-def-types';

const arraysEqual = (a: SerializableValue[], b: SerializableValue[]): boolean =>
  a.length === b.length && a.every((item, index) => item === b[index]);

const valuesEqual = (a: SerializableValue | null, b: SerializableValue | null): boolean => {
  if (a === null || b === null) {
    return a === b;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    return arraysEqual(a, b);
  }

  return a === b;
};

const createParamParser = (def: ParamDef) =>
  createParser<SerializableValue>({
    parse(value) {
      try {
        return deserializeParamValue(value, def);
      } catch {
        return null;
      }
    },
    serialize(value) {
      return serializeParamValue(value, def);
    },
    eq(a, b) {
      return valuesEqual(a, b);
    },
  });

const hasQueryValues = (queryParams: Record<string, SerializableValue | null>): boolean =>
  Object.values(queryParams).some((value) => value !== null);

const pickPresentQueryParams = (
  queryParams: Record<string, SerializableValue | null>
): Record<string, SerializableValue> =>
  Object.fromEntries(Object.entries(queryParams).filter((entry): entry is [string, SerializableValue] => entry[1] !== null));

const getChangedParams = (
  nextParams: Record<string, SerializableValue | null>,
  queryParams: Record<string, SerializableValue | null>
) =>
  Object.fromEntries(
    Object.entries(nextParams).filter(([key, value]) => !valuesEqual(value, queryParams[key] ?? null))
  ) as Record<string, SerializableValue | null>;

const queryValuesMatchCurrentParams = (
  currentParams: Record<string, SerializableValue | null>,
  queryParams: Record<string, SerializableValue | null>
): boolean =>
  Object.entries(queryParams).every(([key, value]) => value === null || valuesEqual(currentParams[key] ?? null, value));

export const useUrlParams = (
  params: any,
  setParams: any,
  shaderDef: ShaderDef,
  setColors?: (colors: string[]) => void,
  colors?: string[]
) => {
  const paramsRef = useRef(params);
  const colorsRef = useRef(colors);
  const skippedInitialSyncRef = useRef(false);
  const isHydratingQueryRef = useRef(false);
  const lastAppliedColorQueryRef = useRef<string | null>(null);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    colorsRef.current = colors;
  }, [colors]);

  const parsers = useMemo(
    () => Object.fromEntries(shaderDef.params.map((param) => [param.name, createParamParser(param)])),
    [shaderDef.params]
  );

  const [queryParams, setQueryParams] = useQueryStates(parsers, {
    history: 'replace',
    shallow: true,
  });

  useEffect(() => {
    const hashContent = window.location.hash.slice(1); // Remove #

    if (!hashContent) {
      return;
    }

    let urlParams;
    try {
      urlParams = deserializeParams(hashContent, shaderDef.params);
    } catch (error) {
      console.warn('Failed to parse URL parameters:', error);
    }

    if (!urlParams || Object.keys(urlParams).length === 0) {
      return;
    }

    if (setColors) {
      const colorArrayParam = shaderDef.params.find((param) => param.type === 'string[]' && param.isColor);
      if (colorArrayParam && urlParams[colorArrayParam.name]) {
        const colorsValue = urlParams[colorArrayParam.name];
        const colorsArray = Array.isArray(colorsValue) ? colorsValue : [colorsValue];
        setColors(colorsArray as string[]);
      }
    }

    setParamsSafe(params, setParams, urlParams);

    // Clear hash from URL
    const url = new URL(window.location.href);
    url.hash = '';
    window.history.replaceState({}, '', url.toString());
  }, [params, setParams, setColors, shaderDef]);

  useEffect(() => {
    const urlParams = pickPresentQueryParams(queryParams);

    if (Object.keys(urlParams).length === 0) {
      return;
    }

    isHydratingQueryRef.current = true;

    if (setColors) {
      const colorArrayParam = shaderDef.params.find((param) => param.type === 'string[]' && param.isColor);
      if (colorArrayParam && isSerializableValue(urlParams[colorArrayParam.name])) {
        const colorsValue = urlParams[colorArrayParam.name];
        const colorsArray = Array.isArray(colorsValue) ? colorsValue : [colorsValue];
        const nextColors = colorsArray.map(String);
        const nextColorsKey = nextColors.join('\u0000');
        if (nextColorsKey !== lastAppliedColorQueryRef.current && !arraysEqual(nextColors, colorsRef.current ?? [])) {
          lastAppliedColorQueryRef.current = nextColorsKey;
          colorsRef.current = nextColors;
          setColors(nextColors);
        }
      }
    }

    const changedLevaParams = Object.fromEntries(
      Object.entries(urlParams).filter(([key, value]) => {
        if (!(key in paramsRef.current)) {
          return false;
        }
        return !valuesEqual(value, paramsRef.current[key]);
      })
    );

    if (Object.keys(changedLevaParams).length > 0) {
      paramsRef.current = { ...paramsRef.current, ...changedLevaParams };
      setParamsSafe(paramsRef.current, setParams, changedLevaParams);
    }
  }, [queryParams, setParams, setColors, shaderDef.params]);

  useEffect(() => {
    const currentParams = colors ? { ...params, colors } : params;
    const nextParams = getSerializableShaderParams(currentParams, shaderDef.params);

    if (!skippedInitialSyncRef.current) {
      skippedInitialSyncRef.current = true;
      if (hasQueryValues(queryParams)) {
        return;
      }
    }

    if (isHydratingQueryRef.current) {
      if (queryValuesMatchCurrentParams(nextParams, queryParams)) {
        isHydratingQueryRef.current = false;
      }
      return;
    }

    const changedParams = getChangedParams(nextParams, queryParams);
    if (Object.keys(changedParams).length > 0) {
      setQueryParams(changedParams);
    }
  }, [colors, params, queryParams, setQueryParams, shaderDef.params]);
};
