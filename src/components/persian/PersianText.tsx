/**
 * Affichage trilingue d'un mot ou d'une phrase :
 *   persan (RTL)  ·  translittération (LTR)  ·  traduction française (LTR)
 *
 * Chaque couche suit les réglages de l'utilisateur, mais un exercice peut la
 * forcer (`layers`) : on ne doit pas afficher la traduction dans un QCM dont
 * c'est justement la réponse.
 *
 * Chaque couche est un bloc séparé avec son propre `lang` et `dir` : c'est la
 * façon la plus robuste d'éviter les mélanges RTL/LTR (algorithme bidi) et de
 * permettre aux lecteurs d'écran de changer de voix.
 */
import type { Word } from "@/schemas/content";
import { useSettings } from "@/stores/settings";

type Size = "sm" | "md" | "lg" | "xl";

const FA_SIZE: Record<Size, string> = { sm: "text-xl", md: "text-2xl", lg: "text-4xl", xl: "text-6xl" };
const LATIN_SIZE: Record<Size, string> = { sm: "text-sm", md: "text-base", lg: "text-lg", xl: "text-xl" };

export interface PersianTextProps {
  word: Word;
  size?: Size;
  layers?: Partial<{ persian: boolean; translit: boolean; translation: boolean }>;
  align?: "center" | "start";
}

export function PersianText({ word, size = "md", layers = {}, align = "center" }: PersianTextProps) {
  const s = useSettings();
  const showPersian = layers.persian ?? s.showPersian;
  const showTranslit = layers.translit ?? s.showTranslit;
  const showTranslation = layers.translation ?? s.showTranslation;
  const translit = s.translitStyle === "standard" ? word.romanization : word.translit;

  return (
    <div className={align === "center" ? "text-center" : "text-start"}>
      {showPersian && (
        <p lang="fa" dir="rtl" className={`fa font-medium text-stone-900 ${FA_SIZE[size]}`}>
          {s.showVowels ? word.faVowelled : word.fa}
        </p>
      )}
      {showTranslit && (
        <p lang="fa-Latn" className={`italic text-brand-800 ${LATIN_SIZE[size]}`}>
          {translit}
        </p>
      )}
      {showTranslation && <p className={`text-stone-700 ${LATIN_SIZE[size]}`}>{word.fr}</p>}
    </div>
  );
}
