import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { isCorrectAnswer } from "@/lib/persian";
import { PersianInput } from "./PersianInput";
import type { ExerciseProps } from "./types";

export function TypingExercise({ exercise, locked, onResult }: ExerciseProps<"typing">) {
  const [value, setValue] = useState("");
  const check = () => {
    if (locked || !value.trim()) return;
    onResult({ correct: isCorrectAnswer(value, [exercise.answer, ...(exercise.acceptedAnswers ?? [])]), expected: exercise.answer });
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-xl font-bold">{exercise.promptFr}</h2>
      <PersianInput value={value} onChange={setValue} onSubmit={check} disabled={locked} label="Ta réponse en persan" />
      {!locked && <Button disabled={!value.trim()} onClick={check}>Vérifier</Button>}
    </div>
  );
}
