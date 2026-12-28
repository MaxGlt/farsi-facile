/**
 * Remettre les mots dans l'ordre : on touche les étiquettes une à une pour
 * former la phrase, de droite à gauche. Toucher une étiquette placée la retire.
 * Utilisable au clavier : les étiquettes de départ restent en place une fois
 * utilisées, le focus n'est donc jamais perdu.
 */
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { MixedText } from "@/components/persian/MixedText";
import { useSettings } from "@/stores/settings";
import { vocabOf, type ExerciseProps } from "./types";
import { isCorrectOrder, shuffleTiles, toTiles, type Tile } from "./wordOrder";

export function OrderExercise({ exercise, vocab, locked, onResult }: ExerciseProps<"order">) {
  const word = vocabOf(vocab, exercise.vocabId);
  const solution = useMemo(() => toTiles(word), [word]);
  const bank = useMemo(() => shuffleTiles(solution), [solution]);
  const [placed, setPlaced] = useState<readonly Tile[]>([]);
  const bankButtons = useRef(new Map<number, HTMLButtonElement | null>());
  const showVowels = useSettings((s) => s.showVowels);
  const showTranslit = useSettings((s) => s.showTranslit);
  const translitStyle = useSettings((s) => s.translitStyle);

  const isPlaced = (tile: Tile) => placed.some((t) => t.id === tile.id);
  const toggle = (tile: Tile) => setPlaced(isPlaced(tile) ? placed.filter((t) => t.id !== tile.id) : [...placed, tile]);
  const complete = placed.length === solution.length;
  const correct = isCorrectOrder(placed, solution);

  const label = (tile: Tile) => (
    <>
      <span lang="fa" dir="rtl" className="fa block text-2xl font-medium">{showVowels ? tile.faVowelled : tile.fa}</span>
      {showTranslit && (
        <span lang="fa-Latn" dir="ltr" className="block text-sm italic text-brand-800">
          {translitStyle === "standard" ? tile.romanization : tile.translit}
        </span>
      )}
    </>
  );
  const tileClass = "min-h-14 rounded-2xl border-2 px-4 py-2 text-center transition-colors";
  const placedColor = !locked ? "border-brand-700 bg-brand-50" : correct ? "border-green-700 bg-green-50" : "border-red-700 bg-red-50";

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold"><MixedText text={exercise.promptFr} /></h2>
        <p className="mt-1 text-stone-700">Touche les mots dans l'ordre. Le persan se lit de droite à gauche.</p>
      </div>

      <ol dir="rtl" aria-label="Ta phrase" className="flex min-h-24 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-stone-300 bg-white p-3">
        {placed.map((tile) => (
          <li key={tile.id}>
            <button
              type="button"
              disabled={locked}
              onClick={() => {
                toggle(tile);
                bankButtons.current.get(tile.id)?.focus();
              }}
              className={`${tileClass} ${placedColor}`}
            >
              {label(tile)}
              <span className="sr-only" lang="fr">, retirer</span>
            </button>
          </li>
        ))}
      </ol>

      <ul dir="rtl" aria-label="Mots à placer" className="flex flex-wrap justify-center gap-2">
        {bank.map((tile) => (
          <li key={tile.id}>
            <button
              ref={(el) => { bankButtons.current.set(tile.id, el); }}
              type="button"
              disabled={locked}
              aria-pressed={isPlaced(tile)}
              onClick={() => toggle(tile)}
              className={`${tileClass} ${isPlaced(tile) ? "border-stone-200 bg-stone-100 opacity-40" : "border-stone-300 bg-white hover:border-brand-600"}`}
            >
              {label(tile)}
            </button>
          </li>
        ))}
      </ul>

      {!locked && <Button disabled={!complete} onClick={() => onResult({ correct, expected: word })}>Vérifier</Button>}
    </div>
  );
}
