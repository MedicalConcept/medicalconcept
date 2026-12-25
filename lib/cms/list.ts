/** Page sizes. The second one is the default, and is left out of the address. */
const TABLE_SIZES = [10, 25, 50, 100];
/** Fill every row of a grid of 2 or 3 columns. No size may be in both lists: it tells which one is used. */
export const GRID_SIZES = [12, 24, 48, 96];
export const sizesLike = (perPage: number) => (GRID_SIZES.includes(perPage) ? GRID_SIZES : TABLE_SIZES);

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
/** The filters in use, by name in the address. Empty ones are left out. */
export type ListFilters = Record<string, string | undefined>;

/** Reads a list's address. Anything unexpected falls back to the first page of the default size. */
export async function readList(searchParams: SearchParams, sizes = TABLE_SIZES) {
  const params = await searchParams;
  const text = (name: string) => (typeof params[name] === 'string' ? params[name].trim().slice(0, 80) : '');
  const perPage = sizes.find((size) => String(size) === text('parPage')) ?? sizes[1];
  /** A page past the end becomes the last one, for example after archiving its only row. */
  const pageOf = (total: number) => {
    const page = Math.min(Math.max(1, Math.ceil(total / perPage)), Math.max(1, Math.trunc(Number(text('page'))) || 1));
    return { page, skip: (page - 1) * perPage, take: perPage };
  };
  return { text, perPage, pageOf };
}

export function listHref(path: string, filters: ListFilters, perPage: number, page = 1) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) if (value) params.set(name, value);
  if (perPage !== sizesLike(perPage)[1]) params.set('parPage', String(perPage));
  if (page > 1) params.set('page', String(page));
  return params.size ? `${path}?${params}` : path;
}
