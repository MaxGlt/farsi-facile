import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { checkWritten } from "./checkAnswer";
import { PersianInput } from "./PersianInput";
import { useSettings } from "@/stores/settings";
import type { Word } from "@/schemas/content";
import { vocabOf, type ExerciseProps } from "./types";
import { WritingHelp } from "./WritingHelp";
import { MixedText } from "@/components/persian/MixedText";

export function TypingExercise({ exercise, vocab, locked, onResult }: ExerciseProps<"typing">) {
  const [value, setValue] = useState("");
  const translitStyle = useSettings((s) => s.translitStyle);
  const keyboardMode = useSettings((s) => s.keyboardMode);
  // Mot attendu : celui du vocabulaire, ou l'indice fourni par l'exercice.
  const word: Word | undefined = exercise.vocabId ? vocabOf(vocab, exercise.vocabId) : exercise.hint;
  const check = () => {
    if (locked || !value.trim()) return;
    onResult({ ...checkWritten(value, [exercise.answer, ...(exercise.acceptedAnswers ?? [])], word), expected: word ?? exercise.answer });
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold"><MixedText text={exercise.promptFr} /></h2>
        {/* En lettres françaises, la prononciation EST la réponse : on ne la donne pas d'emblée. */}
        {word && keyboardMode === "fa" && (
          <p className="mt-1 text-stone-700">
            Ça se prononce <span lang="fa-Latn" className="font-medium italic text-brand-800">{translitStyle === "standard" ? word.romanization : word.translit}</span>.
          </p>
        )}
      </div>
      {word && <WritingHelp word={word} disabled={locked} />}
      <PersianInput value={value} onChange={setValue} onSubmit={check} disabled={locked} label="Ta réponse en persan" />
      {!locked && <Button disabled={!value.trim()} onClick={check}>Vérifier</Button>}
    </div>
  );
}
