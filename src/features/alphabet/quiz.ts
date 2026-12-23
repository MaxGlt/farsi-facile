/**
 * Logique pure du quiz de l'alphabet : quelles formes montrer, quelles lettres
 * proposer. Deux questions possibles :
 *  - « name » : une forme est affichée, il faut retrouver la lettre ;
 *  - « form » : une lettre est nommée, il faut retrouver sa forme.
 */
import { pick, shuffle } from "@/lib/random";
import type { Letter, LetterForm } from "@/schemas/content";

export type QuizKind = "name" | "form";

export interface QuizQuestion {
  kind: QuizKind;
  letter: Letter;
  form: LetterForm;
  /** lettres proposées (la bonne comprise), dans l'ordre d'affichage */
  options: readonly Letter[];
}

export const QUIZ_LENGTH = 10;
export const OPTION_COUNT = 4;

const FORM_ORDER: readonly LetterForm[] = ["isolated", "initial", "medial", "final"];

/**
 * Formes visuellement différentes d'une lettre : 4 en général, 2 pour les
 * lettres qui ne se lient pas à la suivante (د et ـد).
 */
export function distinctForms(letter: Letter): LetterForm[] {
  return FORM_ORDER.filter((f, i) => FORM_ORDER.findIndex((g) => letter.forms[g] === letter.forms[f]) === i);
}

/** Place dans le mot, telle qu'on l'annonce à l'utilisateur. */
export function positionLabel(letter: Letter, form: LetterForm): string {
  if (form === "isolated") return "isolée";
  if (form === "initial") return "au début d'un mot";
  if (!letter.connectsToNext) return "liée à la lettre précédente";
  return form === "medial" ? "au milieu d'un mot" : "à la fin d'un mot";
}

/** Lettres proposées : d'abord celles que l'on confond avec la bonne, puis d'autres au hasard. */
export function buildOptions(letter: Letter, pool: readonly Letter[], count = OPTION_COUNT): Letter[] {
  const others = shuffle(pool.filter((l) => l.id !== letter.id));
  const isSimilar = (l: Letter) => letter.similarLetters?.includes(l.id) ?? false;
  const distractors = [...others.filter(isSimilar), ...others.filter((l) => !isSimilar(l))].slice(0, count - 1);
  return shuffle([letter, ...distractors]);
}

/** Une série de questions. Une lettre ne revient que si toutes les autres sont déjà passées. */
export function buildQuiz(pool: readonly Letter[], length = QUIZ_LENGTH): QuizQuestion[] {
  if (pool.length < OPTION_COUNT) throw new Error(`Le quiz demande au moins ${OPTION_COUNT} lettres.`);
  const targets: Letter[] = [];
  while (targets.length < length) targets.push(...shuffle(pool));
  return targets.slice(0, length).map((letter, i) => ({
    kind: i % 2 === 0 ? "name" : "form",
    letter,
    form: pick(distinctForms(letter)),
    options: buildOptions(letter, pool),
  }));
}
