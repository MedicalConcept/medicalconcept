import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// Also used by scripts/admin-user.ts, so this file must not import 'server-only'.

/** OWASP setting for scrypt: 32 MB and three passes for every guess. */
const COST = { N: 2 ** 15, r: 8, p: 3 };
const KEY_LENGTH = 32;

export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;

const COMMON = ['medicalconcept', 'motdepasse', 'password', 'azerty', 'qwerty', '123456'];

function derive(password: string, salt: Buffer, { N, r, p }: typeof COST) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password.normalize('NFKC'), salt, KEY_LENGTH, { N, r, p, maxmem: 256 * N * r }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

/** The settings are stored with the hash, so they can be raised later. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return ['scrypt', COST.N, COST.r, COST.p, salt.toString('base64url'), key.toString('base64url')].join('$');
}

let decoy: Promise<string> | undefined;

/** Pass `null` for an unknown account: the answer then takes as long as for a real one. */
export async function verifyPassword(password: string, stored: string | null) {
  decoy ??= hashPassword(randomBytes(16).toString('hex'));
  const [scheme, N, r, p, salt, key] = (stored ?? (await decoy)).split('$');
  if (scheme !== 'scrypt' || !salt || !key) return false;
  const expected = Buffer.from(key, 'base64url');
  const actual = await derive(password, Buffer.from(salt, 'base64url'), { N: Number(N), r: Number(r), p: Number(p) });
  return actual.length === expected.length && timingSafeEqual(actual, expected) && stored !== null;
}

export type PasswordProblem = 'tooShort' | 'tooLong' | 'tooCommon';

export function passwordProblem(password: string, username: string): PasswordProblem | null {
  if (password.length < PASSWORD_MIN) return 'tooShort';
  if (password.length > PASSWORD_MAX) return 'tooLong';
  const plain = password.toLowerCase().replace(/[\s._-]/g, '');
  if (new Set(plain).size < 5 || [...COMMON, username.toLowerCase()].some((word) => plain.includes(word))) return 'tooCommon';
  return null;
}

export const temporaryPassword = () => randomBytes(15).toString('base64url');
