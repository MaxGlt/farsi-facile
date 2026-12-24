import { Button } from "@/components/ui/Button";
import { DisplayToggles } from "@/components/persian/DisplayToggles";
import { PersianText } from "@/components/persian/PersianText";
import { vocabById } from "@/lib/content";
import { clearAllAppData } from "@/lib/storage";
import { useSettings, type TranslitStyle } from "@/stores/settings";
import { BackupPanel } from "./BackupPanel";

const STYLES: ReadonlyArray<{ value: TranslitStyle; label: string; example: string }> = [
  { value: "fr", label: "Francisée", example: "khodâhâfez, chab, tchây" },
  { value: "standard", label: "Standard (dictionnaires)", example: "xodāhāfez, šab, čāy" },
];

export function SettingsPage() {
  const { translitStyle, update } = useSettings();
  const sample = vocabById.get("hal-e-shoma-chetor-ast");

  const reset = () => {
    if (window.confirm("Effacer toute ta progression (leçons, révisions, série) ? Cette action est définitive.")) {
      clearAllAppData();
      window.location.reload();
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Réglages</h1>

      <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm">
        <DisplayToggles />
        <fieldset>
          <legend className="mb-2 font-semibold">Translittération</legend>
          <div className="flex flex-col gap-2">
            {STYLES.map((s) => (
              <label key={s.value} className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-stone-200 p-3 has-[:checked]:border-brand-700">
                <input type="radio" name="translit" value={s.value} checked={translitStyle === s.value} onChange={() => update({ translitStyle: s.value })} className="mt-1 h-4 w-4 accent-brand-700" />
                <span>
                  <span className="block font-medium">{s.label}</span>
                  <span className="text-sm text-stone-600">{s.example}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {sample && (
          <div className="rounded-2xl bg-stone-50 p-4">
            <p className="mb-2 text-sm text-stone-600">Aperçu :</p>
            <PersianText word={sample} size="lg" />
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Mes données</h2>
        <p className="text-sm text-stone-700">
          Ta progression est enregistrée uniquement sur cet appareil, dans ce navigateur. Rien n'est envoyé à un serveur.
        </p>
        <BackupPanel />
        <Button variant="danger" onClick={reset} className="self-start">Réinitialiser ma progression</Button>
      </section>

      <section className="text-sm text-stone-600">
        <p>Farsi Facile est un projet libre : code sous licence MIT, contenus sous licence CC BY-SA 4.0.</p>
        <p>Police : Vazirmatn (SIL Open Font License).</p>
      </section>
    </div>
  );
}
