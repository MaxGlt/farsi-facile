import { isCorrectAnswer } from "@/lib/persian";
import { isCorrectTranslit, isLatinInput } from "@/lib/translit";
import type { Word } from "@/schemas/content";

/**
 * Corrige une réponse écrite, en alphabet persan ou en lettres latines.
 * `accepted` peut mêler les deux : ["هستم", "hastam"].
 */
export function checkWritten(input: string, accepted: readonly string[], word?: Pick<Word, "translit">): { correct: boolean; latin: boolean } {
  const latin = isLatinInput(input);
  if (!latin) return { correct: isCorrectAnswer(input, accepted), latin };
  const translits = [...(word ? [word.translit] : []), ...accepted.filter(isLatinInput)];
  return { correct: isCorrectTranslit(input, translits), latin };
}
