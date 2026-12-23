import { Link } from "react-router";
import { letters } from "@/lib/content";
import { useProgress } from "@/stores/progress";
import { useSettings } from "@/stores/settings";
import { Icon } from "@/components/ui/Icon";

export function AlphabetPage() {
  const seen = useProgress((s) => s.lettersSeen);
  const style = useSettings((s) => s.translitStyle);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">L'alphabet persan</h1>
        <p className="mt-2 text-stone-700">
          32 lettres, qui s'écrivent <strong>de droite à gauche</strong>. La plupart changent de forme selon leur place
          dans le mot (isolée, début, milieu, fin). Sept lettres ne se lient jamais à la suivante :{" "}
          <span lang="fa" dir="rtl" className="fa text-xl">ا د ذ ر ز ژ و</span>.
        </p>
        <p className="mt-2 text-sm text-stone-600">
          {seen.length} / {letters.length} lettres découvertes · touche une lettre pour l'étudier
        </p>
        <Link to="/alphabet/quiz" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800">
          Faire le quiz<Icon name="arrowRight" size={18} />
        </Link>
      </div>

      {/* La grille suit le sens de lecture persan : la première lettre est en haut à droite. */}
      <ul dir="rtl" className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
        {letters.map((l) => (
          <li key={l.id}>
            <Link
              to={`/alphabet/${l.id}`}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 bg-white shadow-sm hover:border-brand-600 ${seen.includes(l.id) ? "border-brand-100" : "border-transparent"}`}
            >
              <span lang="fa" className="fa text-4xl leading-none text-stone-900">{l.char}</span>
              <span dir="ltr" lang="fr" className="mt-1 text-xs text-stone-700">{style === "standard" ? l.name.romanization : l.name.translit}</span>
              {seen.includes(l.id) && <span className="absolute left-1.5 top-1 text-xs text-brand-700" aria-label="déjà vue"><Icon name="check" size={14} /></span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
