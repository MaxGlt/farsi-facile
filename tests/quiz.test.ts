import { describe, expect, it } from "vitest";
import { buildOptions, buildQuiz, distinctForms, OPTION_COUNT, positionLabel, QUIZ_LENGTH } from "@/features/alphabet/quiz";
import { getLetter, letters } from "@/lib/content";

describe("quiz de l'alphabet", () => {
  it("retient 4 formes pour une lettre liée, 2 pour une lettre qui ne se lie pas à la suivante", () => {
    for (const l of letters)
      expect(distinctForms(l), l.id).toEqual(l.connectsToNext ? ["isolated", "initial", "medial", "final"] : ["isolated", "medial"]);
  });

  it("n'annonce pas « au milieu » pour une forme qui sert aussi en fin de mot", () => {
    expect(positionLabel(getLetter("dal")!, "medial")).toBe("liée à la lettre précédente");
    expect(positionLabel(getLetter("be")!, "medial")).toBe("au milieu d'un mot");
  });

  it("propose des lettres différentes, dont la bonne et celles que l'on confond avec elle", () => {
    for (const l of letters) {
      const ids = buildOptions(l, letters).map((o) => o.id);
      expect(new Set(ids).size, l.id).toBe(OPTION_COUNT);
      expect(ids).toContain(l.id);
      for (const s of (l.similarLetters ?? []).slice(0, OPTION_COUNT - 1)) expect(ids, `${l.id} → ${s}`).toContain(s);
    }
  });

  it("ne propose jamais deux réponses identiques à l'écran", () => {
    for (const style of ["translit", "romanization"] as const)
      expect(new Set(letters.map((l) => l.name[style])).size).toBe(letters.length);
    for (const form of ["isolated", "initial", "medial", "final"] as const)
      expect(new Set(letters.map((l) => l.forms[form])).size).toBe(letters.length);
  });

  it("ne répète pas une lettre quand il y en a assez", () => {
    const quiz = buildQuiz(letters);
    expect(quiz).toHaveLength(QUIZ_LENGTH);
    expect(new Set(quiz.map((q) => q.letter.id)).size).toBe(QUIZ_LENGTH);
  });

  it("fonctionne avec peu de lettres, sans en sortir", () => {
    const pool = letters.slice(0, OPTION_COUNT);
    const quiz = buildQuiz(pool);
    expect(quiz).toHaveLength(QUIZ_LENGTH);
    for (const q of quiz) for (const o of q.options) expect(pool).toContain(o);
    expect(() => buildQuiz(letters.slice(0, OPTION_COUNT - 1))).toThrow();
  });
});
