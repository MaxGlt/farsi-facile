/**
 * Déroulé d'une leçon en trois temps :
 *   1. « Découvrir » : les mots un par un, avec audio et notes ;
 *   2. « S'entraîner » : les exercices ; une erreur renvoie l'exercice en fin
 *      de file (une fois), pour finir sur une réussite ;
 *   3. « Bravo » : score, mots ajoutés à la révision.
 * Le score ne tient compte que du PREMIER essai de chaque exercice.
 * L'avancement est enregistré (lessonSession.ts) : on reprend où l'on s'était arrêté.
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AudioButton } from "@/components/persian/AudioButton";
import { DisplayToggles } from "@/components/persian/DisplayToggles";
import { PersianText } from "@/components/persian/PersianText";
import { RegisterBadge } from "@/components/persian/RegisterBadge";
import { ExerciseRenderer } from "@/features/exercises/ExerciseRenderer";
import type { ExerciseResult } from "@/features/exercises/types";
import { anecdotesForVocab, getLesson } from "@/lib/content";
import { pick } from "@/lib/random";
import { loadSession, saveSession } from "@/lib/session";
import type { Lesson, VocabItem } from "@/schemas/content";
import { useProgress } from "@/stores/progress";
import { useSrs } from "@/stores/srs";
import { Icon } from "@/components/ui/Icon";
import { AnecdoteCard } from "@/components/AnecdoteCard";
import { currentStep, newSession, restoreSession, type LessonSession, type Step } from "./lessonSession";

const PRAISE = ["Bravo !", "Excellent !", "Parfait !", "آفرین ! (âfarin, bravo !)", "Très bien !"];
const SOFT_MISS = ["Presque !", "Pas tout à fait.", "On y est presque !"];

export function LessonPlayer() {
  const { lessonId = "" } = useParams();
  const lesson = getLesson(lessonId);
  if (!lesson) {
    return (
      <div className="p-8 text-center">
        <p>Cette leçon n'existe pas.</p>
        <Link to="/lecons" className="font-semibold text-brand-700 underline">Voir les leçons</Link>
      </div>
    );
  }
  // `key` : si l'on passe d'une leçon à une autre, tout l'état repart de zéro.
  return <LessonRun key={lesson.id} lesson={lesson} />;
}

function LessonRun({ lesson }: { lesson: Lesson }) {
  const navigate = useNavigate();
  const completeLesson = useProgress((s) => s.completeLesson);
  const addCards = useSrs((s) => s.addCards);
  const vocab = useMemo(() => new Map(lesson.vocabulary.map((v) => [v.id, v])), [lesson]);
  const exercises = useMemo(() => new Map(lesson.exercises.map((e) => [e.id, e])), [lesson]);

  // L'étape est dans l'adresse : recharger la garde, et « retour » revient au mot précédent.
  const [params, setParams] = useSearchParams();
  const param = params.get("etape");
  const [session, setSession] = useState<LessonSession>(() => restoreSession(loadSession("local", lesson.id), lesson));
  const [feedback, setFeedback] = useState<(ExerciseResult & { message: string }) | null>(null);
  /** exercice affiché ; `session.pos` peut avoir un temps d'avance (voir handleResult) */
  const [pos, setPos] = useState(session.pos);

  const step = currentStep(param, session, lesson);
  const { queue } = session;
  const exercise = exercises.get(queue[pos]!)!;

  const goTo = (next: Step, replace = false) => setParams({ etape: String(next) }, { replace });

  useEffect(() => {
    if (param !== String(step)) goTo(step, true);
    // On n'enregistre que l'étape réellement affichée par l'adresse, pas une étape de repli.
    else saveSession("local", lesson.id, { ...session, step });
  }, [lesson.id, param, session, step]);

  const totalSteps = lesson.vocabulary.length + queue.length;
  const doneSteps = typeof step === "number" ? step - 1 : step === "exercices" ? lesson.vocabulary.length + pos : totalSteps;

  const handleResult = (r: ExerciseResult) => {
    const isFirstAttempt = !(exercise.id in session.firstTry);
    // Une erreur au premier essai : l'exercice revient en fin de leçon.
    const nextQueue = !r.correct && !r.skipped && isFirstAttempt ? [...queue, exercise.id] : queue;
    setSession({
      ...session,
      queue: nextQueue,
      firstTry: isFirstAttempt && !r.skipped ? { ...session.firstTry, [exercise.id]: r.correct } : session.firstTry,
      // Exercice répondu : si l'on recharge maintenant, on reprend au suivant.
      pos: Math.min(pos + 1, nextQueue.length - 1),
    });
    setFeedback({ ...r, message: r.skipped ? "Exercice passé." : r.correct ? pick(PRAISE) : pick(SOFT_MISS) });
  };

  const next = () => {
    setFeedback(null);
    if (pos + 1 < queue.length) return setPos(pos + 1);
    const tries = Object.values(session.firstTry);
    const score = tries.length ? Math.round((100 * tries.filter(Boolean).length) / tries.length) : 100;
    completeLesson(lesson.id, score);
    addCards(lesson.vocabulary.map((v) => v.id));
    // Exercices remis à zéro : on peut les refaire en revenant en arrière.
    setSession({ ...newSession(lesson), score });
    setPos(0);
    goTo("bilan", true);
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pb-40 pt-4">
      <header className="mb-6 flex items-center gap-3">
        <button type="button" onClick={() => navigate("/lecons")} aria-label="Quitter la leçon" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone-600 hover:bg-stone-200">
          <Icon name="close" />
        </button>
        <ProgressBar value={doneSteps} max={totalSteps} label="Avancement dans la leçon" />
      </header>

      {typeof step === "number" && (
        <LearnStep
          lesson={lesson}
          item={lesson.vocabulary[step - 1]!}
          index={step - 1}
          onPrev={() => goTo(Math.max(1, step - 1), true)}
          onNext={() => goTo(step < lesson.vocabulary.length ? step + 1 : "exercices")}
        />
      )}

      {step === "exercices" && (
        <ExerciseRenderer key={`${pos}-${exercise.id}`} exercise={exercise} vocab={vocab} locked={feedback !== null} onResult={handleResult} />
      )}

      {step === "bilan" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p lang="fa" dir="rtl" className="fa text-5xl font-bold text-brand-700">آفرین!</p>
          <h1 className="text-3xl font-bold">Leçon terminée</h1>
          <p className="text-lg">Bonnes réponses du premier coup : <strong>{session.score} %</strong></p>
          <p className="text-stone-700">
            {lesson.vocabulary.length} mots et expressions ajoutés à ta révision. On se revoit demain pour les réviser !
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => navigate("/lecons")}>Continuer</Button>
            <Button variant="secondary" onClick={() => navigate("/")}>Voir ma progression</Button>
          </div>
        </section>
      )}

      {feedback && step === "exercices" && (
        <div
          role="status"
          className={`fixed inset-x-0 bottom-0 z-40 border-t-4 p-4 ${feedback.correct ? "border-green-700 bg-green-50" : "border-amber-600 bg-amber-50"}`}
        >
          <div className="mx-auto flex max-w-2xl flex-col gap-3">
            <p className={`text-xl font-bold ${feedback.correct ? "text-green-800" : "text-amber-900"}`}>{feedback.message}</p>
            {(!feedback.correct || feedback.latin) && feedback.expected && (
              <div>
                <p className="text-sm text-stone-700">{feedback.correct ? "En alphabet persan :" : "La bonne réponse :"}</p>
                {typeof feedback.expected === "string" ? (
                  <p lang="fa" dir="rtl" className="fa text-2xl">{feedback.expected}</p>
                ) : (
                  <PersianText word={feedback.expected} align="start" layers={{ persian: true, translit: true, translation: true }} />
                )}
              </div>
            )}
            <Button autoFocus onClick={next}>Continuer</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function LearnStep({ lesson, item, index, onPrev, onNext }: {
  lesson: Lesson;
  item: VocabItem;
  index: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const total = lesson.vocabulary.length;
  return (
    <section className="flex flex-col gap-6" aria-labelledby="learn-title">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Découvrir · {index + 1}/{total}</p>
        <h1 id="learn-title" className="text-2xl font-bold">{lesson.title.fr}</h1>
      </div>
      <DisplayToggles compact />
      <article className="flex flex-col items-center gap-4 rounded-3xl bg-white p-6 shadow-sm">
        {item.image && <img src={import.meta.env.BASE_URL + item.image} alt="" className="h-20 w-20" />}
        <PersianText word={item} size="xl" />
        <AudioButton src={item.audio} text={item.tts ?? item.fa} />
        {item.register && <RegisterBadge register={item.register} />}
        {item.usageFr && (
          <div className="w-full rounded-xl bg-brand-50 p-3 text-stone-800">
            <p className="text-sm font-semibold text-brand-900">Quand l'utiliser ?</p>
            <p>{item.usageFr}</p>
          </div>
        )}
        {item.noteFr && (
          <div className="w-full rounded-xl bg-amber-50 p-3 text-stone-800">
            <p className="text-sm font-semibold text-amber-900">À savoir</p>
            <p>{item.noteFr}</p>
          </div>
        )}
        {anecdotesForVocab(item.id).map((a) => <AnecdoteCard key={a.id} anecdote={a} compact />)}
      </article>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onPrev} disabled={index === 0} className="flex-1">Précédent</Button>
        <Button onClick={onNext} className="flex-1">{index + 1 < total ? "Suivant" : "Aux exercices !"}</Button>
      </div>
    </section>
  );
}
