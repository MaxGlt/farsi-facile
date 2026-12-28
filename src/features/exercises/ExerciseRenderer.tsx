/**
 * Aiguillage : choisit le composant selon `exercise.type`.
 * Pour ajouter un type d'exercice : 1) le déclarer dans schemas/content.ts,
 * 2) créer son composant, 3) ajouter un `case` ici. TypeScript signale
 * l'oubli grâce au contrôle d'exhaustivité (`never`).
 */
import type { Exercise, VocabItem } from "@/schemas/content";
import { ListeningExercise } from "./ListeningExercise";
import { MatchExercise } from "./MatchExercise";
import { McqExercise } from "./McqExercise";
import { OrderExercise } from "./OrderExercise";
import { TypingExercise } from "./TypingExercise";
import type { ExerciseResult } from "./types";

export function ExerciseRenderer(props: {
  exercise: Exercise;
  vocab: ReadonlyMap<string, VocabItem>;
  locked: boolean;
  onResult: (r: ExerciseResult) => void;
}) {
  const { exercise, ...rest } = props;
  switch (exercise.type) {
    case "mcq":
      return <McqExercise exercise={exercise} {...rest} />;
    case "match":
      return <MatchExercise exercise={exercise} {...rest} />;
    case "typing":
      return <TypingExercise exercise={exercise} {...rest} />;
    case "listening":
      return <ListeningExercise exercise={exercise} {...rest} />;
    case "order":
      return <OrderExercise exercise={exercise} {...rest} />;
    default: {
      const unknown: never = exercise;
      throw new Error(`Type d'exercice inconnu : ${JSON.stringify(unknown)}`);
    }
  }
}
