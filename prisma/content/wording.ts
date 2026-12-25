/**
 * House style for stored content: brand spellings, the after-sales promise and
 * French capitalization. The seed applies it to everything it writes, so the old
 * CMS export cannot bring previous wordings back.
 */

type Rule = [RegExp, string];

// Lookarounds keep URLs, e-mail addresses, file names and handles untouched.
const word = (source: string) => new RegExp(`(?<![\\w./@#-])(?:${source})(?![\\w/@-]|\\.\\w)`, 'g');

const RULES: Rule[] = [
  // Brand names
  [word('Humantecar|HumanTecar|Human tecar|HUMANTECAR'), 'Human Tecar'],
  [word('ProIcon|Proicon|PROICON|PRO-ICON|Pro-Icon|Pro-icon'), 'PRO-icon'],
  [word('MAD-UP|MadUp|Madup|Mad-up'), 'Mad-Up'],
  [/(?<![\w./@#-])Manuthera 242(?![\w])/g, 'Manuthera 242C'],
  [/Tecarth(é|e)rapie/g, 'Técarthérapie'],
  [/\btecarthérapie/g, 'técarthérapie'],

  // "SAV" is French
  [/\bSAV & Warranty/g, 'After-Sales & Warranty'],

  // One after-sales promise: 24-48h
  [/Nous intervenons en 24h à 48h ouvrées/g, 'Nous intervenons sous 24-48h'],
  [/\b24\s?h?\s?(?:-|–|à|to)\s?48\s?(?:(?:business )?hours|heures|h)(?![\wé])(?: ouvrées)?/g, '24-48h'],
  [/SAV sous 24 h\b/g, 'SAV sous 24-48h'],
  [/\b24h support\b/g, '24-48h support'],

  // A loan device is possible, not guaranteed
  [/En cas d['’]immobilisation[^.]*\bprêt\b[^.]*\./g, 'Si la réparation demande du temps, un appareil de prêt peut vous être proposé.'],
  [/Si une réparation en atelier est nécessaire, un appareil de prêt[^.]*\./g, 'Si une réparation en atelier est nécessaire, un appareil de prêt peut vous être proposé.'],
  [/,? and (?:provides?|supplies|supply) (?:a|an) [^.]*\bloaner\b[^.]*\./g, '. If the repair takes time, a loaner unit may be offered.'],
  [/Pièces, main-d’œuvre et matériel de remplacement relais\./g, 'Pièces et main-d’œuvre, avec possibilité d’appareil de prêt.'],
  [/Parts, labor, and backup loaner equipment\./g, 'Parts and labor, with a possible loaner unit.'],
  [/with loaner backup equipment available/g, 'and a loaner unit may be offered'],
  [/with backup loaner equipment available/g, 'and a loaner unit may be offered'],
  [/avec possibilité de prêt d’appareil de remplacement/g, 'avec possibilité d’appareil de prêt'],

  // Genuine parts come from the manufacturer: no stock is promised
  [/Stock de pièces détachées d’origine et techniciens formés chez les fabricants/g, 'Pièces d’origine du fabricant et techniciens formés par les marques'],
  [/Original spare parts inventory & factory-certified engineers/g, 'Genuine manufacturer parts & brand-trained engineers'],
  [/Stock permanent de pièces détachées d’origine constructeur à Tunis/g, 'Pièces d’origine commandées directement chez le fabricant'],
  [/Permanent stock of genuine OEM spare parts in Tunis/g, 'Genuine parts ordered directly from the manufacturer'],

  // Training: no list of countries, the pages gave different ones
  [/Ingénieurs biomédicaux formés en Italie, Corée et Finlande\./g, 'Ingénieurs biomédicaux formés par les fabricants.'],
  [/Biomedical engineers trained in Italy, Korea, and Finland\./g, 'Biomedical engineers trained by the manufacturers.'],
  [/formés et certifiés par les usines en Italie, Corée du Sud, France et Finlande/g, 'formés et certifiés par les fabricants'],
  [/trained in Italy, Korea, France, and Finland/g, 'trained and certified by the manufacturers'],
];

/** Common words the old site capitalized inside French titles. */
const COMMON = new Set(
  `abandonnent accès accompagnement active actualités académie aérobie adipeux affections ajustable analyse analyseur analyseurs angle angiologue ans apprentissage après articulaire artérielle athlétique
  attestation avancé avancée bannière bien biomécanique biométrie biophysique blog breveté cabinet cabinets capital capitaux cas cellulaire centre centres certification certifiée chef choisir chirurgie chirurgiens chirurgicale ciblé ciblée classe clé client clients clinique cliniques club clubs collection combiné
  commission compact compacte complet composition compression conférence confiance confidentialité congrès connecté consultant constructeur continue contraste corporel corporelle corps cosméceutique cryo cryothérapie culture cutanée démo démonstrateurs démonstration devis diagnostic diagnostics
  diététiciens diététique diététicien directe directeur directeurs direction dispositif dispositifs distribution distributeur données double dynamométrie eau électrique électriques électromagnétique électromagnétiques électrostimulation élite endocrinologues engagement équipe équipements esthétique esthétiques étude établissement événement événements examen excellence exclusif exclusifs exclusive exclusives exclusivité experts
  expertise fascia fascias fauteuil fédérale fil financement financier focalisées formation formations garantie gamme générateur généralistes glace gynécologie haut haute heures histoire hôpital hôpitaux horaires hospitalier hospitalière hospitaliers impédancemétrie impose informations ingénieurs innovation innovations inscription instituts intégré intensif intensifs intensité intensive
  interactif interactive internationale introuvable invasif journée jours kiné kinésithérapeutes kinésithérapie leader légales libre ligne luxe magazine maintenance maintien manuelle marque marques médecin médecine médecins médical médicale médicales médicaux mécano mesure métabolique métier métiers milieu mission mobile mobilier mobilisation mondial mondiale mondiales musculaire national neuro néphrologie niveau nutrition nutritionniste nutritionnistes nutritionnel nouveautés obligatoire occlusion officiel officielle ondes or ostéopathes
  paramédical partenaires performance périnée permanent personnalisée phase physique physiques piliers planifiée pliable plateforme pneumatique polyvalent polyvalente populaire portable positionnement pratique présentielle pression principal privée prise prix produits professionnel professionnels proprioception protection protocole protocoles publications quotidienne rajeunissement réactif réadaptation réathlétisation recherche récupération rééducation référence référent régénération régénérative régénératives remodelage responsable rétention révolutionne robuste
  salles sans santé sauvegarde scandinave scientifique scientifiques sécurisé sécurisée sécurité seller service session showroom siège soin soins sommet spas spécial spécialisé spécialisés spécialistes spécialité sport sportifs sportive sportives sports staff stand station statistique studio studios suivi supports supramaximal système table tables technologie technologies témoignages teslas thérapie tissulaire tonus tout traitement training travail traumatologie urgence utiles vente vibratoire vibration visuel webinaire
  action anti propos cellulite chaud grade non plus visage accueil amincissement direct fitness font main orthopédique pointe premium soi
  avant classique pelvien acoustique âge être haltérophilie équipes professionnelle calcul préparateurs dialyse conseil technique contact entreprise maîtrise tecarthérapie técarthérapie
  lundi mardi mercredi jeudi vendredi samedi dimanche janvier février mars avril mai juin juillet août septembre octobre novembre décembre`.split(/\s+/),
);

/** "Témoignages de Nos Clients" -> "Témoignages de nos clients". Proper nouns are left alone. */
export function sentenceCase(text: string): string {
  const small = new Set(['le', 'les', 'des', 'une', 'pour', 'par', 'nos', 'notre', 'votre', 'vos', 'sur', 'avec', 'en', 'du', 'de', 'et']);
  const cased = text.replace(/[A-ZÀÂÇÉÈÊËÎÏÔÛÙÜ][a-zàâçéèêëîïôûùüœ]+/g, (match, offset: number) => {
    const before = text.slice(0, offset);
    if (/[\wÀ-ÿ]$/.test(before)) return match;
    const compound = /[\wÀ-ÿ]-$/.test(before);
    const starts = /^[^\wÀ-ÿ]*$/.test(before) && !/\d/.test(before);
    if (!compound && (starts || /(?:[—·|:»«?!.…–]|\s-)\s*$/.test(before))) return match;
    const lower = match.toLowerCase();
    return COMMON.has(lower) || small.has(lower) ? lower : match;
  });
  // "Mad-Up Pro S’impose", "Clubs Pro"
  return cased.replace(/(?<=[a-z\d] )[SDLQ](?=[’'][a-zé])/g, (c) => c.toLowerCase()).replace(/\bclubs Pro\b/g, 'clubs pro').replace('Health Corner fitness', 'Health Corner Fitness');
}

export function cleanText(text: string): string {
  return RULES.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

const SKIP_KEYS =
  /^(id|key|icon|variant|status|kind|email|brandCode|aliases|originalName|fileName|filename|mimeType|path|href|src)$|(Id|Ids|Url|Urls|Path|Class|Variant|Color|Slug|Slugs)$|^slug/;
const TITLE_KEYS =
  /(title|label|badge|name|category|categories|subtitle|tagline|type|role|specialty|metric|duration|targetAudience|price|meta|date|cta|text|representative|hours|value|heading|breadcrumb)[a-z]*Fr$/i;

/** Applies the house style to a whole row or document, whatever its depth. */
export function cleanWording<T>(value: T, key = '', french = false): T {
  if (typeof value === 'string') {
    if (SKIP_KEYS.test(key) || /^(https?:|mailto:|tel:|\/)/.test(value)) return value;
    const text = cleanText(value);
    return (french || TITLE_KEYS.test(key) ? sentenceCase(text) : text) as T;
  }
  if (Array.isArray(value)) {
    return (SKIP_KEYS.test(key) ? value : value.map((item) => cleanWording(item, key))) as T;
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const row = value as Record<string, unknown>;
    return Object.fromEntries(
      // A plain "name" next to "nameEn" is the French version.
      Object.entries(row).map(([k, v]) => [k, cleanWording(v, k, k === 'name' && 'nameEn' in row)]),
    ) as T;
  }
  return value;
}
