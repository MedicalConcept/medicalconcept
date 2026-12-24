/**
 * Alternative slugs the old site accepted, mapped to the current French slug.
 * Aliases stored on an article in the database are handled separately.
 */
export const LEGACY_SLUGS: Record<string, string> = {
  // Brands
  madup: 'mad-up',
  'pro-icon': 'proicon',

  // Professions
  kine: 'kinesitherapeutes',
  physio: 'kinesitherapeutes',
  physiotherapy: 'kinesitherapeutes',
  physiotherapists: 'kinesitherapeutes',
  sport: 'medecine-du-sport',
  'medecine-sport': 'medecine-du-sport',
  'preparateurs-physiques': 'medecine-du-sport',
  'sports-medicine': 'medecine-du-sport',
  clinics: 'cliniques',
  'rehab-clinics': 'cliniques',
  'cliniques-centres-de-reeducation': 'cliniques',
  nutrition: 'nutritionnistes',
  nutritionist: 'nutritionnistes',
  nutritionists: 'nutritionnistes',
  fitness: 'salles-de-sport',
  gyms: 'salles-de-sport',
  'fitness-clubs': 'salles-de-sport',
  'gyms-and-studios': 'salles-de-sport',
  'salles-de-sport-et-studios': 'salles-de-sport',
  'salles-de-sport-et-fitness': 'salles-de-sport',
  slimming: 'amincissement',
  'slimming-centers': 'amincissement',
  'centres-amincissement': 'amincissement',
  'amincissement-spas': 'amincissement',
  aesthetics: 'esthetique',
  'aesthetic-medicine': 'esthetique',
  'medecine-esthetique': 'esthetique',
  'instituts-et-medecins-esthetiques': 'esthetique',

  // Articles
  'mesure-inbody-au-dela-du-poids': 'composition-corporelle-poids',
  'composition-corporelle-poids-inbody': 'composition-corporelle-poids',
  'pourquoi-tecartherapie-change-prise-en-charge': 'tecartherapie-ce-qui-change',
  'congres-atsn-tunisie-2026': 'atsn-sheraton-tunis',
  'atsn-tunisie-inbody': 'atsn-sheraton-tunis',
  'inbody-hyrox-tunisie': 'hyrox-golf-soukra',
  'inbody-carrefour-danone': 'inbody-danone-carrefour-marsa',
  'inbody-delice-danone-carrefour': 'inbody-danone-carrefour-marsa',
  'fascia-esthetique-omeoenergetica': 'fascia-nouvel-enjeu-esthetique',
};
