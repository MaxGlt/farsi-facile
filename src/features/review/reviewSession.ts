/** Logique pure de la reprise d'une révision après un rechargement de la page. */
import type { ISODate } from "@/lib/dates";
import { isIndex, isRecord, isStringArray } from "@/lib/session";

export interface ReviewSession {
  /** jour de la session : le lendemain, on repart des cartes à réviser */
  date: ISODate;
  queue: string[];
  /** nombre de cartes au départ, sans celles qui reviennent après un oubli */
  initialSize: number;
  pos: number;
  /** cartes déjà remises en fin de file */
  requeued: string[];
}

/** Relit une révision enregistrée ; null si elle date d'un autre jour ou cite un mot disparu. */
export function restoreReview(raw: unknown, today: ISODate, isKnown: (id: string) => boolean): ReviewSession | null {
  if (!isRecord(raw) || raw.date !== today) return null;
  const { queue, initialSize, pos, requeued } = raw;
  // Une file vide est recalculée : des cartes ont pu être ajoutées depuis.
  if (!isStringArray(queue) || queue.length === 0 || !queue.every(isKnown) || !isStringArray(requeued)) return null;
  if (!isIndex(pos, queue.length) || !isIndex(initialSize, queue.length)) return null;
  return { date: today, queue, initialSize, pos, requeued };
}
