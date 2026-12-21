import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Prisma } from '../../generated/prisma/client';

export const LEGACY_DATA_DIR = path.resolve(__dirname, '../../legacy-data/data');
export const LEGACY_PRIVATE_DIR = path.resolve(__dirname, '../../legacy-data/private');

export function loadJson<T = any>(file: string, dir: string = LEGACY_DATA_DIR): T {
  return JSON.parse(readFileSync(path.join(dir, file), 'utf8')) as T;
}

/** VersionedCollection<T> -> T[] */
export function collectionItems<T = any>(file: string): T[] {
  const doc = loadJson<{ items?: T[] }>(file);
  return doc.items ?? [];
}

/** VersionedSingleton<T> -> T (unwraps .data when present) */
export function singletonData<T = any>(file: string): T {
  const doc = loadJson<any>(file);
  return (doc.data ?? doc) as T;
}

export const str = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : v == null ? fallback : String(v);

export const strOrNull = (v: unknown): string | null =>
  typeof v === 'string' && v.length > 0 ? v : null;

export const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

export const intOrNull = (v: unknown): number | null => {
  const n = num(v);
  return n == null ? null : Math.trunc(n);
};

export const bool = (v: unknown, fallback = false): boolean =>
  typeof v === 'boolean' ? v : fallback;

export const arr = <T = any>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export const strArr = (v: unknown): string[] =>
  arr<unknown>(v).filter((x): x is string => typeof x === 'string');

export const jsonArr = (v: unknown): Prisma.InputJsonValue[] =>
  Array.isArray(v) ? (v as Prisma.InputJsonValue[]) : [];

/** For nullable Json? columns: Prisma.DbNull for missing, value otherwise. */
export const jsonOrDbNull = (v: unknown): Prisma.InputJsonValue | typeof Prisma.DbNull =>
  v == null ? Prisma.DbNull : (v as Prisma.InputJsonValue);

export const dateOrNull = (v: unknown): Date | null => {
  if (typeof v !== 'string' || !v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
