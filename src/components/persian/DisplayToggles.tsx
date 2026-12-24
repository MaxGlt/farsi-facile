/** Interrupteurs des couches d'affichage, réutilisés en leçon, en révision et dans les réglages. */
import { useSettings, type DisplaySettings } from "@/stores/settings";
import { Icon } from "@/components/ui/Icon";

const TOGGLES: ReadonlyArray<{ key: keyof Omit<DisplaySettings, "translitStyle" | "reviewMode" | "keyboardMode">; label: string }> = [
  { key: "showPersian", label: "Persan" },
  { key: "showVowels", label: "Voyelles" },
  { key: "showTranslit", label: "Translittération" },
  { key: "showTranslation", label: "Traduction" },
];

export function DisplayToggles({ compact = false }: { compact?: boolean }) {
  const settings = useSettings();
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className={compact ? "sr-only" : "mb-2 font-semibold"}>Afficher</legend>
      {TOGGLES.map(({ key, label }) => {
        const on = settings[key];
        return (
          <button
            key={key}
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => settings.update({ [key]: !on })}
            className={`min-h-9 rounded-full border-2 px-3 text-sm font-medium ${on ? "border-brand-700 bg-brand-700 text-white" : "border-stone-300 bg-white text-stone-700"}`}
          >
            {on && <Icon name="check" size={16} className="-mt-0.5 me-1 inline" />}
            {label}
          </button>
        );
      })}
    </fieldset>
  );
}
