export type ProfessionSector = 'sante' | 'sport' | 'esthetique';

/**
 * Sector of each profession, used by the filter tabs. Texts shown when the CMS
 * fields are empty live in locales/<lang>/solutions.json under "professions".
 */
export const PROFESSION_SECTORS = {
  kinesitherapeutes: 'sante',
  'medecine-du-sport': 'sport',
  cliniques: 'sante',
  nutritionnistes: 'sante',
  'salles-de-sport': 'sport',
  amincissement: 'esthetique',
  esthetique: 'esthetique',
} as const satisfies Record<string, ProfessionSector>;

export const hasSector = (id: string): id is keyof typeof PROFESSION_SECTORS => id in PROFESSION_SECTORS;

/** Labels: solutions.sectors.* */
export const SECTOR_TABS = ['all', 'sante', 'sport', 'esthetique'] as const;
