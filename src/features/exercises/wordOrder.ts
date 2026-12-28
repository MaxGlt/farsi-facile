/** Logique pure de l'exercice « remettre les mots dans l'ordre ». */
import { normalizePersian } from "@/lib/persian";
import { shuffle } from "@/lib/random";
import type { Word } from "@/schemas/content";

/** Un mot de la phrase, dans ses différentes écritures. */
export interface Tile {
  /** position dans la phrase */
  id: number;
  fa: string;
  faVowelled: string;
  translit: string;
  romanization: string;
}

/** Ponctuation retirée des étiquettes : un point final donnerait la place du mot. */
const PUNCTUATION = /[.,;:!?،؛؟«»…]/g;

const split = (text: string) => text.replace(PUNCTUATION, " ").split(/\s+/).filter(Boolean);

/** Découpe une phrase en étiquettes. Un demi-espace ne coupe pas le mot. */
export function toTiles(word: Word): Tile[] {
  const [fa, faVowelled, translit, romanization] = [word.fa, word.faVowelled, word.translit, word.romanization].map(split) as [string[], string[], string[], string[]];
  if ([faVowelled, translit, romanization].some((w) => w.length !== fa.length))
    throw new Error(`« ${word.fa} » : le persan et la translittération n'ont pas le même nombre de mots`);
  return fa.map((w, id) => ({ id, fa: w, faVowelled: faVowelled[id]!, translit: translit[id]!, romanization: romanization[id]! }));
}

/** Compare les mots et non les positions : deux mots identiques sont interchangeables. */
export function isCorrectOrder(placed: readonly Tile[], solution: readonly Tile[]): boolean {
  return placed.length === solution.length && placed.every((t, i) => normalizePersian(t.fa) === normalizePersian(solution[i]!.fa));
}

/** Mélange les étiquettes, sans jamais les donner déjà dans le bon ordre. */
export function shuffleTiles(solution: readonly Tile[]): Tile[] {
  const mixed = shuffle(solution);
  return isCorrectOrder(mixed, solution) ? [...mixed.slice(1), mixed[0]!] : mixed;
}
