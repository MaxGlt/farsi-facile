/**
 * Association : colonne de mots persans ↔ colonne de traductions ou d'images.
 * On touche un élément de chaque colonne ; une paire juste se valide, une
 * paire fausse compte une erreur. Utilisable au clavier (ce sont des boutons).
 */
import { useEffect, useMemo, useState } from "react";
import { PersianText } from "@/components/persian/PersianText";
import { MixedText } from "@/components/persian/MixedText";
import { shuffle } from "@/lib/random";
import { vocabOf, type ExerciseProps } from "./types";

export function MatchExercise({ exercise, vocab, locked, onResult }: ExerciseProps<"match">) {
  const left = useMemo(() => shuffle(exercise.pairs.map((p) => p.vocabId)), [exercise.id]);
  const right = useMemo(() => shuffle(exercise.pairs), [exercise.id]);
  const [selLeft, setSelLeft] = useState<string | null>(null);
  const [selRight, setSelRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<ReadonlySet<string>>(new Set());
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState("");

  // Dès qu'un élément est choisi de chaque côté, on évalue la paire.
  useEffect(() => {
    if (!selLeft || !selRight) return;
    if (selLeft === selRight) {
      const next = new Set(matched).add(selLeft);
      setMatched(next);
      setMessage(`Paire trouvée : ${vocabOf(vocab, selLeft).fr}`);
      if (next.size === exercise.pairs.length) onResult({ correct: mistakes === 0 });
    } else {
      setMistakes((m) => m + 1);
      setWrong(selRight);
      setMessage("Ce n'est pas la bonne paire, réessaie.");
      setTimeout(() => setWrong(null), 600);
    }
    setSelLeft(null);
    setSelRight(null);
  }, [selLeft, selRight]);

  const cell = (id: string, selected: boolean, isWrong: boolean) => {
    const done = matched.has(id);
    return `flex min-h-16 w-full items-center justify-center rounded-2xl border-2 px-3 py-2 transition-colors ${
      done ? "border-green-700 bg-green-50 opacity-60"
      : isWrong ? "border-red-700 bg-red-50"
      : selected ? "border-brand-700 bg-brand-50"
      : "border-stone-300 bg-white hover:border-brand-600"
    }`;
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-xl font-bold"><MixedText text={exercise.promptFr} /></h2>
      <div className="grid grid-cols-2 gap-3">
        <ul className="flex flex-col gap-3" aria-label="Mots persans">
          {left.map((id) => (
            <li key={id}>
              <button type="button" disabled={locked || matched.has(id)} aria-pressed={selLeft === id} onClick={() => setSelLeft(id)} className={cell(id, selLeft === id, false)}>
                <PersianText word={vocabOf(vocab, id)} size="sm" layers={{ persian: true, translation: false }} />
              </button>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-3" aria-label="Traductions">
          {right.map(({ vocabId, with: kind }) => {
            const v = vocabOf(vocab, vocabId);
            return (
              <li key={vocabId}>
                <button type="button" disabled={locked || matched.has(vocabId)} aria-pressed={selRight === vocabId} onClick={() => setSelRight(vocabId)} className={cell(vocabId, selRight === vocabId, wrong === vocabId)}>
                  {kind === "image" && v.image ? (
                    <img src={import.meta.env.BASE_URL + v.image} alt={v.fr} className="h-12 w-12" />
                  ) : (
                    <span>{v.fr}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p role="status" className="min-h-6 text-center text-sm text-stone-700">{message}</p>
    </div>
  );
}
