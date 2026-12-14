/**
 * Chargement du contenu pédagogique.
 *
 * Les JSON de /content sont intégrés au build par Vite (import.meta.glob) :
 * pour ajouter une leçon, il suffit de déposer un fichier dans
 * content/lessons/<niveau>/, sans toucher au code.
 * Chaque fichier est validé par Zod ; un contenu invalide fait échouer les
 * tests (et donc le déploiement) avec un message lisible.
 */
import { AlphabetSchema, AnecdotesFileSchema, LessonSchema, type Anecdote, type Lesson, type Letter, type VocabItem } from "@/schemas/content";
import alphabetJson from "@content/alphabet/letters.json";
import anecdotesJson from "@content/anecdotes/anecdotes.json";
import type { ZodType } from "zod";

const lessonFiles = import.meta.glob<unknown>("/content/lessons/**/*.json", { eager: true, import: "default" });

const LEVEL_ORDER = { A1: 1, A2: 2, B1: 3 } as const;

function parseOrThrow<T>(schema: ZodType<T>, data: unknown, file: string): T {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  const details = r.error.issues.map((i) => `  • ${i.path.map(String).join(".") || "(racine)"} : ${i.message}`).join("\n");
  throw new Error(`Contenu invalide dans ${file} :\n${details}`);
}

export const letters: readonly Letter[] = parseOrThrow(AlphabetSchema, alphabetJson, "content/alphabet/letters.json")
  .letters.slice()
  .sort((a, b) => a.order - b.order);

export const lessons: readonly Lesson[] = Object.entries(lessonFiles)
  .map(([file, data]) => parseOrThrow<Lesson>(LessonSchema, data, file.replace(/^\//, "")))
  .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || a.order - b.order);

export const getLetter = (id: string) => letters.find((l) => l.id === id);
export const getLesson = (id: string) => lessons.find((l) => l.id === id);

/** Tout le vocabulaire du site, indexé par id (utilisé par la révision). */
export const vocabById: ReadonlyMap<string, VocabItem & { lessonId: string }> = new Map(
  lessons.flatMap((lesson) => lesson.vocabulary.map((v) => [v.id, { ...v, lessonId: lesson.id }] as const)),
);

/** Anecdotes « Le saviez-vous ? », dans l'ordre du fichier. */
export const anecdotes: readonly Anecdote[] = parseOrThrow(AnecdotesFileSchema, anecdotesJson, "content/anecdotes/anecdotes.json").anecdotes;

export const anecdotesForVocab = (vocabId: string) => anecdotes.filter((a) => a.vocabIds?.includes(vocabId));
export const anecdotesForLetter = (letterId: string) => anecdotes.filter((a) => a.letterIds?.includes(letterId));

/** Anecdote du jour : change chaque jour, identique pour toute la journée. */
export function anecdoteOfTheDay(isoDate: string): Anecdote {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(y!, m! - 1, d!) / 86_400_000);
  return anecdotes[dayNumber % anecdotes.length]!;
}
