/**
 * Champ de saisie + clavier virtuel, en alphabet persan ou en lettres françaises.
 * L'utilisateur peut aussi taper avec le clavier de son appareil : la correction
 * accepte le persan, l'arabe et la translittération (voir checkAnswer.ts).
 */
import { useId, useRef, useState } from "react";
import { useSettings, type KeyboardMode } from "@/stores/settings";
import { VirtualKeyboard } from "./VirtualKeyboard";

const MODES: ReadonlyArray<{ value: KeyboardMode; label: string }> = [
  { value: "fa", label: "Alphabet persan" },
  { value: "latin", label: "Lettres françaises" },
];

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
  const mode = useSettings((s) => s.keyboardMode);
  const update = useSettings((s) => s.update);
  const persian = mode === "fa";

  const changeMode = (next: KeyboardMode) => {
    if (next === mode) return;
    onChange(""); // on ne mélange pas les deux alphabets dans une réponse
    update({ keyboardMode: next });
  };

  const toggleKeyboard = () => {
    const show = !showKeyboard;
    setShowKeyboard(show);
    // Le clavier du téléphone ne s'ouvre que si le champ REPREND le focus, avec le bon inputMode.
    const el = ref.current;
    if (!el) return;
    el.inputMode = show ? "none" : "text";
    el.blur();
    el.focus();
  };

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
      <div role="group" aria-label="Écrire avec" className="grid grid-cols-2 gap-1 rounded-xl bg-stone-200 p-1">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            aria-pressed={mode === m.value}
            disabled={disabled}
            onClick={() => changeMode(m.value)}
            className={`min-h-11 rounded-lg px-2 text-sm font-semibold transition-colors ${mode === m.value ? "bg-brand-700 text-white" : "text-stone-700 hover:bg-stone-100"}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        ref={ref}
        id={id}
        lang={persian ? "fa" : "fa-Latn"}
        dir={persian ? "rtl" : "ltr"}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode={showKeyboard ? "none" : "text"}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit()}
        className={`h-16 w-full rounded-xl border-2 border-stone-300 bg-white px-4 focus:border-brand-600 disabled:bg-stone-100 ${persian ? "fa text-3xl !leading-normal" : "text-2xl"}`}
      />
      {!persian && (
        <p className="text-sm text-stone-700">
          Écris comme tu prononces. Les accents sont facultatifs, et « ch » ou « sh » conviennent.
        </p>
      )}
      {showKeyboard && !disabled && <VirtualKeyboard mode={mode} onKey={insert} onBackspace={backspace} />}
      {!disabled && (
        <button type="button" className="min-h-11 self-center text-sm font-medium text-brand-800 underline" onClick={toggleKeyboard}>
          {showKeyboard ? "Utiliser le clavier de mon appareil" : "Afficher le clavier du site"}
        </button>
      )}
    </div>
  );
}
