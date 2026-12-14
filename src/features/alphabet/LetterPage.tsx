import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { AudioButton } from "@/components/persian/AudioButton";
import { PersianText } from "@/components/persian/PersianText";
import { anecdotesForLetter, getLetter, letters } from "@/lib/content";
import type { LetterForm } from "@/schemas/content";
import { useProgress } from "@/stores/progress";
import { useSettings } from "@/stores/settings";
import { Icon } from "@/components/ui/Icon";
import { AnecdoteCard } from "@/components/AnecdoteCard";

/** Ordre d'affichage des formes et libellés. */
const FORMS: ReadonlyArray<{ key: LetterForm; label: string; hint: string }> = [
  { key: "isolated", label: "Isolée", hint: "seule" },
  { key: "initial", label: "Initiale", hint: "début de mot" },
  { key: "medial", label: "Médiane", hint: "milieu de mot" },
  { key: "final", label: "Finale", hint: "fin de mot" },
];
const FORM_LABEL: Record<LetterForm, string> = { isolated: "isolée", initial: "initiale", medial: "médiane", final: "finale" };

export function LetterPage() {
  const { letterId = "" } = useParams();
  const letter = getLetter(letterId);
  const markSeen = useProgress((s) => s.markLetterSeen);
  const style = useSettings((s) => s.translitStyle);

  useEffect(() => {
    if (letter) markSeen(letter.id);
  }, [letter, markSeen]);

  if (!letter) {
    return <p>Lettre introuvable. <Link to="/alphabet" className="text-brand-700 underline">Retour à l'alphabet</Link></p>;
  }

  const prev = letters[letter.order - 2];
  const next = letters[letter.order];

  return (
    <article className="flex flex-col gap-6">
      <Link to="/alphabet" className="inline-flex items-center gap-1 self-start text-sm font-medium text-brand-800 underline"><Icon name="arrowLeft" size={16} />Tout l'alphabet</Link>

      <header className="flex flex-col items-center gap-3 rounded-3xl bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-stone-600">Lettre {letter.order} sur 32</p>
        <p lang="fa" className="fa text-8xl leading-tight">{letter.char}</p>
        <h1 className="text-2xl font-bold">
          {style === "standard" ? letter.name.romanization : letter.name.translit}{" "}
          <span lang="fa" dir="rtl" className="fa font-normal text-brand-800">({letter.name.fa})</span>
        </h1>
        <AudioButton src={letter.audio} text={letter.name.fa} label={`Écouter la lettre ${letter.name.translit}`} />
        <p className="max-w-prose text-stone-800">{letter.sound.descriptionFr}</p>
        <p className="text-sm text-stone-600">Son (API) : /{letter.sound.ipa}/</p>
      </header>

      <section aria-labelledby="formes">
        <h2 id="formes" className="mb-3 text-xl font-bold">Ses quatre formes</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FORMS.map((f) => (
            <li key={f.key} className="flex flex-col items-center rounded-2xl bg-white p-4 shadow-sm">
              <span lang="fa" dir="rtl" className="fa text-5xl">{letter.forms[f.key]}</span>
              <span className="mt-2 font-semibold">{f.label}</span>
              <span className="text-xs text-stone-600">{f.hint}</span>
            </li>
          ))}
        </ul>
        {!letter.connectsToNext && (
          <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-stone-800">
            <Icon name="alert" size={20} className="mt-0.5 text-amber-700" />
            <span>Cette lettre ne se lie jamais à la lettre qui la suit : sa forme « initiale » est identique à la forme isolée,
            et la lettre suivante recommence comme en début de mot.</span>
          </p>
        )}
      </section>

      <section aria-labelledby="exemples">
        <h2 id="exemples" className="mb-3 text-xl font-bold">Exemples</h2>
        <ul className="flex flex-col gap-3">
          {letter.examples.map((ex) => (
            <li key={ex.fa + ex.form} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
              <AudioButton src={ex.audio} text={ex.tts ?? ex.fa} label={`Écouter « ${ex.fr} »`} />
              <div className="flex-1">
                <PersianText word={ex} align="start" />
              </div>
              <span className="rounded-full bg-brand-50 px-2 py-1 text-xs text-brand-900">{FORM_LABEL[ex.form]}</span>
            </li>
          ))}
        </ul>
      </section>

      {letter.tipFr && (
        <div className="rounded-xl bg-brand-50 p-4 text-stone-800">
          <p className="text-sm font-semibold text-brand-900">À savoir</p>
          <p>{letter.tipFr}</p>
        </div>
      )}

      {anecdotesForLetter(letter.id).map((a) => <AnecdoteCard key={a.id} anecdote={a} />)}

      {letter.similarLetters && letter.similarLetters.length > 0 && (
        <section aria-labelledby="similaires">
          <h2 id="similaires" className="mb-2 font-bold">À ne pas confondre avec</h2>
          <ul className="flex flex-wrap gap-2">
            {letter.similarLetters.map((id) => {
              const l = getLetter(id);
              return l ? (
                <li key={id}>
                  <Link to={`/alphabet/${id}`} className="flex items-center gap-2 rounded-xl bg-white px-3 py-1 shadow-sm hover:ring-2 hover:ring-brand-600">
                    <span lang="fa" className="fa text-2xl">{l.char}</span>
                    <span className="text-sm">{l.name.translit}</span>
                  </Link>
                </li>
              ) : null;
            })}
          </ul>
        </section>
      )}

      <nav aria-label="Lettres voisines" className="flex justify-between gap-3">
        {prev ? <Link to={`/alphabet/${prev.id}`} className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold shadow-sm"><Icon name="arrowLeft" size={18} /><span lang="fa" className="fa">{prev.char}</span> {prev.name.translit}</Link> : <span />}
        {next ? <Link to={`/alphabet/${next.id}`} className="flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-3 font-semibold text-white shadow-sm">{next.name.translit} <span lang="fa" className="fa">{next.char}</span><Icon name="arrowRight" size={18} /></Link> : <span />}
      </nav>
    </article>
  );
}
