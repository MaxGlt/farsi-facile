import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { KeyboardMode } from "@/stores/settings";

export const ZWNJ = "‌";

/**
 * Clavier persan : lettres dans la disposition standard ISIRI 9147 (celle de
 * Windows, macOS et Android en persan). L'utilisateur apprend directement la
 * disposition qu'il retrouvera sur son propre appareil.
 */
const PERSIAN_ROWS: readonly (readonly string[])[] = [
  ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "چ"],
  ["ش", "س", "ی", "ب", "ل", "ا", "ت", "ن", "م", "ک", "گ"],
  ["ظ", "ط", "ز", "ر", "ذ", "د", "پ", "و"],
];

/** Clavier français (AZERTY), pour écrire le persan comme il se prononce. */
const LATIN_ROWS: readonly (readonly string[])[] = [
  ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m"],
  ["w", "x", "c", "v", "b", "n", "'", "-"],
];
/** Lettres accentuées : facultatives pour la correction, mais utiles pour écrire « salâm ». */
const LATIN_ACCENTS: readonly string[] = ["â", "é", "è", "ê", "ë", "î", "ï", "ô", "û", "ç"];

export function VirtualKeyboard({ mode, onKey, onBackspace }: {
  mode: KeyboardMode;
  onKey: (text: string) => void;
  onBackspace: () => void;
}) {
  const persian = mode === "fa";
  const lang = persian ? "fa" : "fa-Latn";
  const letter = (k: string) => (
    <Key key={k} lang={lang} className={persian ? "fa text-lg sm:text-2xl" : "text-xl"} onPress={() => onKey(k)}>{k}</Key>
  );
  const [top, middle, bottom] = persian ? PERSIAN_ROWS : LATIN_ROWS;

  return (
    <div
      role="group"
      aria-label={persian ? "Clavier persan" : "Clavier français"}
      dir={persian ? "rtl" : "ltr"}
      className="-mx-2 flex touch-manipulation select-none flex-col gap-2 rounded-2xl bg-stone-200 px-1.5 py-2 sm:mx-0 sm:p-3"
    >
      {!persian && <Row>{LATIN_ACCENTS.map(letter)}</Row>}
      <Row>{top!.map(letter)}</Row>
      <Row>{middle!.map(letter)}</Row>
      <Row>
        {bottom!.map(letter)}
        <Key tone="action" className="!flex-[1.6]" label="Effacer" onPress={onBackspace}><Icon name="backspace" size={22} /></Key>
      </Row>
      <Row>
        {persian && ["آ", "ژ", "ء"].map(letter)}
        {persian && (
          <Key tone="action" className="!flex-[1.7] text-[0.65rem] sm:text-xs leading-tight" label="Demi-espace (ZWNJ)" title="Demi-espace : sépare deux parties d'un mot sans les lier (ex. می‌خواهم)" onPress={() => onKey(ZWNJ)}>
            <span lang="fr" dir="ltr">demi-<br />espace</span>
          </Key>
        )}
        <Key className="!flex-[3.5] text-sm text-stone-600" label="Espace" onPress={() => onKey(" ")}>espace</Key>
        {persian && ["،", "؟"].map(letter)}
      </Row>
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex gap-1 sm:gap-1.5">{children}</div>;
}

function Key({ children, onPress, label, title, lang, tone = "letter", className = "" }: {
  children: ReactNode;
  onPress: () => void;
  label?: string;
  title?: string;
  lang?: string;
  tone?: "letter" | "action";
  className?: string;
}) {
  return (
    <button
      type="button"
      lang={lang}
      aria-label={label}
      title={title}
      // onMouseDown + preventDefault : le champ de saisie garde le focus (et le curseur).
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPress}
      className={`flex h-12 min-w-0 flex-1 items-center justify-center rounded-lg border-b-2 font-medium transition-colors active:translate-y-px active:border-brand-700 active:bg-brand-100 ${
        tone === "action" ? "border-stone-400 bg-stone-300 text-stone-800 hover:bg-stone-100" : "border-stone-300 bg-white text-stone-900 hover:bg-brand-50"
      } ${className}`}
    >
      {children}
    </button>
  );
}
