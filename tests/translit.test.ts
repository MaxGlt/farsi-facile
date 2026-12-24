import { describe, expect, it } from "vitest";
import { checkWritten } from "@/features/exercises/checkAnswer";
import { lessons } from "@/lib/content";
import { isCorrectTranslit, isLatinInput } from "@/lib/translit";

describe("réponses en lettres latines", () => {
  it("ignore accents, majuscules, tirets et lettres doublées", () => {
    for (const s of ["salâm", "salam", "Salaam ", "salām"]) expect(isCorrectTranslit(s, ["salâm"]), s).toBe(true);
    expect(isCorrectTranslit("hal e shoma", ["hâl-e chomâ"])).toBe(true);
  });

  it("accepte les graphies française, anglaise et standard", () => {
    for (const s of ["tchây", "chay", "čāy"]) expect(isCorrectTranslit(s, ["tchây"]), s).toBe(true);
    for (const s of ["khoub", "khub", "xub"]) expect(isCorrectTranslit(s, ["khoub"]), s).toBe(true);
    for (const s of ["pandj", "panj", "panǰ"]) expect(isCorrectTranslit(s, ["pandj"]), s).toBe(true);
  });

  it("refuse une réponse vide ou fausse", () => {
    for (const s of ["", " - ", "salim", "sala", "salamat"]) expect(isCorrectTranslit(s, ["salâm"]), s).toBe(false);
    expect(isCorrectTranslit("sab", ["chab"])).toBe(false);
  });

  it("distingue l'alphabet utilisé", () => {
    expect(isLatinInput("salâm")).toBe(true);
    expect(isLatinInput("سلام")).toBe(false);
    expect(checkWritten("سلام", ["سلام"], { translit: "salâm" })).toEqual({ correct: true, latin: false });
    expect(checkWritten("salam", ["سلام"], { translit: "salâm" })).toEqual({ correct: true, latin: true });
    expect(checkWritten("hastam", ["من هستم", "هستم", "hastam"], { translit: "man hastam" }).correct).toBe(true);
  });

  it("accepte les deux romanisations de chaque mot du site", () => {
    for (const v of lessons.flatMap((l) => l.vocabulary))
      for (const s of [v.translit, v.romanization]) expect(isCorrectTranslit(s, [v.translit]), `${v.id} : ${s}`).toBe(true);
  });
});
