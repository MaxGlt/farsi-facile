/**
 * Entraînement aux nombres : lire les chiffres persans, les dire et les écrire.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AudioButton } from "@/components/persian/AudioButton";
import { PersianText } from "@/components/persian/PersianText";
import { optionClass } from "@/features/exercises/types";
import { vocabById } from "@/lib/content";
import { toPersianDigits } from "@/lib/persian";
import { clearSession, loadSession, saveSession } from "@/lib/session";
import { useProgress } from "@/stores/progress";
import { buildDrill, DRILL_LENGTH, isWrittenNumber, numberWord, RANGES, restoreDrill, type DrillState, type NumberKind, type NumberQuestion, type NumberRange } from "./numbers";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Disposition d'un clavier de téléphone. */
const PAD = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Le plus grand nombre demandé est 100. */
const MAX_DIGITS = 3;

export function NumbersPage() {
  const recordActivity = useProgress((s) => s.recordActivity);
  const [drill, setDrill] = useState<DrillState | null>(() => restoreDrill(loadSession("session", "nombres")));

  useEffect(() => {
    if (drill) saveSession("session", "nombres", drill);
  }, [drill]);
  // Quitter la page abandonne la série ; la recharger (pas de démontage) la conserve.
  useEffect(() => () => clearSession("session", "nombres"), []);

  const start = (range: NumberRange) => setDrill({ rangeId: range.id, questions: buildDrill(range), pos: 0, missed: [] });

  if (!drill) return <Intro onStart={start} />;

  const { questions, pos, missed } = drill;
  const next = () => {
    if (pos + 1 === questions.length) recordActivity();
    setDrill({ ...drill, pos: pos + 1 });
  };
  // Une question refaite après un rechargement ne compte qu'une erreur.
  const miss = () => {
    if (!missed.includes(pos)) setDrill({ ...drill, missed: [...missed, pos] });
  };

  const question = questions[pos];
  if (!question) {
    return (
      <Results
        total={questions.length}
        missed={missed.map((i) => questions[i]!.n)}
        onRestart={() => start(RANGES.find((r) => r.id === drill.rangeId)!)}
        onChangeRange={() => {
          clearSession("session", "nombres");
          setDrill(null);
        }}
      />
    );
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <h1 className="shrink-0 text-xl font-bold">Nombres</h1>
        <ProgressBar value={pos} max={questions.length} label="Avancement de la série" />
        <span className="shrink-0 text-sm text-stone-600">{pos + 1}/{questions.length}</span>
      </div>
      <Question key={pos} question={question} onMiss={miss} onNext={next} />
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/lecons" className="inline-flex items-center gap-1 self-start text-sm font-medium text-brand-800 underline">
      <Icon name="arrowLeft" size={16} />Toutes les leçons
    </Link>
  );
}

/** Nombre en chiffres persans. Ils se lisent de gauche à droite, même dans un texte persan. */
function Numeral({ n, className = "" }: { n: number; className?: string }) {
  return <span lang="fa" dir="ltr" className={`fa ${className}`}>{toPersianDigits(n)}</span>;
}

function Intro({ onStart }: { onStart: (r: NumberRange) => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <BackLink />
      <div>
        <h1 className="text-3xl font-bold">Lire et écrire les nombres</h1>
        <p className="mt-2 text-stone-700">
          {DRILL_LENGTH} questions pour reconnaître les chiffres persans, les dire et les écrire. Contrairement aux mots, un nombre
          s'écrit <strong>de gauche à droite</strong>, comme en français.
        </p>
      </div>
      <ul aria-label="Les dix chiffres persans" className="grid grid-cols-5 gap-2">
        {DIGITS.map((d) => (
          <li key={d} className="flex flex-col items-center rounded-2xl bg-white py-2 shadow-sm">
            <Numeral n={d} className="text-3xl" />
            <span className="text-sm text-stone-700">{d}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3">
        {RANGES.map((r, i) => (
          <Button key={r.id} variant={i === 0 ? "primary" : "secondary"} onClick={() => onStart(r)}>De {r.min} à {r.max}</Button>
        ))}
      </div>
    </div>
  );
}

const PROMPTS: Record<NumberKind, string> = {
  read: "Quel est ce nombre ?",
  say: "Comment se dit ce nombre ?",
  write: "Écris ce nombre en chiffres persans.",
};

function Question({ question, onMiss, onNext }: { question: NumberQuestion; onMiss: () => void; onNext: () => void }) {
  const { kind, n, options } = question;
  const [selected, setSelected] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [locked, setLocked] = useState(false);
  const correct = kind === "write" ? isWrittenNumber(typed, n) : selected === n;
  const answered = kind === "write" ? typed !== "" : selected !== null;

  const check = () => {
    setLocked(true);
    if (!correct) onMiss();
  };

  const stateOf = (option: number) => {
    if (!locked) return selected === option ? "selected" : "idle";
    if (option === n) return "correct";
    return option === selected ? "wrong" : "idle";
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-xl font-bold">{PROMPTS[kind]}</h2>
      <p className="rounded-2xl bg-white p-4 text-center shadow-sm">
        {kind === "write" ? <span className="text-6xl font-medium leading-[2]">{n}</span> : <Numeral n={n} className="text-6xl" />}
      </p>

      {kind === "write" ? (
        <DigitPad value={typed} onChange={setTyped} disabled={locked} />
      ) : (
        <div role="radiogroup" aria-label="Réponses possibles" className="grid grid-cols-2 gap-3">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={selected === o}
              disabled={locked}
              onClick={() => setSelected(o)}
              className={optionClass(stateOf(o))}
            >
              {kind === "read" ? (
                <span className="block text-center text-2xl font-medium">{o}</span>
              ) : (
                <PersianText word={numberWord(o, vocabById)} size="sm" layers={{ persian: true, translit: true, translation: false }} />
              )}
            </button>
          ))}
        </div>
      )}

      {!locked ? (
        <Button disabled={!answered} onClick={check}>Vérifier</Button>
      ) : (
        <>
          <Feedback n={n} correct={correct} />
          <Button autoFocus onClick={onNext}>Continuer</Button>
        </>
      )}
    </div>
  );
}

