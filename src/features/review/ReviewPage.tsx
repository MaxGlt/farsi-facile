/**
 * Session de révision (flashcards + SM-2).
 * Recto, au choix : le mot persan (et l'audio), sa traduction, ou l'audio seul.
 * Verso : persan, translittération et traduction.
 * L'utilisateur s'auto-évalue ; une carte ratée revient en fin de session.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AudioButton } from "@/components/persian/AudioButton";
import { PersianText } from "@/components/persian/PersianText";
import { RegisterBadge } from "@/components/persian/RegisterBadge";
import { vocabById } from "@/lib/content";
import { diffDays, todayISO } from "@/lib/dates";
import { clearSession, loadSession, saveSession } from "@/lib/session";
import { useProgress } from "@/stores/progress";
import { useSettings, type ReviewMode } from "@/stores/settings";
import { useSrs } from "@/stores/srs";
import { restoreReview, type ReviewSession } from "./reviewSession";
import { GRADE_BUTTONS, isDue, type Grade } from "./sm2";

const MODES: ReadonlyArray<{ value: ReviewMode; label: string }> = [
  { value: "fa-to-fr", label: "Persan → français" },
  { value: "fr-to-fa", label: "Français → persan" },
  { value: "listening", label: "À l'écoute" },
];

export function ReviewPage() {
  const cards = useSrs((s) => s.cards);
  const grade = useSrs((s) => s.grade);
  const recordActivity = useProgress((s) => s.recordActivity);
  const mode = useSettings((s) => s.reviewMode);
  const updateSettings = useSettings((s) => s.update);
  const today = todayISO();

  // File figée au démarrage : noter une carte ne doit pas réordonner la session en cours.
  // Elle est enregistrée : recharger la page garde l'avancement et les cartes à revoir.
  const [session, setSession] = useState<ReviewSession>(() => {
    const saved = restoreReview(loadSession("session", "revision"), today, (id) => id in cards && vocabById.has(id));
    if (saved) return saved;
    const due = Object.values(cards)
      .filter((c) => isDue(c, today) && vocabById.has(c.id))
      .sort((a, b) => a.due.localeCompare(b.due))
      .map((c) => c.id);
    return { date: today, queue: due, initialSize: due.length, pos: 0, requeued: [] };
  });
  const { queue, initialSize, pos, requeued } = session;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => saveSession("session", "revision", session), [session]);
  // Quitter la page termine la session ; la recharger (pas de démontage) la conserve.
  useEffect(() => () => clearSession("session", "revision"), []);

  const all = Object.values(cards);
  if (all.length === 0) {
    return (
      <Empty title="Rien à réviser pour l'instant">
        Termine une leçon : ses mots arriveront ici, et nous te les reproposerons au bon moment pour les mémoriser durablement.
        <Link to="/lecons" className="mt-4 block font-semibold text-brand-700 underline">Commencer une leçon</Link>
      </Empty>
    );
  }

  if (pos >= queue.length) {
    const nextDue = all.map((c) => c.due).filter((d) => d > today).sort()[0];
    return (
      <Empty title={initialSize > 0 ? "Révision terminée, bravo !" : "Tout est à jour"}>
        {nextDue
          ? `Prochaine révision ${diffDays(today, nextDue) === 1 ? "demain" : `dans ${diffDays(today, nextDue)} jours`}.`
          : "Reviens demain pour la suite."}
        <Link to="/lecons" className="mt-4 block font-semibold text-brand-700 underline">Apprendre de nouveaux mots</Link>
      </Empty>
    );
  }

  const id = queue[pos]!;
  const item = vocabById.get(id)!;

  const onGrade = (g: Grade) => {
    grade(id, g);
    recordActivity();
    const again = g < 3 && !requeued.includes(id);
    setSession({
      ...session,
      pos: pos + 1,
      queue: again ? [...queue, id] : queue,
      requeued: again ? [...requeued, id] : requeued,
    });
    setRevealed(false);
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <h1 className="shrink-0 text-xl font-bold">Révision</h1>
        <ProgressBar value={pos} max={queue.length} label="Avancement de la révision" />
        <span className="shrink-0 text-sm text-stone-600">{pos}/{queue.length}</span>
      </div>

      <div role="radiogroup" aria-label="Sens de la révision" className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={mode === m.value}
            onClick={() => updateSettings({ reviewMode: m.value })}
            className={`min-h-9 rounded-full border-2 px-3 text-sm font-medium ${mode === m.value ? "border-brand-700 bg-brand-700 text-white" : "border-stone-300 bg-white text-stone-700"}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <article className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-3xl bg-white p-6 shadow-sm" aria-live="polite">
        {revealed ? (
          <PersianText word={item} size="xl" layers={{ persian: true, translit: true, translation: true }} />
        ) : mode === "fa-to-fr" ? (
          <PersianText word={item} size="xl" layers={{ persian: true, translit: false, translation: false }} />
        ) : mode === "fr-to-fa" ? (
          <>
            <p className="text-center text-3xl font-medium">{item.fr}</p>
            {/* Départage les mots de même traduction (« merci » : mersi ou mamnun). */}
            {item.register && <RegisterBadge register={item.register} />}
          </>
        ) : (
          <p className="text-stone-700">Écoute, puis retrouve le mot et son sens.</p>
        )}
        {/* En français → persan, l'audio donnerait la réponse : il n'apparaît qu'au verso. */}
        {(revealed || mode !== "fr-to-fa") && (
          <AudioButton key={`${id}-${mode}`} src={item.audio} text={item.tts ?? item.fa} big={!revealed && mode === "listening"} />
        )}
        {revealed && item.usageFr && <p className="text-sm text-stone-700"><strong>Quand l'utiliser ?</strong> {item.usageFr}</p>}
        {revealed && item.noteFr && <p className="text-sm text-stone-700"><strong>À savoir :</strong> {item.noteFr}</p>}
      </article>

      {!revealed ? (
        <Button onClick={() => setRevealed(true)} autoFocus>Afficher la réponse</Button>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-center text-sm text-stone-700">Tu t'en souvenais ?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GRADE_BUTTONS.map((b) => (
              <Button key={b.grade} variant={b.grade < 3 ? "secondary" : "primary"} onClick={() => onGrade(b.grade)} title={b.hint}>
                {b.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="mt-3 text-stone-700">{children}</div>
    </div>
  );
}
