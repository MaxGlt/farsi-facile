/**
 * Quiz de l'alphabet : reconnaître une lettre dans ses différentes formes.
 * On s'entraîne sur les lettres déjà découvertes ou sur tout l'alphabet.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AudioButton } from "@/components/persian/AudioButton";
import { optionClass } from "@/features/exercises/types";
import { letters } from "@/lib/content";
import { clearSession, loadSession, saveSession } from "@/lib/session";
import type { Letter } from "@/schemas/content";
import { useProgress } from "@/stores/progress";
import { useSettings } from "@/stores/settings";
import { buildQuiz, distinctForms, OPTION_COUNT, positionLabel, QUIZ_LENGTH, restoreQuiz, serializeQuiz, type QuizQuestion, type QuizState } from "./quiz";

export function AlphabetQuizPage() {
  const seenIds = useProgress((s) => s.lettersSeen);
  const recordActivity = useProgress((s) => s.recordActivity);
  const [quiz, setQuiz] = useState<QuizState | null>(() => restoreQuiz(loadSession("session", "quiz"), letters));

  useEffect(() => {
    if (quiz) saveSession("session", "quiz", serializeQuiz(quiz));
  }, [quiz]);
  // Quitter la page abandonne le quiz ; la recharger (pas de démontage) le conserve.
  useEffect(() => () => clearSession("session", "quiz"), []);

  const start = (pool: readonly Letter[]) => setQuiz({ pool, questions: buildQuiz(pool), pos: 0, missed: [] });

  if (!quiz) {
    const seen = letters.filter((l) => seenIds.includes(l.id));
    const canUseSeen = seen.length >= OPTION_COUNT;
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        <BackLink />
        <div>
          <h1 className="text-3xl font-bold">Quiz de l'alphabet</h1>
          <p className="mt-2 text-stone-700">
            {QUIZ_LENGTH} questions pour reconnaître les lettres, qu'elles soient isolées, au début, au milieu ou à la fin d'un mot.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <Button disabled={!canUseSeen} onClick={() => start(seen)}>Mes lettres découvertes ({seen.length})</Button>
          {!canUseSeen && (
            <p className="text-sm text-stone-600">Découvre au moins {OPTION_COUNT} lettres pour t'entraîner uniquement sur celles que tu connais.</p>
          )}
          <Button variant="secondary" onClick={() => start(letters)}>Tout l'alphabet ({letters.length})</Button>
        </div>
      </div>
    );
  }

  const { pool, questions, pos, missed } = quiz;
  const next = () => {
    if (pos + 1 === questions.length) recordActivity();
    setQuiz({ ...quiz, pos: pos + 1 });
  };
  // Une question refaite après un rechargement ne compte qu'une erreur.
  const miss = () => {
    if (!missed.includes(pos)) setQuiz({ ...quiz, missed: [...missed, pos] });
  };

  const question = questions[pos];
  if (!question) {
    return <Results total={questions.length} missed={missed.map((i) => questions[i]!.letter)} onRestart={() => start(pool)} />;
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <h1 className="shrink-0 text-xl font-bold">Quiz</h1>
        <ProgressBar value={pos} max={questions.length} label="Avancement du quiz" />
        <span className="shrink-0 text-sm text-stone-600">{pos + 1}/{questions.length}</span>
      </div>
      <Question
        key={pos}
        question={question}
        onMiss={miss}
        onNext={next}
      />
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/alphabet" className="inline-flex items-center gap-1 self-start text-sm font-medium text-brand-800 underline">
      <Icon name="arrowLeft" size={16} />Tout l'alphabet
    </Link>
  );
}

function useLetterName() {
  const style = useSettings((s) => s.translitStyle);
  return (l: Letter) => (style === "standard" ? l.name.romanization : l.name.translit);
}

function Question({ question, onMiss, onNext }: { question: QuizQuestion; onMiss: () => void; onNext: () => void }) {
  const { kind, letter, form, options } = question;
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const nameOf = useLetterName();
  const correct = selected === letter.id;

  const check = () => {
    setLocked(true);
    if (!correct) onMiss();
  };

  const stateOf = (id: string) => {
    if (!locked) return selected === id ? "selected" : "idle";
    if (id === letter.id) return "correct";
    return id === selected ? "wrong" : "idle";
  };

  return (
    <div className="flex flex-col gap-5">
      {kind === "name" ? (
        <>
          <h2 className="text-xl font-bold">Quelle est cette lettre ?</h2>
          <div className="rounded-2xl bg-white p-4 text-center shadow-sm">
            <p lang="fa" dir="rtl" className="fa text-7xl">{letter.forms[form]}</p>
            <p className="text-sm text-stone-600">{positionLabel(letter, form)}</p>
          </div>
        </>
      ) : (
        <h2 className="text-xl font-bold">
          Trouve la lettre « {nameOf(letter)} » <span className="font-normal text-stone-700">({positionLabel(letter, form)})</span>
        </h2>
      )}

      <div role="radiogroup" aria-label="Réponses possibles" className="grid grid-cols-2 gap-3">
        {options.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={selected === l.id}
            disabled={locked}
            onClick={() => setSelected(l.id)}
            className={optionClass(stateOf(l.id))}
          >
            {kind === "form" ? (
              <span lang="fa" dir="rtl" className="fa block text-center text-5xl">{l.forms[form]}</span>
            ) : (
              <span className="flex items-center justify-center gap-3">
                {/* Forme isolée en repère, sauf si c'est justement elle qu'il faut nommer. */}
                {form !== "isolated" && <span lang="fa" dir="rtl" className="fa text-3xl">{l.char}</span>}
                <span className="text-lg">{nameOf(l)}</span>
              </span>
            )}
          </button>
        ))}
      </div>

      {!locked ? (
        <Button disabled={!selected} onClick={check}>Vérifier</Button>
      ) : (
        <>
          <div role="status" className={`rounded-2xl border-2 p-4 ${correct ? "border-green-700 bg-green-50" : "border-amber-600 bg-amber-50"}`}>
            <p className={`text-lg font-bold ${correct ? "text-green-800" : "text-amber-900"}`}>{correct ? "Bravo !" : "Pas tout à fait."}</p>
            <div className="mt-2 flex items-center gap-4">
              <AudioButton src={letter.audio} text={letter.name.fa} label={`Écouter la lettre ${nameOf(letter)}`} />
              <div>
                <p className="font-semibold">{nameOf(letter)}</p>
                <p lang="fa" dir="rtl" className="fa flex flex-wrap gap-5 text-3xl">
                  {distinctForms(letter).map((f) => <span key={f}>{letter.forms[f]}</span>)}
                </p>
              </div>
            </div>
          </div>
          <Button autoFocus onClick={onNext}>Continuer</Button>
        </>
      )}
    </div>
  );
}

function Results({ total, missed, onRestart }: { total: number; missed: readonly Letter[]; onRestart: () => void }) {
  const nameOf = useLetterName();
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-5 py-8 text-center">
      <h1 className="text-3xl font-bold">Quiz terminé</h1>
      <p className="text-lg">Bonnes réponses : <strong>{total - missed.length} / {total}</strong></p>
      {missed.length > 0 && (
        <div>
          <h2 className="mb-2 font-bold">Lettres à revoir</h2>
          <ul className="flex flex-wrap justify-center gap-2">
            {[...new Set(missed)].map((l) => (
              <li key={l.id}>
                <Link to={`/alphabet/${l.id}`} className="flex items-center gap-2 rounded-xl bg-white px-3 py-1 shadow-sm hover:ring-2 hover:ring-brand-600">
                  <span lang="fa" dir="rtl" className="fa text-2xl">{l.char}</span>
                  <span className="text-sm">{nameOf(l)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button onClick={onRestart}>Recommencer</Button>
      <BackLink />
    </section>
  );
}
