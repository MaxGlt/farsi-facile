/** Cartes de répétition espacée, indexées par id de vocabulaire. */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { todayISO } from "@/lib/dates";
import { appStorage, STORAGE_PREFIX } from "@/lib/storage";
import { createCard, reviewCard, type Grade, type SrsCard } from "@/features/review/sm2";

interface SrsState {
  cards: Record<string, SrsCard>;
  /** Ajoute les mots d'une leçon terminée (ignore ceux déjà présents). */
  addCards: (vocabIds: readonly string[]) => void;
  grade: (vocabId: string, grade: Grade) => void;
}

export const useSrs = create<SrsState>()(
  persist(
    (set) => ({
      cards: {},
      addCards: (ids) =>
        set((s) => {
          const today = todayISO();
          const cards = { ...s.cards };
          for (const id of ids) cards[id] ??= createCard(id, today);
          return { cards };
        }),
      grade: (id, grade) =>
        set((s) => {
          const card = s.cards[id];
          return card ? { cards: { ...s.cards, [id]: reviewCard(card, grade, todayISO()) } } : s;
        }),
    }),
    { name: `${STORAGE_PREFIX}srs`, version: 1, storage: appStorage },
  ),
);
