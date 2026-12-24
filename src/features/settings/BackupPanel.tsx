/** Export et import de la progression, pour changer d'appareil ou garder une copie. */
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { todayISO } from "@/lib/dates";
import { useProgress } from "@/stores/progress";
import { useSrs } from "@/stores/srs";
import { mergeBackup, parseBackup, serializeBackup, type BackupData } from "./backup";

const currentData = (): BackupData => ({ progress: useProgress.getState(), cards: useSrs.getState().cards });

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

export function BackupPanel() {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const exportData = () => {
    const today = todayISO();
    const url = URL.createObjectURL(new Blob([serializeBackup(currentData(), today)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `farsi-facile-${today}.json`;
    link.click();
    // Laisse au navigateur le temps de lancer le téléchargement.
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage({ ok: true, text: "Sauvegarde créée : le fichier est dans tes téléchargements." });
  };

  const importData = async (e: ChangeEvent<HTMLInputElement>) => {
    const field = e.target;
    const file = field.files?.[0];
    if (!file) return;
    const imported = parseBackup(await file.text().catch(() => ""));
    field.value = ""; // permet de choisir à nouveau le même fichier
    if (!imported) {
      setMessage({ ok: false, text: "Ce fichier n'est pas une sauvegarde Farsi Facile valide. Rien n'a été modifié." });
      return;
    }
    const { progress, cards } = mergeBackup(currentData(), imported);
    useProgress.setState(progress);
    useSrs.setState({ cards });
    const lessons = plural(Object.keys(progress.completedLessons).length, "leçon terminée", "leçons terminées");
    const words = plural(Object.keys(cards).length, "mot en révision", "mots en révision");
    setMessage({ ok: true, text: `Import réussi. Tu as maintenant ${lessons} et ${words}.` });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-stone-700">
        Pour changer d'appareil ou garder une copie, exporte ta progression dans un fichier, puis importe-le ailleurs. L'import complète ta progression actuelle, sans rien effacer. Les réglages et les leçons en cours ne sont pas inclus.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={exportData}>Exporter ma progression</Button>
        <Button variant="secondary" onClick={() => input.current?.click()}>Importer une sauvegarde</Button>
        <input ref={input} type="file" accept=".json,application/json" onChange={importData} hidden aria-label="Fichier de sauvegarde" />
      </div>
      <p role="status" className={`text-sm font-medium ${message?.ok ? "text-green-800" : "text-red-700"}`}>{message?.text}</p>
    </div>
  );
}
