/** Logique pure de la reprise d'une leçon : étape affichée et exercices déjà faits. */
import { isIndex, isRecord, isStringArray } from "@/lib/session";
import type { Lesson } from "@/schemas/content";

/** Étape, telle qu'elle figure dans l'adresse (?etape=…) : numéro du mot à partir de 1, exercices ou bilan. */
export type Step = number | "exercices" | "bilan";

export interface LessonSession {
  step: Step;
  /** ids des exercices, dans l'ordre (une erreur en rajoute un à la fin) */
  queue: string[];
  pos: number;
  firstTry: Record<string, boolean>;
  /** score du bilan, une fois la leçon terminée */
  score: number | null;
}

export function newSession(lesson: Lesson): LessonSession {
  return { step: 1, queue: lesson.exercises.map((e) => e.id), pos: 0, firstTry: {}, score: null };
}

export function parseStep(value: unknown, lesson: Lesson): Step | null {
  if (value === "exercices" || value === "bilan") return value;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= lesson.vocabulary.length ? n : null;
}

/** Relit une leçon enregistrée. Si elle ne correspond plus au contenu, on repart de zéro. */
export function restoreSession(raw: unknown, lesson: Lesson): LessonSession {
  const fresh = newSession(lesson);
  if (!isRecord(raw)) return fresh;
  const { queue, pos, firstTry, score } = raw;
  const step = parseStep(raw.step, lesson);
  const ids = new Set(fresh.queue);
  if (
    step === null ||
    !isStringArray(queue) || !fresh.queue.every((id) => queue.includes(id)) || !queue.every((id) => ids.has(id)) ||
    !isIndex(pos, queue.length - 1) ||
    !isRecord(firstTry) || !Object.values(firstTry).every((v) => typeof v === "boolean")
  ) return fresh;
  return { step, queue, pos, firstTry: firstTry as Record<string, boolean>, score: isIndex(score, 100) ? score : null };
}

/** Étape à afficher : celle de l'adresse, sinon celle où l'on s'était arrêté. */
export function currentStep(param: string | null, session: LessonSession, lesson: Lesson): Step {
  const step = parseStep(param, lesson) ?? session.step;
  // Pas de bilan sans leçon terminée ; et rouvrir une leçon terminée la recommence.
  if (step === "bilan" && (param === null || session.score === null)) return 1;
  return step;
}
