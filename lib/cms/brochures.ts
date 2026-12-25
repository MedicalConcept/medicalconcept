import 'server-only';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { getPrisma } from '@/lib/db';

export type BrochureLocale = 'fr' | 'en';
export interface Brochure {
  id: string;
  label: string;
  locale: BrochureLocale;
  brandId: string;
  /** Empty when the brochure covers the whole brand. */
  productIds: string[];
  file: string;
}

const brochure = (id: string, label: string, locale: BrochureLocale, brandId: string, productIds: string[], file: string): Brochure =>
  ({ id, label, locale, brandId, productIds, file });

/** The PDFs are private: they are never in `public`, only served by app/api/brochures to signed-in administrators. */
const BROCHURES = [
  brochure('hcr1002-fr', 'HCR 1002', 'fr', 'humantecar', ['humantecar-hcr1002'], 'HumanTecar/HCR1002_FR.pdf'),
  brochure('hcr1002-en', 'HCR 1002', 'en', 'humantecar', ['humantecar-hcr1002'], 'HumanTecar/HCR1002_EN.pdf'),
  brochure('inbody-970s-en', 'InBody 970S', 'en', 'inbody', ['inbody-970s'], 'InBody/InBody970S_EN.pdf'),
  brochure('inbody-770s-fr', 'InBody 770S', 'fr', 'inbody', ['inbody-770s'], 'InBody/InBody770S_FR.pdf'),
  brochure('inbody-770s-en', 'InBody 770S', 'en', 'inbody', ['inbody-770s'], 'InBody/InBody770S_EN.pdf'),
  brochure('inbody-580-fr', 'InBody 580', 'fr', 'inbody', ['inbody-580'], 'InBody/InBody580_FR.pdf'),
  brochure('inbody-580-en', 'InBody 580', 'en', 'inbody', ['inbody-580'], 'InBody/InBody580_EN.pdf'),
  brochure('inbody-380-fr', 'InBody 380', 'fr', 'inbody', ['inbody-380'], 'InBody/InBody380_FR.pdf'),
  brochure('inbody-380-en', 'InBody 380', 'en', 'inbody', ['inbody-380'], 'InBody/InBody380_EN.pdf'),
  brochure('inbody-270s-fr', 'InBody 270S', 'fr', 'inbody', ['inbody-270s'], 'InBody/InBody270S_FR.pdf'),
  brochure('inbody-270s-en', 'InBody 270S', 'en', 'inbody', ['inbody-270s'], 'InBody/InBody270S_EN.pdf'),
  brochure('ingrip-en', 'InGrip', 'en', 'inbody', ['inbody-ingrip'], 'InBody/InGrip_EN.pdf'),
  // The models sold are still to be confirmed, so every candidate is offered.
  brochure('bpbio750-mc-en', 'Tensiomètre BPBIO750 (version Medical Concept)', 'en', 'inbody', ['inbody-tensiometre'], 'InBody/BPBIO750_EN_MedicalConcept.pdf'),
  brochure('bpbio750-en', 'Tensiomètre BPBIO750', 'en', 'inbody', ['inbody-tensiometre'], 'InBody/BPBIO750_EN.pdf'),
  brochure('bpbio320-en', 'Tensiomètre BPBIO320', 'en', 'inbody', ['inbody-tensiometre'], 'InBody/BPBIO320_EN.pdf'),
  brochure('bsm170-en', 'Stadiomètre BSM170', 'en', 'inbody', ['inbody-stadiometre'], 'InBody/BSM170_EN.pdf'),
  brochure('bsm230-en', 'Stadiomètre BSM230', 'en', 'inbody', ['inbody-stadiometre'], 'InBody/BSM230.pdf'),
  brochure('bsm370-en', 'Stadiomètre BSM370', 'en', 'inbody', ['inbody-stadiometre'], 'InBody/BSM370_EN.pdf'),
  brochure('manuthera-242-fr', 'Manuthera 242', 'fr', 'lojer', ['lojer-manuthera-242c'], 'Lojer/Manuthera242_FR.pdf'),
  brochure('mad-up-pro-fr', 'Mad-Up Pro', 'fr', 'mad-up', ['mad-up-pro'], 'MadUp/MadUpPro_FR.pdf'),
  brochure('omeoenergetica-fr', 'Gamme Omeoenergetica', 'fr', 'omeoenergetica', [], 'Omeoenergetica/Omeoenergetica_FR.pdf'),
  brochure('omeoenergetica-en', 'Gamme Omeoenergetica', 'en', 'omeoenergetica', [], 'Omeoenergetica/Omeoenergetica_EN.pdf'),
  brochure('proicon-ems-fr', 'PRO-icon EMS', 'fr', 'proicon', ['proicon-ems'], 'ProIcon/ProIconEMS_FR.pdf'),
  brochure('zamar-en', 'Gamme Zamar', 'en', 'zamar', [], 'Zamar/Zamar_EN_MedicalConcept.pdf'),
  brochure('zamar-zc3-en', 'ZT Cube / ZC3', 'en', 'zamar', ['zamar-zc3'], 'Zamar/ZT-Cube_ZC3_EN.pdf'),
];

const folder = () => path.join(/* turbopackIgnore: true */ process.cwd(), 'legacy-data', 'brochures');

/** Only files of the list can be reached: the address never becomes a path. */
export function brochureFile(id: string) {
  const found = BROCHURES.find((item) => item.id === id);
  return found && { name: path.basename(found.file), path: path.join(/* turbopackIgnore: true */ folder(), found.file) };
}

/**
 * The brochures that answer a request, the wanted language first, and all the others.
 * `device` is what the contact form stored: a product name or a brand name.
 */
export async function brochuresFor(device: string | null, locale: BrochureLocale) {
  const files = await readdir(folder(), { recursive: true }).catch(() => [] as string[]);
  const present = new Set(files.map((file) => file.replaceAll('\\', '/')));
  const available = BROCHURES.filter(({ file }) => present.has(file));

  const name = { equals: device?.trim() ?? '', mode: 'insensitive' as const };
  const { product, brand } = getPrisma();
  const [asked, askedBrand] = name.equals
    ? await Promise.all([
        product.findFirst({ where: { OR: [{ nameFr: name }, { nameEn: name }] }, select: { id: true, brandId: true } }),
        brand.findFirst({ where: { name }, select: { id: true } }),
      ])
    : [null, null];
  const isAnswer = ({ brandId, productIds }: Brochure) =>
    asked ? productIds.includes(asked.id) || (brandId === asked.brandId && !productIds.length) : brandId === askedBrand?.id;

  const matches = available
    .filter(isAnswer)
    .sort((a, b) => Number(b.locale === locale) - Number(a.locale === locale) || b.productIds.length - a.productIds.length);
  return { matches, others: available.filter((item) => !matches.includes(item)) };
}
