import { Icon } from "@/components/ui/Icon";

/**
 * Clavier persan virtuel, disposition standard ISIRI 9147 (celle de Windows,
 * macOS et Android en persan) : l'utilisateur apprend directement la
 * disposition qu'il retrouvera sur son propre appareil.
 */
const ROWS: readonly (readonly string[])[] = [
  ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "چ"],
  ["ش", "س", "ی", "ب", "ل", "ا", "ت", "ن", "م", "ک", "گ"],
  ["ظ", "ط", "ز", "ر", "ذ", "د", "پ", "و"],
  ["آ", "ژ", "ء", "،", "؟"],
];

export const ZWNJ = "‌";

export function VirtualKeyboard({ onKey, onBackspace }: { onKey: (text: string) => void; onBackspace: () => void }) {
  const keyClass = "fa flex h-11 min-w-0 flex-1 items-center justify-center rounded-lg bg-white text-xl shadow-sm ring-1 ring-stone-300 hover:bg-brand-50 active:bg-brand-100";
  return (
    <div role="group" aria-label="Clavier persan" dir="rtl" className="flex select-none flex-col gap-1.5 rounded-2xl bg-stone-200 p-2">
      {ROWS.map((row, i) => (
        <div key={i} className="flex gap-1">
          {row.map((k) => (
            // onMouseDown + preventDefault : le champ de saisie garde le focus (et le curseur).
            <button key={k} type="button" lang="fa" className={keyClass} onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(k)}>
              {k}
            </button>
          ))}
        </div>
      ))}
      <div className="flex gap-1">
        <button type="button" className={`${keyClass} !flex-[1.5] text-sm`} onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(ZWNJ)} aria-label="Demi-espace (ZWNJ)" title="Demi-espace : sépare deux parties d'un mot sans les lier (ex. می‌خواهم)">
          <span lang="fr" className="font-sans text-xs">demi-espace</span>
        </button>
        <button type="button" className={`${keyClass} !flex-[3]`} onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(" ")} aria-label="Espace">
          <span aria-hidden="true" className="font-sans text-sm">espace</span>
        </button>
        <button type="button" className={`${keyClass} !flex-[1.5]`} onMouseDown={(e) => e.preventDefault()} onClick={onBackspace} aria-label="Effacer">
          <Icon name="backspace" size={22} />
        </button>
      </div>
    </div>
  );
}
