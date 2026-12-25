export const PER_PAGE_OPTIONS = [10, 25, 50, 100];
const DEFAULT_PER_PAGE = 25;

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
/** The filters in use, by name in the address. Empty ones are left out. */
export type ListFilters = Record<string, string | undefined>;

/** Reads a list's address. Anything unexpected falls back to the first page of the default size. */
export async function readList(searchParams: SearchParams) {
  const params = await searchParams;
  const text = (name: string) => (typeof params[name] === 'string' ? params[name].trim().slice(0, 80) : '');
  const perPage = PER_PAGE_OPTIONS.find((size) => String(size) === text('parPage')) ?? DEFAULT_PER_PAGE;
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
  if (perPage !== DEFAULT_PER_PAGE) params.set('parPage', String(perPage));
  if (page > 1) params.set('page', String(page));
  return params.size ? `${path}?${params}` : path;
}
