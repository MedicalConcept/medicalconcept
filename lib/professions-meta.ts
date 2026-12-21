/**
 * Static per-profession metadata ported from the legacy
 * SolutionsOverviewPage PROFESSIONS_META. Provides the sector used by the
 * filter tabs plus fallback marketing copy when CMS fields are empty.
 * Images always come from the DB (heroImageUrl/coverImageUrl).
 */

export type ProfessionSector = 'sante' | 'sport' | 'esthetique';

export interface ProfessionMeta {
  sector: ProfessionSector;
  sectorLabelFr: string;
  sectorLabelEn: string;
  summaryFr: string;
  summaryEn: string;
  highlightsFr: string[];
  highlightsEn: string[];
}

export const PROFESSIONS_META: Record<string, ProfessionMeta> = {
  kinesitherapeutes: {
    sector: 'sante',
    sectorLabelFr: 'Santé & Rééducation',
    sectorLabelEn: 'Healthcare & Rehab',
    summaryFr:
      'Gagnez du temps à chaque séance et traitez plus de pathologies : técarthérapie, cryothérapie compressive, BFR connecté et tables 3D.',
    summaryEn:
      'Save time in every session and treat more conditions: tecar therapy, compressive cryotherapy, connected BFR, and 3D mobilization tables.',
    highlightsFr: [
      'Traitement précoce de la douleur et de l’œdème',
      'Mobilisation rachidienne assistée sans fatigue',
    ],
    highlightsEn: [
      'Early pain & edema management',
      'Assisted spinal mobilization without practitioner fatigue',
    ],
  },
  'medecine-du-sport': {
    sector: 'sport',
    sectorLabelFr: 'Sport de Haut Niveau',
    sectorLabelEn: 'Elite Sports Medicine',
    summaryFr:
      'Récupérer plus vite et suivre chaque athlète du terrain jusqu’au retour au jeu avec les protocoles adoptés par les clubs professionnels.',
    summaryEn:
      'Accelerate recovery and monitor athletes from pitch-side trauma to return-to-play using protocols trusted by pro clubs.',
    highlightsFr: [
      'Intervention dès la sortie de vestiaire sans glace',
      'Suivi de la masse musculaire et prévention des blessures',
    ],
    highlightsEn: [
      'Ice-free locker-room intervention immediately post-match',
      'Segmental muscle tracking & injury prevention',
    ],
  },
  cliniques: {
    sector: 'sante',
    sectorLabelFr: 'Milieu Hospitalier',
    sectorLabelEn: 'Hospital Environment',
    summaryFr:
      'Dispositifs médicaux certifiés CE Classe IIa pour blocs chirurgicaux, rééducation fonctionnelle, dialyse et consultations spécialisées.',
    summaryEn:
      'CE Class IIa certified medical devices for surgical wards, functional rehabilitation, dialysis units, and specialized consultations.',
    highlightsFr: [
      'Suivi hydrique et volémique au chevet du patient',
      'Mobilier médical scandinave garanti 10 ans',
    ],
    highlightsEn: [
      'Bedside hydration and fluid balance monitoring',
      'Scandinavian medical tables with 10-year structural warranty',
    ],
  },
  nutritionnistes: {
    sector: 'sante',
    sectorLabelFr: 'Nutrition & Suivi Métabolique',
    sectorLabelEn: 'Nutrition & Metabolic Care',
    summaryFr:
      'Allez au-delà du simple poids avec les bilans de composition corporelle InBody et fidélisez vos patients grâce à des suivis objectifs.',
    summaryEn:
      'Go beyond scale weight with InBody segmental body composition analysis and retain patients through objective tracking.',
    highlightsFr: [
      'Analyse segmentaire masse grasse, muscle et graisse viscérale',
      'Différenciation précise de l’eau intra et extracellulaire',
    ],
    highlightsEn: [
      'Segmental fat mass, skeletal muscle & visceral fat analysis',
      'Accurate intracellular & extracellular water differentiation',
    ],
  },
  'salles-de-sport': {
    sector: 'sport',
    sectorLabelFr: 'Fitness & Coaching',
    sectorLabelEn: 'Fitness & Coaching',
    summaryFr:
      'Valorisez votre coaching et créez de nouveaux centres de profit grâce aux bilans InBody, aux séances EMS sans fil et au BFR.',
    summaryEn:
      'Elevate coaching value and unlock new revenue streams with InBody checkups, wireless EMS training, and connected BFR.',
    highlightsFr: [
      'Preuve chiffrée de transformation pour vos adhérents',
      'Séances EMS globales de 20 minutes pilotées sur tablette',
    ],
    highlightsEn: [
      'Quantified body transformation tracking for members',
      '20-minute wireless full-body EMS sessions via tablet',
    ],
  },
  amincissement: {
    sector: 'esthetique',
    sectorLabelFr: 'Silhouette & Bien-Être',
    sectorLabelEn: 'Body Contouring & Wellness',
    summaryFr:
      'Combinez diagnostic initial InBody et technologies non invasives Omeoenergetica et EMS pour des cures minceur rentables et mesurables.',
    summaryEn:
      'Combine InBody baseline diagnostics with non-invasive Omeoenergetica & EMS protocols for measurable, high-ROI slimming programs.',
    highlightsFr: [
      'Suivi objectif avant/après de la perte de masse grasse',
      'Protocoles corps ciblés cellulite et raffermissement',
    ],
    highlightsEn: [
      'Objective before/after fat loss validation',
      'Targeted cellulite reduction and skin firming protocols',
    ],
  },
  esthetique: {
    sector: 'esthetique',
    sectorLabelFr: 'Médecine Esthétique & Anti-Âge',
    sectorLabelEn: 'Aesthetic Medicine & Anti-Aging',
    summaryFr:
      'Technologies biophysiques non invasives pour la stimulation du collagène, l’éclat du teint, le remodelage corporel et la récupération post-actes.',
    summaryEn:
      'Non-invasive biophysical systems for collagen stimulation, facial radiance, body sculpting, and post-procedure recovery.',
    highlightsFr: [
      'Soins du fascia visage et corps avec contrôle thermique',
      'Récupération accélérée après actes chirurgicaux',
    ],
    highlightsEn: [
      'Face & body fascia treatments with precision thermal control',
      'Accelerated recovery after aesthetic procedures',
    ],
  },
};

export const SECTOR_TABS = [
  { id: 'all', labelFr: 'Tous les métiers', labelEn: 'All specialties' },
  { id: 'sante', labelFr: 'Santé & Clinique', labelEn: 'Healthcare & Clinical' },
  { id: 'sport', labelFr: 'Sport & Fitness', labelEn: 'Sports & Fitness' },
  { id: 'esthetique', labelFr: 'Esthétique & Amincissement', labelEn: 'Aesthetics & Slimming' },
] as const;
