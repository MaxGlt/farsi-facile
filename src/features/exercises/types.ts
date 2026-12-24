import type { Exercise, VocabItem, Word } from "@/schemas/content";

export interface ExerciseResult {
  correct: boolean;
  /** exercice impossible (ex. audio indisponible) : non compté dans le score */
  skipped?: boolean;
  /** réponse écrite en lettres latines : on montre aussi l'écriture persane */
  latin?: boolean;
  /** réponse attendue, montrée en cas d'erreur */
  expected?: Word | string;
}

/** Props communes à tous les exercices. */
export interface ExerciseProps<T extends Exercise["type"]> {
  exercise: Extract<Exercise, { type: T }>;
  vocab: ReadonlyMap<string, VocabItem>;
  /** vrai une fois la réponse donnée : l'exercice se fige */
  locked: boolean;
  onResult: (r: ExerciseResult) => void;
}

/** Récupère un mot du vocabulaire (le contenu est validé, l'id existe forcément). */
export function vocabOf(vocab: ReadonlyMap<string, VocabItem>, id: string): VocabItem {
  const v = vocab.get(id);
  if (!v) throw new Error(`Vocabulaire introuvable : ${id}`);
  return v;
}

/** Classes d'une option de réponse selon son état. */
export function optionClass(state: "idle" | "selected" | "correct" | "wrong"): string {
  const base = "w-full min-h-14 rounded-2xl border-2 px-4 py-3 text-left transition-colors";
  switch (state) {
    case "selected":
      return `${base} border-brand-700 bg-brand-50`;
    case "correct":
      return `${base} border-green-700 bg-green-50`;
    case "wrong":
      return `${base} border-red-700 bg-red-50`;
    default:
      return `${base} border-stone-300 bg-white hover:border-brand-600`;
  }
}
