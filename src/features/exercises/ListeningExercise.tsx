/**
 * Écoute : on entend un mot, puis on le choisit parmi plusieurs (« choose »)
 * ou on l'écrit (« transcribe »). Si aucun audio n'est disponible sur
 * l'appareil, l'exercice peut être passé sans pénalité.
 */
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { AudioButton } from "@/components/persian/AudioButton";
import { PersianText } from "@/components/persian/PersianText";
import { shuffle } from "@/lib/random";
import type { PlayResult } from "@/lib/audio";
import { checkWritten } from "./checkAnswer";
import { PersianInput } from "./PersianInput";
import { WritingHelp } from "./WritingHelp";
import { optionClass, vocabOf, type ExerciseProps } from "./types";

export function ListeningExercise({ exercise, vocab, locked, onResult }: ExerciseProps<"listening">) {
  const target = vocabOf(vocab, exercise.vocabId);
  const options = useMemo(() => shuffle(exercise.options ?? []), [exercise.id]);
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [audio, setAudio] = useState<PlayResult | null>(null);

  const check = () => {
    if (locked) return;
    const result = exercise.mode === "choose"
      ? { correct: selected === exercise.vocabId }
      : checkWritten(typed, [target.fa, ...(exercise.acceptedAnswers ?? [])], target);
    onResult({ ...result, expected: target });
  };

  const stateOf = (id: string) => {
    if (!locked) return selected === id ? "selected" : "idle";
    if (id === exercise.vocabId) return "correct";
    return id === selected ? "wrong" : "idle";
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-xl font-bold">
        {exercise.mode === "choose" ? "Écoute et choisis ce que tu entends." : "Écoute et écris ce que tu entends."}
      </h2>

      <div className="flex justify-center">
        <AudioButton src={target.audio} text={target.tts ?? target.fa} big label="Écouter le mot" onResult={setAudio} />
      </div>

      {exercise.mode === "choose" ? (
        <div role="radiogroup" aria-label="Réponses possibles" className="flex flex-col gap-3">
          {options.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={selected === id} disabled={locked} onClick={() => setSelected(id)} className={optionClass(stateOf(id))}>
              <PersianText word={vocabOf(vocab, id)} layers={{ persian: true, translation: false }} />
            </button>
          ))}
        </div>
      ) : (
        <>
          <WritingHelp word={target} disabled={locked} />
          <PersianInput value={typed} onChange={setTyped} onSubmit={check} disabled={locked} label="Ce que tu as entendu, en persan" />
        </>
      )}

      {!locked && (
        <div className="flex flex-col gap-2">
          <Button disabled={exercise.mode === "choose" ? !selected : !typed.trim()} onClick={check}>Vérifier</Button>
          {audio === "unavailable" && (
            <Button variant="ghost" onClick={() => onResult({ correct: false, skipped: true, expected: target })}>
              Pas de son sur cet appareil ? Passer cet exercice
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
