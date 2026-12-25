import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import { audit } from '@/lib/auth/request';
import { checkUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { newFilename, removeStored, storeFile } from './files';
import { oneOf, readForm, type FormState } from './form';
import { BROCHURE_MAX_MB } from './upload-rules';
import { isOwnRequest, readUpload } from './uploads';

export const BROCHURES_PATH = '/espace/brochures';

export type BrochureLocale = 'fr' | 'en';

const withNames = { brand: { select: { name: true } }, product: { select: { nameFr: true } } } satisfies Prisma.BrochureInclude;
export type Brochure = Prisma.BrochureGetPayload<{ include: typeof withNames }>;
export const BROCHURE_NAMES = withNames;

/**
 * The brochures that answer a request, the wanted language first, and all the others.
 * `device` is what the contact form stored: a product name or a brand name.
 */
export async function brochuresFor(device: string | null, locale: BrochureLocale) {
  const { brand, brochure, product } = getPrisma();
  const name = { equals: device?.trim() ?? '', mode: 'insensitive' as const };
  const [all, asked, askedBrand] = await Promise.all([
    brochure.findMany({ include: withNames, orderBy: [{ label: 'asc' }, { locale: 'desc' }] }),
    name.equals ? product.findFirst({ where: { OR: [{ nameFr: name }, { nameEn: name }] }, select: { id: true, brandId: true } }) : null,
    name.equals ? brand.findFirst({ where: { name }, select: { id: true } }) : null,
  ]);
  const isAnswer = ({ brandId, productId }: Brochure) =>
    asked ? productId === asked.id || (brandId === asked.brandId && !productId) : brandId === askedBrand?.id;
  const matches = all
    .filter(isAnswer)
    .sort((a, b) => Number(b.locale === locale) - Number(a.locale === locale) || Number(Boolean(b.productId)) - Number(Boolean(a.productId)));
  return { matches, others: all.filter((item) => !matches.includes(item)) };
}

/** What a brochure can be about: a whole brand or one product, in the order of the menus. */
export async function brochureSubjects() {
  const brands = await getPrisma().brand.findMany({
    orderBy: { order: 'asc' }, select: { id: true, name: true, products: { orderBy: [{ order: 'asc' }, { nameFr: 'asc' }], select: { id: true, nameFr: true } } },
  });
  return Object.fromEntries(brands.flatMap(({ id, name, products }) => [
    [`brand:${id}`, `${name} – ${t.brochures.wholeBrand}`],
    ...products.map((product) => [`product:${product.id}`, `${name} – ${product.nameFr}`]),
  ])) as Record<string, string>;
}

/** Adds a brochure, or changes the one given. The file is only required for a new one. */
export async function saveBrochure(request: Request, id?: string): Promise<FormState> {
  if (!isOwnRequest(request)) return { status: 'forbidden' };
  const user = await checkUser('admin');
  if (typeof user === 'string') return { status: user };

  const invalid = (errors: Record<string, string>): FormState => ({ status: 'invalid', errors });
  const form = await readUpload(request, BROCHURE_MAX_MB);
  if (typeof form === 'string') return invalid({ file: t.form.errors[form].replace('{max}', String(BROCHURE_MAX_MB)) });

  const subjects = await brochureSubjects();
  const { values, errors: found } = readForm(form, {
    label: { max: 120 }, subject: { max: 200, check: oneOf(subjects) }, locale: { max: 5, check: oneOf(t.requests.languages) },
  });
  const errors: Record<string, string> = { ...found };
  const file = form.get('file');
  const content = file instanceof File && file.size ? Buffer.from(await file.arrayBuffer()) : null;
  if (!content && !id) errors.file = t.form.errors.fileMissing;
  if (content && !content.subarray(0, 5).equals(Buffer.from('%PDF-'))) errors.file = t.form.errors.notPdf;
  if (Object.keys(errors).length) return invalid(errors);

  const { brochure, product } = getPrisma();
  const [kind, subject] = values.subject.split(':');
  const filename = content && newFilename(`${values.label} ${values.locale}`, 'pdf');
  try {
    const stored = id ? await brochure.findUnique({ where: { id } }) : null;
    if (id && !stored) return { status: 'failed' };
    const data = {
      label: values.label, locale: values.locale,
      ...(kind === 'brand'
        ? { brandId: subject, productId: null }
        : { brandId: (await product.findUniqueOrThrow({ where: { id: subject }, select: { brandId: true } })).brandId, productId: subject }),
    };
    if (stored && !content && Object.entries(data).every(([name, value]) => stored[name as keyof typeof data] === value)) return { status: 'unchanged' };

    if (content && filename) await storeFile('brochures', filename, content);
    const saved = { ...data, ...(content && filename && { filename, sizeBytes: content.length }) };
    try {
      const row = stored
        ? await brochure.update({ where: { id: stored.id }, data: saved })
        : await brochure.create({ data: { ...data, filename: filename!, sizeBytes: content!.length } });
      if (stored && filename) await removeStored('brochures', stored.filename);
      await audit({
        username: user.username, entity: 'brochure', entityId: row.id, details: `${row.label} (${row.locale.toUpperCase()})`,
        action: !stored ? 'BROCHURE_CREATE' : filename ? 'BROCHURE_REPLACE' : 'BROCHURE_EDIT',
      });
    } catch (error) {
      const inUse = filename && (await brochure.count({ where: { filename } }).catch(() => 1));
      if (filename && !inUse) await removeStored('brochures', filename);
      throw error;
    }
  } catch (error) {
    console.error('Brochure not saved:', error);
    return { status: 'failed' };
  }
  return { status: 'saved' };
}
