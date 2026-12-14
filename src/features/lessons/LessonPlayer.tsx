/**
 * Déroulé d'une leçon en trois temps :
 *   1. « Découvrir » : les mots un par un, avec audio et notes ;
 *   2. « S'entraîner » : les exercices ; une erreur renvoie l'exercice en fin
 *      de file (une fois), pour finir sur une réussite ;
 *   3. « Bravo » : score, mots ajoutés à la révision.
 * Le score ne tient compte que du PREMIER essai de chaque exercice.
 */
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AudioButton } from "@/components/persian/AudioButton";
import { DisplayToggles } from "@/components/persian/DisplayToggles";
import { PersianText } from "@/components/persian/PersianText";
import { ExerciseRenderer } from "@/features/exercises/ExerciseRenderer";
import type { ExerciseResult } from "@/features/exercises/types";
import { anecdotesForVocab, getLesson } from "@/lib/content";
import { pick } from "@/lib/random";
import type { Exercise, Lesson, VocabItem } from "@/schemas/content";
import { useProgress } from "@/stores/progress";
import { useSrs } from "@/stores/srs";
import { Icon } from "@/components/ui/Icon";
import { AnecdoteCard } from "@/components/AnecdoteCard";

/** Libellés des registres, affichés en badge (du plus relâché au plus soigné). */
const REGISTER_LABEL = { familier: "familier", neutre: "courant", formel: "poli", soutenu: "soutenu" } as const;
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

type Phase = "learn" | "practice" | "done";

function LessonRun({ lesson }: { lesson: Lesson }) {
  const navigate = useNavigate();
  const completeLesson = useProgress((s) => s.completeLesson);
  const addCards = useSrs((s) => s.addCards);
  const vocab = useMemo(() => new Map(lesson.vocabulary.map((v) => [v.id, v])), [lesson]);

  const [phase, setPhase] = useState<Phase>("learn");
  const [cardIndex, setCardIndex] = useState(0);
  const [queue, setQueue] = useState<Exercise[]>(lesson.exercises);
  const [pos, setPos] = useState(0);
  const [feedback, setFeedback] = useState<(ExerciseResult & { message: string }) | null>(null);
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [score, setScore] = useState(0);

  const totalSteps = lesson.vocabulary.length + queue.length;
  const doneSteps = phase === "learn" ? cardIndex : phase === "practice" ? lesson.vocabulary.length + pos : totalSteps;

  const handleResult = (r: ExerciseResult) => {
    const ex = queue[pos]!;
    const isFirstAttempt = !(ex.id in firstTry);
    if (isFirstAttempt && !r.skipped) setFirstTry((f) => ({ ...f, [ex.id]: r.correct }));
    // Une erreur au premier essai : l'exercice revient en fin de leçon.
    if (!r.correct && !r.skipped && isFirstAttempt) setQueue((q) => [...q, ex]);
    setFeedback({ ...r, message: r.skipped ? "Exercice passé." : r.correct ? pick(PRAISE) : pick(SOFT_MISS) });
  };

  const next = () => {
    setFeedback(null);
    if (pos + 1 < queue.length) return setPos(pos + 1);
    const tries = Object.values(firstTry);
    const s = tries.length ? Math.round((100 * tries.filter(Boolean).length) / tries.length) : 100;
    setScore(s);
    completeLesson(lesson.id, s);
    addCards(lesson.vocabulary.map((v) => v.id));
    setPhase("done");
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pb-40 pt-4">
      <header className="mb-6 flex items-center gap-3">
        <button type="button" onClick={() => navigate("/lecons")} aria-label="Quitter la leçon" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone-600 hover:bg-stone-200">
          <Icon name="close" />
        </button>
        <ProgressBar value={doneSteps} max={totalSteps} label="Avancement dans la leçon" />
      </header>

      {phase === "learn" && (
        <LearnStep
          lesson={lesson}
          item={lesson.vocabulary[cardIndex]!}
          index={cardIndex}
          onPrev={() => setCardIndex((i) => Math.max(0, i - 1))}
          onNext={() => (cardIndex + 1 < lesson.vocabulary.length ? setCardIndex(cardIndex + 1) : setPhase("practice"))}
        />
      )}

      {phase === "practice" && (
        <ExerciseRenderer key={`${pos}-${queue[pos]!.id}`} exercise={queue[pos]!} vocab={vocab} locked={feedback !== null} onResult={handleResult} />
      )}

      {phase === "done" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p lang="fa" dir="rtl" className="fa text-5xl font-bold text-brand-700">آفرین!</p>
          <h1 className="text-3xl font-bold">Leçon terminée</h1>
          <p className="text-lg">Bonnes réponses du premier coup : <strong>{score} %</strong></p>
          <p className="text-stone-700">
            {lesson.vocabulary.length} mots et expressions ajoutés à ta révision. On se revoit demain pour les réviser !
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => navigate("/lecons")}>Continuer</Button>
            <Button variant="secondary" onClick={() => navigate("/")}>Voir ma progression</Button>
          </div>
        </section>
      )}

      {feedback && (
        <div
          role="status"
          className={`fixed inset-x-0 bottom-0 z-40 border-t-4 p-4 ${feedback.correct ? "border-green-700 bg-green-50" : "border-amber-600 bg-amber-50"}`}
        >
          <div className="mx-auto flex max-w-2xl flex-col gap-3">
            <p className={`text-xl font-bold ${feedback.correct ? "text-green-800" : "text-amber-900"}`}>{feedback.message}</p>
            {!feedback.correct && feedback.expected && (
              <div>
                <p className="text-sm text-stone-700">La bonne réponse :</p>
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
        {item.register && (
          <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-700">registre {REGISTER_LABEL[item.register]}</span>
        )}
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
