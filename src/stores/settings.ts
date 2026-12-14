/** Préférences d'affichage : les trois « couches » activables + options. */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { appStorage, STORAGE_PREFIX } from "@/lib/storage";

export type TranslitStyle = "fr" | "standard";

export interface DisplaySettings {
  showPersian: boolean;
  showTranslit: boolean;
  showTranslation: boolean;
  /** affiche les voyelles courtes (harakat) : utile au début, à retirer ensuite */
  showVowels: boolean;
  translitStyle: TranslitStyle;
}

interface SettingsState extends DisplaySettings {
  update: (patch: Partial<DisplaySettings>) => void;
}

export const DEFAULT_SETTINGS: DisplaySettings = {
  showPersian: true,
  showTranslit: true,
  showTranslation: true,
  showVowels: true,
  translitStyle: "fr",
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
    }),
    { name: `${STORAGE_PREFIX}settings`, version: 1, storage: appStorage },
  ),
);
