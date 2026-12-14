/**
 * Progression de l'utilisateur, persistée dans localStorage.
 *
 * `version` + `migrate` : si le format change, on écrit une migration au lieu
 * de perdre la progression des utilisateurs existants.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { todayISO, type ISODate } from "@/lib/dates";
import { appStorage, STORAGE_PREFIX } from "@/lib/storage";
import { registerActivity, type StreakState } from "@/features/progress/streak";

export interface LessonResult {
  completedAt: ISODate;
  /** meilleur score, en % de bonnes réponses du premier coup */
  bestScore: number;
}

interface ProgressState extends StreakState {
  completedLessons: Record<string, LessonResult>;
  lettersSeen: string[];
  recordActivity: () => void;
  completeLesson: (lessonId: string, score: number) => void;
  markLetterSeen: (letterId: string) => void;
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      streak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      completedLessons: {},
      lettersSeen: [],

      recordActivity: () => set((s) => registerActivity(s, todayISO())),

      completeLesson: (lessonId, score) => {
        const previous = get().completedLessons[lessonId];
        set((s) => ({
          completedLessons: {
            ...s.completedLessons,
            [lessonId]: { completedAt: todayISO(), bestScore: Math.max(score, previous?.bestScore ?? 0) },
          },
        }));
        get().recordActivity();
      },

      markLetterSeen: (letterId) =>
        set((s) => (s.lettersSeen.includes(letterId) ? s : { lettersSeen: [...s.lettersSeen, letterId] })),
    }),
    { name: `${STORAGE_PREFIX}progress`, version: 1, storage: appStorage },
  ),
);
