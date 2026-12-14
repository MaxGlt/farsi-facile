/**
 * Champ de saisie persan + clavier virtuel.
 * L'utilisateur peut aussi taper avec son clavier physique (persan ou arabe) :
 * la correction normalise les deux (voir lib/persian.ts).
 */
import { useId, useRef, useState } from "react";
import { VirtualKeyboard } from "./VirtualKeyboard";

export function PersianInput({ value, onChange, onSubmit, disabled, label }: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const id = useId();
  // Sur mobile, le clavier virtuel est affiché par défaut (le clavier système est rarement en persan).
  const [showKeyboard, setShowKeyboard] = useState(true);

  /** Insère le texte à la position du curseur, pas seulement à la fin. */
  const insert = (text: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => el?.setSelectionRange(start + text.length, start + text.length));
  };

  const backspace = () => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    if (start !== end) return onChange(value.slice(0, start) + value.slice(end));
    if (start === 0) return;
    // Array.from découpe par point de code : on n'efface jamais une moitié de caractère.
    const before = Array.from(value.slice(0, start));
    before.pop();
    const pos = before.join("").length;
    onChange(before.join("") + value.slice(end));
    requestAnimationFrame(() => el?.setSelectionRange(pos, pos));
  };

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        ref={ref}
        id={id}
        lang="fa"
        dir="rtl"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode={showKeyboard ? "none" : "text"}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit()}
        className="fa w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-2 text-3xl focus:border-brand-600 disabled:bg-stone-100"
      />
      <button type="button" className="self-start text-sm font-medium text-brand-800 underline" onClick={() => setShowKeyboard((v) => !v)}>
        {showKeyboard ? "Utiliser mon propre clavier" : "Afficher le clavier persan"}
      </button>
      {showKeyboard && !disabled && <VirtualKeyboard onKey={insert} onBackspace={backspace} />}
    </div>
  );
}
