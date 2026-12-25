import { Link } from "react-router";
import { lessons } from "@/lib/content";
import { useProgress } from "@/stores/progress";
import { isLessonUnlocked } from "./unlock";
import { Icon } from "@/components/ui/Icon";

export function LessonListPage() {
  const completed = useProgress((s) => s.completedLessons);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Leçons</h1>
        <p className="text-stone-700">Niveau A1 : les bases pour te débrouiller dès les premiers échanges.</p>
        <Link to="/nombres" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800">
          S'entraîner aux nombres<Icon name="arrowRight" size={18} />
        </Link>
      </div>
      <ol className="flex flex-col gap-4">
        {lessons.map((lesson) => {
          const done = completed[lesson.id];
          const unlocked = isLessonUnlocked(lesson, completed);
          const body = (
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-bold ${done ? "bg-green-700 text-white" : unlocked ? "bg-brand-700 text-white" : "bg-stone-200 text-stone-600"}`}>
                {done ? <Icon name="check" /> : unlocked ? lesson.order : <Icon name="lock" size={20} />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h2 className="text-lg font-bold">{lesson.title.fr}</h2>
                  <span lang="fa" dir="rtl" className="fa text-lg text-brand-800">{lesson.title.fa}</span>
                </div>
                <p className="text-sm text-stone-700">{lesson.descriptionFr}</p>
                <p className="mt-1 text-xs text-stone-600">
                  {lesson.level} · {lesson.estimatedMinutes} min · {lesson.vocabulary.length} mots
                  {done && ` · meilleur score ${done.bestScore} %`}
                  {!unlocked && " · termine d'abord la leçon précédente"}
                </p>
              </div>
            </div>
          );
          return (
            <li key={lesson.id}>
              {unlocked ? (
                <Link to={`/lecons/${lesson.id}`} className="block rounded-3xl border-2 border-transparent bg-white p-4 shadow-sm hover:border-brand-600">
                  {body}
                </Link>
              ) : (
                <div aria-disabled="true" className="rounded-3xl bg-white/60 p-4 opacity-75">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="text-sm text-stone-600">
        D'autres leçons sont en préparation.
      </p>
    </div>
  );
}
