/**
 * Logique pure de la sauvegarde : export de la progression en JSON, puis import
 * sur un autre appareil ou un autre navigateur.
 *
 * L'import FUSIONNE au lieu de remplacer : on ne perd jamais ce qui a été fait
 * sur l'appareil où l'on importe. Le fichier vient de l'extérieur : Zod le
 * vérifie entièrement avant qu'on y touche.
 */
import { z } from "zod";
import { MIN_EASE, type SrsCard } from "@/features/review/sm2";
import type { StreakState } from "@/features/progress/streak";
import { addDays, type ISODate } from "@/lib/dates";
import type { LessonResult } from "@/stores/progress";

const APP = "farsi-facile";

const Count = z.number().int().min(0);
/** Date réelle au format AAAA-MM-JJ : « 2026-02-31 » est refusé. */
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => addDays(d, 0) === d);

const CardSchema = z.object({
  id: z.string().min(1),
  ease: z.number().min(MIN_EASE),
  interval: Count,
  repetitions: Count,
  due: Day,
  lastReviewed: Day.optional(),
});

const BackupSchema = z.object({
  app: z.literal(APP),
  version: z.literal(1),
  exportedAt: Day,
  progress: z.object({
    streak: Count,
    longestStreak: Count,
    lastActiveDate: Day.nullable(),
    completedLessons: z.record(z.string(), z.object({ completedAt: Day, bestScore: z.number().min(0).max(100) })),
    lettersSeen: z.array(z.string()),
  }),
  cards: z.record(z.string(), CardSchema).refine((cards) => Object.entries(cards).every(([id, c]) => c.id === id)),
});

export interface ProgressData extends StreakState {
  completedLessons: Record<string, LessonResult>;
  lettersSeen: string[];
}

export interface BackupData {
  progress: ProgressData;
  cards: Record<string, SrsCard>;
}

export function serializeBackup({ progress, cards }: BackupData, today: ISODate): string {
  const { streak, longestStreak, lastActiveDate, completedLessons, lettersSeen } = progress;
  return JSON.stringify(
    { app: APP, version: 1, exportedAt: today, progress: { streak, longestStreak, lastActiveDate, completedLessons, lettersSeen }, cards },
    null,
    2,
  );
}

/** Relit un fichier de sauvegarde ; null s'il est abîmé ou ne vient pas du site. */
export function parseBackup(text: string): BackupData | null {
  try {
    const r = BackupSchema.safeParse(JSON.parse(text));
    return r.success ? { progress: r.data.progress, cards: r.data.cards } : null;
  } catch {
    return null; // pas du JSON
  }
}

/** Série la plus récente ; à date égale, la plus longue. */
function mergeStreak(a: StreakState, b: StreakState): StreakState {
  const [da, db] = [a.lastActiveDate ?? "", b.lastActiveDate ?? ""];
  const { streak, lastActiveDate } = da > db || (da === db && a.streak >= b.streak) ? a : b;
  return { streak, lastActiveDate, longestStreak: Math.max(a.longestStreak, b.longestStreak) };
}

/** Réunit la progression de cet appareil et celle du fichier. */
export function mergeBackup(local: BackupData, imported: BackupData): BackupData {
  const completedLessons = { ...local.progress.completedLessons };
  for (const [id, theirs] of Object.entries(imported.progress.completedLessons)) {
    const ours = completedLessons[id];
    completedLessons[id] = ours
      ? {
          completedAt: ours.completedAt > theirs.completedAt ? ours.completedAt : theirs.completedAt,
          bestScore: Math.max(ours.bestScore, theirs.bestScore),
        }
      : theirs;
  }

  // Carte présente des deux côtés : la révision la plus récente fait foi.
  const cards = { ...local.cards };
  for (const [id, theirs] of Object.entries(imported.cards)) {
    const ours = cards[id];
    if (!ours || (theirs.lastReviewed ?? "") > (ours.lastReviewed ?? "")) cards[id] = theirs;
  }

  return {
    progress: {
      ...mergeStreak(local.progress, imported.progress),
      completedLessons,
      lettersSeen: [...new Set([...local.progress.lettersSeen, ...imported.progress.lettersSeen])],
    },
    cards,
  };
}
