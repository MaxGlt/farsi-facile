/**
 * Encadré « Le saviez-vous ? » : une anecdote culturelle ou historique,
 * toujours accompagnée de ses sources (lien cliquable quand il y en a un).
 */
import type { Anecdote } from "@/schemas/content";

/** Suite de mots en écriture persane (lettres, signes, demi-espaces), espaces compris entre deux mots. */
const PERSIAN_RUN = /([\u0600-\u06FF\u200C]+(?:[ \u200C]+[\u0600-\u06FF\u200C]+)*)/;

/**
 * Isole chaque passage persan d'un texte français : sens de lecture droite-gauche
 * et police persane, sans perturber la ponctuation française qui l'entoure.
 */
function MixedText({ text }: { text: string }) {
  return (
    <>
      {text.split(PERSIAN_RUN).map((part, i) =>
        i % 2 === 1 ? (
          <bdi key={i} lang="fa" dir="rtl" className="font-fa text-[1.1em]">{part}</bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function AnecdoteCard({ anecdote, compact = false }: { anecdote: Anecdote; compact?: boolean }) {
  return (
    <aside aria-label="Le saviez-vous ?" className={`w-full rounded-2xl border border-stone-200 bg-white text-left ${compact ? "p-3" : "p-4 shadow-sm"}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-800">Le saviez-vous ?</p>
      <h3 className="mt-1 font-bold text-stone-900">{anecdote.titleFr}</h3>
      <p className="mt-1 text-stone-800"><MixedText text={anecdote.textFr} /></p>
      <p className="mt-2 text-xs text-stone-600">
        Source{anecdote.sources.length > 1 ? "s" : ""} :{" "}
        {anecdote.sources.map((s, i) => (
          <span key={s.label}>
            {i > 0 && " ; "}
            {s.url ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-800">
                {s.label}
              </a>
            ) : (
              s.label
            )}
          </span>
        ))}
      </p>
    </aside>
  );
}
