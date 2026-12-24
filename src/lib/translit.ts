/**
 * Correction des réponses écrites en lettres latines (« salâm » pour سلام).
 *
 * Il n'existe pas UNE romanisation du persan : on accepte la version francisée
 * du site (chomâ, tchây), la version standard (šomā, čāy) et les habitudes
 * anglaises, courantes chez les persanophones (shoma, chay). Les accents, les
 * majuscules, les tirets et les lettres doublées ne comptent pas.
 */

/** Lettres de la romanisation standard → graphie francisée. */
const STANDARD: Record<string, string> = { š: "ch", č: "tch", ǰ: "dj", ž: "zh", ġ: "gh" };

/** Sons qui s'écrivent de plusieurs façons. Les plus longs d'abord : « tch » avant « ch ». */
const SPELLINGS: Record<string, string> = {
  tch: "(?:tch|ch)",
  ch: "(?:ch|sh)",
  dj: "(?:dj|j)",
  kh: "(?:kh|x)",
  gh: "(?:gh|q)",
  ou: "(?:ou|u)",
  j: "(?:j|zh)",
};
const SOUNDS = new RegExp(Object.keys(SPELLINGS).join("|"), "g");

export function normalizeTranslit(input: string): string {
  return input
    .normalize("NFC")
    .toLowerCase()
    .replace(/[ščǰžġ]/g, (c) => STANDARD[c] ?? c)
    .normalize("NFD") // sépare les accents des lettres : â → a + accent
    .replace(/[^a-z]/g, "")
    .replace(/(.)\1+/g, "$1");
}

/** Vrai si la réponse est tapée en lettres latines (et non en persan). */
export function isLatinInput(input: string): boolean {
  return /\p{Script=Latin}/u.test(input) && !/\p{Script=Arabic}/u.test(input);
}

/** Compare une saisie latine à des translittérations francisées (champ `translit`). */
export function isCorrectTranslit(input: string, accepted: readonly string[]): boolean {
  const typed = normalizeTranslit(input);
  if (!typed) return false;
  return accepted.some((a) => {
    const expected = normalizeTranslit(a);
    return expected.length > 0 && new RegExp(`^${expected.replace(SOUNDS, (s) => SPELLINGS[s]!)}$`).test(typed);
  });
}
