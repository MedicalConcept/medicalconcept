import type { NextRequest } from 'next/server';
import { z } from 'zod';

/** Removes control characters, keeping newlines. */
export const stripCtl = (v: string) =>
  Array.from(v)
    .filter((c) => {
      const n = c.codePointAt(0)!;
      return n === 10 || (n >= 32 && n !== 127);
    })
    .join('');

/** Single-line text field. */
export const cleanText = (max: number, min = 0) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .transform((v) => stripCtl(v).replace(/\n/g, ' ').trim());

/** Multiline text field: keeps newlines, strips the rest. */
export const cleanMessage = (max: number, min = 0) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .transform((v) => stripCtl(v).trim());

/**
 * Best-effort in-memory rate limiter (per public IP). Loopback/private
 * addresses are exempt: Next dev injects x-forwarded-for for localhost, which
 * would put every request in one bucket.
 */
export function createRateLimiter(max = 5, windowMs = 10 * 60 * 1000) {
  const hits = new Map<string, number[]>();
  return (req: NextRequest): boolean => {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
    if (
      !ip ||
      /^127\.|::1|::ffff:127\.|^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^169\.254\.|^localhost$/i.test(ip)
    ) {
      return false;
    }
    const now = Date.now();
    const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    const limited = list.length >= max;
    if (!limited) list.push(now);
    hits.set(ip, list);
    return limited;
  };
}
