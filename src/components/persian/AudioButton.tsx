import { useState } from "react";
import { playPersian, type PlayResult } from "@/lib/audio";
import { Icon } from "@/components/ui/Icon";

export function AudioButton({ src, text, label = "Écouter", big = false, onResult }: {
  src?: string;
  /** texte persan, utilisé par la synthèse vocale si le fichier manque */
  text: string;
  label?: string;
  big?: boolean;
  onResult?: (r: PlayResult) => void;
}) {
  const [status, setStatus] = useState<PlayResult | null>(null);

  const play = async () => {
    const r = await playPersian(src, text);
    setStatus(r);
    onResult?.(r);
  };

  return (
    <span className="inline-flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={play}
        aria-label={label}
        className={`inline-flex items-center justify-center rounded-full bg-brand-100 text-brand-900 hover:bg-brand-600 hover:text-white ${big ? "h-20 w-20" : "h-11 w-11"}`}
      >
        <Icon name="volume" size={big ? 36 : 22} />
      </button>
      {/* Région « live » : le message est annoncé par les lecteurs d'écran. */}
      <span role="status" className="text-xs text-stone-600">
        {status === "unavailable" && "Audio pas encore disponible"}
        {status === "speech" && "Voix de synthèse"}
      </span>
    </span>
  );
}
