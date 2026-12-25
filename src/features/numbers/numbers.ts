/**
 * Logique pure de l'entraînement aux nombres, de 1 à 100. Trois questions possibles :
 *  - « read » : ۴۷ est affiché, il faut trouver 47 ;
 *  - « say » : ۴۷ est affiché, il faut trouver « tchehel-o haft » ;
 *  - « write » : 47 est affiché, il faut taper ۴۷.
 */
import { toPersianDigits } from "@/lib/persian";
import { shuffle } from "@/lib/random";
import { isIndex, isRecord } from "@/lib/session";
import type { Word } from "@/schemas/content";

const KINDS = ["read", "say", "write"] as const;
export type NumberKind = (typeof KINDS)[number];

export interface NumberQuestion {
  kind: NumberKind;
  n: number;
  /** nombres proposés (le bon compris), dans l'ordre d'affichage ; vide pour « write » */
  options: readonly number[];
}

export const RANGES = [
  { id: "1-10", min: 1, max: 10 },
  { id: "11-20", min: 11, max: 20 },
  { id: "1-100", min: 1, max: 100 },
] as const;
export type NumberRange = (typeof RANGES)[number];

export const DRILL_LENGTH = 10;
export const OPTION_COUNT = 4;

/** Mots des leçons 2, 10 et 11 : de 1 à 20, puis les dizaines de 30 à 100. */
const SMALL_IDS = [
  "yek", "do", "se", "chahar", "panj", "shesh", "haft", "hasht", "noh", "dah",
  "yazdah", "davazdah", "sizdah", "chahardah", "panzdah", "shanzdah", "hefdah", "hejdah", "nuzdah", "bist",
];
const TENS_IDS = ["si", "chehel", "panjah", "shast", "haftad", "hashtad", "navad", "sad"];

/** Id du mot de vocabulaire d'un nombre ; undefined s'il est composé (21, 35…). */
export function vocabIdOf(n: number): string | undefined {
  if (n <= 20) return SMALL_IDS[n - 1];
  return n % 10 === 0 ? TENS_IDS[n / 10 - 3] : undefined;
}

/** Écrit un nombre en lettres. Dizaine et unité sont reliées par و (« et »), prononcé « o ». */
export function numberWord(n: number, vocab: ReadonlyMap<string, Word>): Word {
  const id = vocabIdOf(n);
  if (id) {
    const word = vocab.get(id);
    if (!word) throw new Error(`Vocabulaire introuvable : ${id}`);
    return word;
  }
  if (!Number.isInteger(n) || n < 21 || n > 99) throw new Error(`Nombre hors limites : ${n}`);
  const unit = numberWord(n % 10, vocab);
  const ten = numberWord(n - (n % 10), vocab);
  return {
    fa: `${ten.fa} و ${unit.fa}`,
    faVowelled: `${ten.faVowelled} و ${unit.faVowelled}`,
    translit: `${ten.translit}-o ${unit.translit}`,
    romanization: `${ten.romanization}-o ${unit.romanization}`,
    fr: String(n),
  };
}

/** Chiffres persans de formes proches, que l'on confond : ۲ ۳ ۴, ۷ ۸, ۱ ۶ ۹, ۵ ۰. */
const LOOKALIKES: Record<string, string> = { 0: "5", 1: "9", 2: "3", 3: "24", 4: "3", 5: "0", 6: "9", 7: "8", 8: "7", 9: "61" };

/** Erreurs plausibles : chiffres inversés, ou un chiffre pris pour un autre. */
export function confusables(n: number): number[] {
  const digits = [...String(n)];
  const mistakes = [
    [...digits].reverse().join(""),
    ...digits.flatMap((d, i) => [...LOOKALIKES[d]!].map((l) => digits.map((d2, j) => (j === i ? l : d2)).join(""))),
  ];
  // « 05 » n'est pas un nombre à deux chiffres : on l'écarte au lieu de le lire « 5 ».
  return [...new Set(mistakes.filter((m) => !m.startsWith("0")).map(Number))].filter((m) => m !== n);
}

const numbersIn = ({ min, max }: NumberRange) => Array.from({ length: max - min + 1 }, (_, i) => min + i);
const isIn = (n: unknown, { min, max }: NumberRange): n is number => isIndex(n, max) && n >= min;

export function buildNumberOptions(n: number, range: NumberRange): number[] {
  const likely = shuffle(confusables(n).filter((m) => isIn(m, range)));
  const others = shuffle(numbersIn(range).filter((m) => m !== n && !likely.includes(m)));
  return shuffle([n, ...[...likely, ...others].slice(0, OPTION_COUNT - 1)]);
}

/** Une série de questions, sans jamais répéter un nombre. */
export function buildDrill(range: NumberRange): NumberQuestion[] {
  return shuffle(numbersIn(range)).slice(0, DRILL_LENGTH).map((n, i) => {
    const kind = KINDS[i % KINDS.length]!;
    return { kind, n, options: kind === "write" ? [] : buildNumberOptions(n, range) };
  });
}

/** Vrai si les chiffres tapés sont exactement ceux du nombre. */
export const isWrittenNumber = (typed: string, n: number) => typed === toPersianDigits(n);

/** Série en cours : directement enregistrable en JSON. */
export interface DrillState {
  rangeId: NumberRange["id"];
  questions: readonly NumberQuestion[];
  pos: number;
  /** numéros des questions ratées */
  missed: readonly number[];
}

/** Relit une série enregistrée ; null si elle est absente ou abîmée. */
export function restoreDrill(raw: unknown): DrillState | null {
  if (!isRecord(raw) || !Array.isArray(raw.questions) || raw.questions.length === 0) return null;
  const range = RANGES.find((r) => r.id === raw.rangeId);
  if (!range) return null;

  const questions: NumberQuestion[] = [];
  for (const q of raw.questions as unknown[]) {
    if (!isRecord(q) || !isIn(q.n, range) || !Array.isArray(q.options)) return null;
    const kind = KINDS.find((k) => k === q.kind);
    const options = q.options as unknown[];
    if (!kind || !options.every((o) => isIn(o, range))) return null;
    if (kind !== "write" && !options.includes(q.n)) return null;
    questions.push({ kind, n: q.n, options: options as number[] });
  }

  const { pos, missed } = raw;
  if (!isIndex(pos, questions.length)) return null;
  if (!Array.isArray(missed) || !missed.every((m) => isIndex(m, questions.length - 1))) return null;
  return { rangeId: range.id, questions, pos, missed: missed as number[] };
}
