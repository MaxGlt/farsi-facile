import { describe, expect, it } from "vitest";
import { buildDrill, buildNumberOptions, confusables, DRILL_LENGTH, isWrittenNumber, numberWord, OPTION_COUNT, RANGES, restoreDrill, vocabIdOf, type DrillState } from "@/features/numbers/numbers";
import { vocabById } from "@/lib/content";
import { toPersianDigits } from "@/lib/persian";

const ONE_TO_100 = Array.from({ length: 100 }, (_, i) => i + 1);

describe("nombres en lettres", () => {
  it("chaque nombre simple renvoie au bon mot des leçons", () => {
    const simple = ONE_TO_100.filter((n) => vocabIdOf(n));
    expect(simple).toHaveLength(28); // 1 à 20, puis 30, 40… 100
    // La traduction du mot contient le nombre en chiffres persans : « trente (۳۰) ».
    for (const n of simple) expect(numberWord(n, vocabById).fr, String(n)).toContain(`(${toPersianDigits(n)})`);
  });

  it("compose les autres comme dans la leçon 11", () => {
    const { fa, faVowelled, translit, romanization } = vocabById.get("bist-o-yek")!;
    expect(numberWord(21, vocabById)).toMatchObject({ fa, faVowelled, translit, romanization });
    expect(numberWord(35, vocabById)).toMatchObject({ fa: "سی و پنج", translit: "si-o pandj" });
    expect(numberWord(99, vocabById)).toMatchObject({ fa: "نود و نه", translit: "navad-o noh" });
  });

  it("donne un mot différent à chaque nombre de 1 à 100, et refuse les autres", () => {
    expect(new Set(ONE_TO_100.map((n) => numberWord(n, vocabById).translit)).size).toBe(100);
    for (const bad of [0, -1, 2.5, 101, 110]) expect(() => numberWord(bad, vocabById), String(bad)).toThrow();
  });
});

describe("série de questions sur les nombres", () => {
  it("propose des erreurs plausibles", () => {
    expect(confusables(47)).toEqual([74, 37, 48]);
    expect(confusables(50)).toEqual([55]); // ni « 05 » ni « 00 »
    expect(confusables(11)).not.toContain(11);
  });

  it.each(RANGES)("$id : propose des nombres différents, dans les limites, dont le bon", (range) => {
    for (let n = range.min; n <= range.max; n++) {
      const options = buildNumberOptions(n, range);
      expect(new Set(options).size).toBe(OPTION_COUNT);
      expect(options).toContain(n);
      for (const o of options) expect(o >= range.min && o <= range.max, `${n} → ${o}`).toBe(true);
    }
  });

  it.each(RANGES)("$id : mêle les trois exercices sans répéter un nombre", (range) => {
    const drill = buildDrill(range);
    expect(drill).toHaveLength(DRILL_LENGTH);
    expect(new Set(drill.map((q) => q.n)).size).toBe(DRILL_LENGTH);
    expect(new Set(drill.map((q) => q.kind))).toEqual(new Set(["read", "say", "write"]));
  });

  it("corrige un nombre écrit en chiffres persans", () => {
    expect(isWrittenNumber("۴۷", 47)).toBe(true);
    expect(isWrittenNumber("۱۰۰", 100)).toBe(true);
    for (const bad of ["۷۴", "۰۴۷", "۴", ""]) expect(isWrittenNumber(bad, 47), bad).toBe(false);
  });
});

describe("reprise d'une série sur les nombres", () => {
  const state: DrillState = { rangeId: "1-100", questions: buildDrill(RANGES[2]), pos: 4, missed: [1, 3] };
  const saved = JSON.parse(JSON.stringify(state)) as Record<string, unknown>;

  it("retrouve les mêmes questions", () => {
    expect(restoreDrill(saved)).toEqual(state);
  });

  it("ignore un enregistrement invalide", () => {
    const question = { kind: "read", n: 5, options: [5, 6] };
    expect(restoreDrill({ ...saved, questions: [question], pos: 0, missed: [] })).not.toBeNull();
    for (const bad of [{ ...question, n: 500 }, { ...question, kind: "x" }, { ...question, options: [6, 7] }, { ...question, options: ["5"] }, null])
      expect(restoreDrill({ ...saved, questions: [bad], pos: 0, missed: [] }), JSON.stringify(bad)).toBeNull();
    for (const raw of [null, {}, { ...saved, rangeId: "x" }, { ...saved, pos: 99 }, { ...saved, missed: [99] }, { ...saved, questions: [] }]) expect(restoreDrill(raw)).toBeNull();
  });
});
