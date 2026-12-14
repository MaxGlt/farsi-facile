/**
 * Algorithme de répétition espacée SM-2 (SuperMemo 2, P. Woźniak, 1987).
 *
 * Fonctions PURES (aucun accès au stockage) : faciles à tester et à
 * réutiliser côté serveur le jour où l'on ajoutera des comptes.
 *
 * Note de 0 à 5 :
 *   0-2 = oublié  → la carte repart de zéro (revue demain)
 *   3   = difficile, 4 = bien, 5 = facile → l'intervalle grandit
 */
import { addDays, type ISODate } from "@/lib/dates";

export type Grade = 0 | 1 | 2 | 3 | 4 | 5;

export interface SrsCard {
  /** id du vocabulaire (VocabItem.id) */
  id: string;
  /** facteur de facilité, ≥ 1.3, 2.5 au départ */
  ease: number;
  /** intervalle actuel, en jours */
  interval: number;
  /** nombre de réussites consécutives */
  repetitions: number;
  /** prochaine date de révision */
  due: ISODate;
  lastReviewed?: ISODate;
}

export const MIN_EASE = 1.3;
export const INITIAL_EASE = 2.5;

/** Nouvelle carte. Par défaut, première révision le lendemain de la leçon. */
export function createCard(id: string, today: ISODate, firstDelayDays = 1): SrsCard {
  return { id, ease: INITIAL_EASE, interval: 0, repetitions: 0, due: addDays(today, firstDelayDays) };
}

/** Applique une note et renvoie la carte mise à jour (sans muter l'originale). */
export function reviewCard(card: SrsCard, grade: Grade, today: ISODate): SrsCard {
  let { repetitions, interval } = card;

  if (grade < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.round(interval * card.ease);
  }

  // Formule SM-2 d'origine : EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const q = 5 - grade;
  const ease = Math.max(MIN_EASE, card.ease + (0.1 - q * (0.08 + q * 0.02)));

  return { ...card, ease: Math.round(ease * 100) / 100, interval, repetitions, due: addDays(today, interval), lastReviewed: today };
}

export function isDue(card: SrsCard, today: ISODate): boolean {
  return card.due <= today; // comparaison lexicale valide au format AAAA-MM-JJ
}

/** Boutons proposés à l'utilisateur, du plus faible au plus fort. */
export const GRADE_BUTTONS: ReadonlyArray<{ grade: Grade; label: string; hint: string }> = [
  { grade: 1, label: "À revoir", hint: "Je ne m'en souvenais pas" },
  { grade: 3, label: "Difficile", hint: "Trouvé avec effort" },
  { grade: 4, label: "Bien", hint: "Trouvé après une hésitation" },
  { grade: 5, label: "Facile", hint: "Trouvé tout de suite" },
];
