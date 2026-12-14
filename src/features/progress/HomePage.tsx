import type { ReactNode } from "react";
/** Accueil = tableau de progression + prochaine action recommandée. */
import { Link } from "react-router";
import { anecdoteOfTheDay, lessons, letters } from "@/lib/content";
import { todayISO } from "@/lib/dates";
import { isDue } from "@/features/review/sm2";
import { nextLesson } from "@/features/lessons/unlock";
import { useProgress } from "@/stores/progress";
import { useSrs } from "@/stores/srs";
import { displayedStreak } from "./streak";
import { Icon } from "@/components/ui/Icon";
import { AnecdoteCard } from "@/components/AnecdoteCard";

/** Un mot est « maîtrisé » quand son intervalle de révision dépasse 3 semaines. */
const MASTERED_INTERVAL_DAYS = 21;

export function HomePage() {
  const progress = useProgress();
  const cards = Object.values(useSrs((s) => s.cards));
  const today = todayISO();

  const streak = displayedStreak(progress, today);
  const due = cards.filter((c) => isDue(c, today)).length;
  const mastered = cards.filter((c) => c.interval >= MASTERED_INTERVAL_DAYS).length;
  const lessonsDone = lessons.filter((l) => l.id in progress.completedLessons).length;
  const upcoming = nextLesson(lessons, progress.completedLessons);
  const isNew = cards.length === 0 && progress.lettersSeen.length === 0;

  return (
    <div className="flex flex-col gap-8">
      <section>
        <p lang="fa" dir="rtl" className="fa text-4xl font-bold text-brand-700">سلام!</p>
        <h1 className="text-2xl font-bold">
          {isNew ? "Bienvenue sur Farsi Facile" : "Content de te revoir !"}
        </h1>
        {isNew && (
          <p className="mt-2 max-w-prose text-stone-700">
            Commence par découvrir quelques lettres de l'alphabet, puis lance ta première leçon. Dix minutes par jour suffisent pour progresser.
          </p>
        )}
      </section>

      <section aria-labelledby="stats-title">
        <h2 id="stats-title" className="sr-only">Ma progression</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={<Icon name="flame" className="text-amber-600" />} value={streak} label={streak > 1 ? "jours de suite" : "jour de suite"} detail={progress.longestStreak > 0 ? `record : ${progress.longestStreak}` : undefined} />
          <Stat icon={<Icon name="cards" className="text-brand-700" />} value={cards.length} label="mots appris" detail={`dont ${mastered} maîtrisés`} />
          <Stat icon={<Icon name="book" className="text-brand-700" />} value={`${lessonsDone}/${lessons.length}`} label="leçons terminées" />
          <Stat icon={<span className="font-fa leading-none text-brand-700">ا</span>} value={`${progress.lettersSeen.length}/${letters.length}`} label="lettres découvertes" />
        </dl>
      </section>

      <section aria-labelledby="todo-title" className="flex flex-col gap-3">
        <h2 id="todo-title" className="text-xl font-bold">Aujourd'hui</h2>
        {due > 0 && (
          <ActionCard to="/revision" title={`${due} mot${due > 1 ? "s" : ""} à réviser`} text="C'est le bon moment pour les ancrer dans ta mémoire." primary />
        )}
        {upcoming && (
          <ActionCard to={`/lecons/${upcoming.id}`} title={`Leçon ${upcoming.order} : ${upcoming.title.fr}`} text={`${upcoming.estimatedMinutes} min · ${upcoming.vocabulary.length} mots`} primary={due === 0} />
        )}
        {progress.lettersSeen.length < letters.length && (
          <ActionCard to="/alphabet" title="Explorer l'alphabet" text={`Encore ${letters.length - progress.lettersSeen.length} lettres à découvrir.`} />
        )}
        {!upcoming && due === 0 && (
          <p className="rounded-2xl bg-green-50 p-4 text-green-900">Tu as terminé toutes les leçons disponibles. De nouvelles leçons sont en préparation.</p>
        )}
      </section>

      <AnecdoteCard anecdote={anecdoteOfTheDay(today)} />
    </div>
  );
}

function Stat({ icon, value, label, detail }: { icon: ReactNode; value: number | string; label: string; detail?: string }) {
  return (
    <div className="flex flex-col rounded-2xl bg-white p-4 shadow-sm">
      <dt className="order-2 text-sm text-stone-700">{label}</dt>
      <dd className="order-1 flex items-center gap-2 text-2xl font-bold">
        <span aria-hidden="true" className="flex items-center">{icon}</span>
        {value}
      </dd>
      {detail && <dd className="order-3 text-xs text-stone-600">{detail}</dd>}
    </div>
  );
}

function ActionCard({ to, title, text, primary }: { to: string; title: string; text: string; primary?: boolean }) {
  return (
    <Link to={to} className={`flex items-center justify-between gap-4 rounded-2xl p-4 shadow-sm ${primary ? "bg-brand-700 text-white hover:bg-brand-800" : "bg-white hover:ring-2 hover:ring-brand-600"}`}>
      <span>
        <span className="block font-bold">{title}</span>
        <span className={`text-sm ${primary ? "text-brand-50" : "text-stone-700"}`}>{text}</span>
      </span>
      <Icon name="arrowRight" />
    </Link>
  );
}
