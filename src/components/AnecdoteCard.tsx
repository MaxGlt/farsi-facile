/**
 * Encadré « Le saviez-vous ? » : une anecdote culturelle ou historique,
 * toujours accompagnée de ses sources (lien cliquable quand il y en a un).
 */
import { MixedText } from "@/components/persian/MixedText";
import type { Anecdote } from "@/schemas/content";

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
