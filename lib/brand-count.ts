/**
 * Stored texts write `{brandCount}` where the number of brands goes ("Nos {brandCount} marques"),
 * so adding or hiding a brand updates them all. A value that is only the placeholder becomes a number.
 */
const PLACEHOLDER = '{brandCount}';

export function fillBrandCount<T>(value: T, count: number): T {
  if (typeof value === 'string') {
    return (value === PLACEHOLDER ? count : value.replaceAll(PLACEHOLDER, String(count))) as T;
  }
  if (Array.isArray(value)) return value.map((item) => fillBrandCount(item, count)) as T;
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fillBrandCount(item, count)])) as T;
  }
  return value;
}