function Feedback({ n, correct }: { n: number; correct: boolean }) {
  const word = numberWord(n, vocabById);
  return (
    <div role="status" className={`rounded-2xl border-2 p-4 ${correct ? "border-green-700 bg-green-50" : "border-amber-600 bg-amber-50"}`}>
      <p className={`text-lg font-bold ${correct ? "text-green-800" : "text-amber-900"}`}>{correct ? "Bravo !" : "Pas tout à fait."}</p>
      <div className="mt-2 flex items-center gap-4">
        <AudioButton src={word.audio} text={word.fa} label={`Écouter le nombre ${n}`} />
        <p className="text-2xl font-medium">{n} = <Numeral n={n} className="text-3xl" /></p>
        <PersianText word={word} align="start" layers={{ persian: true, translit: true, translation: false }} />
      </div>
    </div>
  );
}

function DigitPad({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled: boolean }) {
  const key = (d: number, className = "") => (
    <button
      key={d}
      type="button"
      lang="fa"
      disabled={disabled || value.length >= MAX_DIGITS}
      onClick={() => onChange(value + toPersianDigits(d))}
      className={`fa h-14 rounded-lg border-b-2 border-stone-300 bg-white text-2xl !leading-none text-stone-900 hover:bg-brand-50 active:bg-brand-100 disabled:opacity-60 ${className}`}
    >
      {toPersianDigits(d)}
    </button>
  );
  return (
    <div className="flex flex-col gap-3">
      <output lang="fa" dir="ltr" aria-label="Ta réponse" className="fa flex h-16 items-center justify-center rounded-xl border-2 border-stone-300 bg-white text-3xl !leading-normal">
        {value}
      </output>
      <div role="group" aria-label="Chiffres persans" dir="ltr" className="grid touch-manipulation select-none grid-cols-3 gap-2 rounded-2xl bg-stone-200 p-2">
        {PAD.map((d) => key(d))}
        {key(0, "col-start-2")}
        <button
          type="button"
          aria-label="Effacer"
          disabled={disabled || value === ""}
          onClick={() => onChange(value.slice(0, -1))}
          className="flex h-14 items-center justify-center rounded-lg border-b-2 border-stone-400 bg-stone-300 text-stone-800 hover:bg-stone-100 disabled:opacity-60"
        >
          <Icon name="backspace" size={22} />
        </button>
      </div>
    </div>
  );
}

function Results({ total, missed, onRestart, onChangeRange }: { total: number; missed: readonly number[]; onRestart: () => void; onChangeRange: () => void }) {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-5 py-8 text-center">
      <h1 className="text-3xl font-bold">Série terminée</h1>
      <p className="text-lg">Bonnes réponses : <strong>{total - missed.length} / {total}</strong></p>
      {missed.length > 0 && (
        <div>
          <h2 className="mb-2 font-bold">Nombres à revoir</h2>
          <ul className="flex flex-wrap justify-center gap-2">
            {missed.map((n) => (
              <li key={n} className="rounded-xl bg-white px-4 py-2 shadow-sm">
                <p className="text-lg font-medium">{n} = <Numeral n={n} className="text-2xl" /></p>
                <PersianText word={numberWord(n, vocabById)} size="sm" layers={{ persian: true, translit: true, translation: false }} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button onClick={onRestart}>Recommencer</Button>
      <Button variant="secondary" onClick={onChangeRange}>Choisir d'autres nombres</Button>
      <BackLink />
    </section>
  );
}
