/**
 * QCM, dans les deux sens :
 *  - fr-to-fa : consigne en français, options en persan (sans traduction !)
 *  - fa-to-fr : mot persan affiché (+ audio), options en français
 */
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { AudioButton } from "@/components/persian/AudioButton";
import { PersianText } from "@/components/persian/PersianText";
import { MixedText } from "@/components/persian/MixedText";
import { shuffle } from "@/lib/random";
import { optionClass, vocabOf, type ExerciseProps } from "./types";

export function McqExercise({ exercise, vocab, locked, onResult }: ExerciseProps<"mcq">) {
  // Ordre mélangé une seule fois par exercice (sinon il changerait à chaque rendu).
  const options = useMemo(() => shuffle(exercise.options), [exercise.id]);
  const [selected, setSelected] = useState<string | null>(null);
  const answer = vocabOf(vocab, exercise.answer);
  const faToFr = exercise.direction === "fa-to-fr";

  const stateOf = (id: string) => {
    if (!locked) return selected === id ? "selected" : "idle";
    if (id === exercise.answer) return "correct";
    return id === selected ? "wrong" : "idle";
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-xl font-bold"><MixedText text={exercise.promptFr} /></h2>

      {faToFr && (
        <div className="flex items-center justify-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
          <AudioButton src={answer.audio} text={answer.tts ?? answer.fa} />
          <PersianText word={answer} size="lg" layers={{ translation: false }} />
        </div>
      )}

      <div role="radiogroup" aria-label="Réponses possibles" className="flex flex-col gap-3">
        {options.map((id) => {
          const v = vocabOf(vocab, id);
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected === id}
              disabled={locked}
              onClick={() => setSelected(id)}
              className={optionClass(stateOf(id))}
            >
              {faToFr ? (
                <span className="text-lg">{v.fr}</span>
              ) : (
                <PersianText word={v} size="md" layers={{ persian: true, translation: false }} />
              )}
            </button>
          );
        })}
      </div>

      {!locked && (
        <Button disabled={!selected} onClick={() => onResult({ correct: selected === exercise.answer, expected: answer })}>
          Vérifier
        </Button>
      )}
    </div>
  );
}
