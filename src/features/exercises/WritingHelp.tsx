/**
 * Aide pour les exercices où l'on écrit en persan : un débutant qui ne
 * connaît pas encore toutes les lettres peut afficher le mot et le recopier
 * au clavier. C'est un entraînement à l'écriture, pas un piège.
 */
import { useState } from "react";
import { PersianText } from "@/components/persian/PersianText";
import type { Word } from "@/schemas/content";

export function WritingHelp({ word, disabled }: { word: Word; disabled: boolean }) {
  const [shown, setShown] = useState(false);

  if (shown) {
    return (
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <p className="mb-1 text-sm font-semibold text-stone-700">Modèle à recopier</p>
        <PersianText word={word} size="lg" layers={{ persian: true, translit: true, translation: false }} />
      </div>
    );
  }
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setShown(true)}
      className="self-start text-sm font-medium text-brand-800 underline hover:text-brand-900 disabled:opacity-50"
    >
      Je ne sais pas encore l'écrire : voir le modèle
    </button>
  );
}
