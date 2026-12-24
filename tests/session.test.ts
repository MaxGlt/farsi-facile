import { describe, expect, it } from "vitest";
import { buildQuiz, restoreQuiz, serializeQuiz } from "@/features/alphabet/quiz";
import { currentStep, newSession, parseStep, restoreSession } from "@/features/lessons/lessonSession";
import { restoreReview } from "@/features/review/reviewSession";
import { lessons, letters } from "@/lib/content";

const viaJson = (v: unknown): unknown => JSON.parse(JSON.stringify(v));

describe("reprise d'une leçon", () => {
  const lesson = lessons[0]!;
  const [first] = lesson.exercises;

  it("retrouve l'étape, la file d'exercices et les premiers essais", () => {
    const base = newSession(lesson);
    const s = { ...base, step: "exercices" as const, queue: [...base.queue, first!.id], pos: 2, firstTry: { [first!.id]: false } };
    expect(restoreSession(viaJson(s), lesson)).toEqual(s);
  });

  it("repart de zéro si l'enregistrement est absent, abîmé ou ne correspond plus au contenu", () => {
    const base = newSession(lesson);
    for (const raw of [null, "x", [], { ...base, step: 999 }, { ...base, pos: 99 }, { ...base, queue: ["inconnu"] }, { ...base, queue: [...base.queue, "inconnu"] }, { ...base, queue: base.queue.slice(1) }, { ...base, firstTry: { a: 1 } }])
      expect(restoreSession(raw, lesson)).toEqual(base);
  });

  it("suit l'adresse, sinon l'étape enregistrée", () => {
    const s = { ...newSession(lesson), step: 3 };
    expect(currentStep("5", s, lesson)).toBe(5);
    expect(currentStep(null, s, lesson)).toBe(3);
    expect(currentStep("abc", s, lesson)).toBe(3);
    for (const bad of ["0", "-1", "1.5", "999", "", null]) expect(parseStep(bad, lesson), String(bad)).toBeNull();
  });

  it("montre le bilan au rechargement, mais recommence une leçon terminée que l'on rouvre", () => {
    const done = { ...newSession(lesson), step: "bilan" as const, score: 80 };
    expect(currentStep("bilan", done, lesson)).toBe("bilan");
    expect(currentStep(null, done, lesson)).toBe(1);
    expect(currentStep("bilan", newSession(lesson), lesson)).toBe(1);
  });
});

describe("reprise du quiz", () => {
  it("retrouve les mêmes questions, dans le même ordre", () => {
    const quiz = { pool: letters, questions: buildQuiz(letters), pos: 4, missed: [1, 3] };
    expect(restoreQuiz(viaJson(serializeQuiz(quiz)), letters)).toEqual(quiz);
  });

  it("ignore un enregistrement invalide", () => {
    const quiz = { pool: letters, questions: buildQuiz(letters), pos: 4, missed: [] };
    const saved = viaJson(serializeQuiz(quiz)) as Record<string, unknown>;
    for (const raw of [null, {}, { ...saved, pos: 99 }, { ...saved, missed: [99] }, { ...saved, questions: [] }]) expect(restoreQuiz(raw, letters)).toBeNull();
    expect(restoreQuiz(saved, letters.slice(0, 5))).toBeNull();
  });
});

describe("reprise de la révision", () => {
  const s = { date: "2026-12-24", queue: ["a", "b", "a"], initialSize: 2, pos: 1, requeued: ["a"] };

  it("reprend le jour même, pas le lendemain", () => {
    expect(restoreReview(viaJson(s), "2026-12-24", () => true)).toEqual(s);
    expect(restoreReview(viaJson(s), "2026-12-25", () => true)).toBeNull();
  });

  it("ignore une session vide ou qui cite un mot disparu", () => {
    expect(restoreReview(s, "2026-12-24", (id) => id !== "b")).toBeNull();
    expect(restoreReview({ ...s, queue: [], pos: 0, initialSize: 0 }, "2026-12-24", () => true)).toBeNull();
    expect(restoreReview({ ...s, pos: 9 }, "2026-12-24", () => true)).toBeNull();
  });
});
