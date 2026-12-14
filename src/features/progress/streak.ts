/** Logique pure de la « série de jours » (streak). */
import { diffDays, type ISODate } from "@/lib/dates";

export interface StreakState {
  streak: number;
  longestStreak: number;
  lastActiveDate: ISODate | null;
}

/** Met à jour la série quand l'utilisateur a une activité aujourd'hui. */
export function registerActivity(s: StreakState, today: ISODate): StreakState {
  if (s.lastActiveDate === today) return s;
  const continues = s.lastActiveDate !== null && diffDays(s.lastActiveDate, today) === 1;
  const streak = continues ? s.streak + 1 : 1;
  return { streak, longestStreak: Math.max(s.longestStreak, streak), lastActiveDate: today };
}

/** Série affichée : elle tombe à 0 si l'utilisateur a manqué plus d'un jour. */
export function displayedStreak(s: StreakState, today: ISODate): number {
  if (!s.lastActiveDate) return 0;
  return diffDays(s.lastActiveDate, today) <= 1 ? s.streak : 0;
}
