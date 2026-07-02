import { hslToHex, hexToHsl } from './color-utils';
import type { ParamDef } from '../shader-defs/shader-def-types';

export type SerializableValue = string | number | boolean | string[] | number[];

export const isSerializableValue = (value: unknown): value is SerializableValue => {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return true;
  }

  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((item) => typeof item === 'string' || typeof item === 'number');
};

export const serializeParamValue = (value: SerializableValue, paramDef: ParamDef): string => {
  const isColor = paramDef.isColor;

  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }

  if (typeof value === 'number') {
    return value.toString();
  }

  if (typeof value === 'string') {
    return isColor ? hslToHex(value).slice(1) : value;
  }

  return value
    .map((v) => {
      const str = String(v);
      return isColor ? hslToHex(str).slice(1) : str;
    })
    .join(',');
};

export const deserializeParamValue = (str: string, def: ParamDef): SerializableValue => {
  if (def.type === 'boolean') {
    return str === 'true';
  }

  if (def.type === 'number') {
    return Number(str);
  }

  if (def.type === 'string[]') {
    const items = str.includes(',') ? str.split(',') : [str];
    if (def.isColor) {
      return items.map((s) => hexToHsl(s.startsWith('#') ? s : `#${s}`));
    }
    return items;
  }

  if (def.type === 'number[]') {
    const items = str.includes(',') ? str.split(',') : [str];
    return items.map((s) => Number(s));
  }

  if (def.type === 'string' && def.isColor) {
    return hexToHsl(str.startsWith('#') ? str : `#${str}`);
  }

  return str;
};

export const getSerializableShaderParams = (
  params: Record<string, unknown>,
  paramDefs: ParamDef[]
): Record<string, SerializableValue | null> =>
  Object.fromEntries(
    paramDefs.map((def) => {
      const value = params[def.name];
      return [def.name, isSerializableValue(value) ? value : null];
    })
  );

export const createShaderUrl = (params: Record<string, unknown>, paramDefs: ParamDef[], href: string): string => {
  const url = new URL(href);
  url.hash = '';

  for (const def of paramDefs) {
    const value = params[def.name];
    if (!isSerializableValue(value)) {
      url.searchParams.delete(def.name);
      continue;
    }

    url.searchParams.set(def.name, serializeParamValue(value, def));
  }

  return url.toString();
};

export const serializeParams = (params: Record<string, SerializableValue>, paramDefs: ParamDef[]): string => {
  const parts = Object.entries(params).map(([key, value]) => {
    const paramDef = paramDefs.find((def) => def.name === key);
    if (!paramDef) {
      throw new Error(`Parameter definition not found: ${key}`);
    }
    return `${key}=${serializeParamValue(value, paramDef)}`;
  });

  return parts.join('&');
};

export const deserializeParams = (serialized: string, paramDefs: ParamDef[]): Record<string, SerializableValue> =>
  serialized.split('&').reduce(
    (result, pair) => {
      const separatorIndex = pair.indexOf('=');
      if (separatorIndex === -1) {
        throw new Error(`Invalid parameter pair: ${pair}`);
      }
      const key = pair.slice(0, separatorIndex);
      const str = pair.slice(separatorIndex + 1);
      const paramDef = paramDefs.find((def) => def.name === key);
      if (!paramDef) {
        throw new Error(`Parameter definition not found: ${key}`);
      }
      result[key] = deserializeParamValue(str, paramDef);

      return result;
    },
    {} as Record<string, SerializableValue>
  );
