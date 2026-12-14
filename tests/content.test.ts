/**
 * Validation du contenu pédagogique. Lancée en CI avant chaque déploiement :
 * un contributeur qui casse un JSON voit l'erreur dans sa pull request.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { anecdoteOfTheDay, anecdotes, lessons, letters, vocabById } from "@/lib/content";
import { isCorrectAnswer, stripTatweel } from "@/lib/persian";

describe("fichiers référencés", () => {
  const assets = [
    ...letters.flatMap((l) => [l.audio, ...l.examples.map((e) => e.audio)]),
    ...lessons.flatMap((l) => l.vocabulary.flatMap((v) => [v.audio, v.image])),
  ].filter((p): p is string => Boolean(p));

  it.each([...new Set(assets)])("public/%s existe", (path) => {
    // Audio manquant ? python scripts/generate-audio.py --voice … (voir docs/CONTRIBUER.md)
    expect(existsSync(resolve(__dirname, "../public", path))).toBe(true);
  });
});

const NON_CONNECTING = new Set(["ا", "د", "ذ", "ر", "ز", "ژ", "و"]);
/** Lettres arabes qui n'ont rien à faire dans du texte persan (on veut ی et ک). */
const ARABIC_ONLY = /[يكى]/;

describe("alphabet", () => {
  it("contient 32 lettres numérotées de 1 à 32", () => {
    expect(letters.map((l) => l.order)).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
  });

  it("a des id et des caractères uniques", () => {
    expect(new Set(letters.map((l) => l.id)).size).toBe(32);
    expect(new Set(letters.map((l) => l.char)).size).toBe(32);
  });

  it.each(letters.map((l) => [l.id, l] as const))("%s : formes cohérentes avec la lettre", (_, l) => {
    for (const form of Object.values(l.forms)) expect(stripTatweel(form)).toBe(l.char);
    expect(l.forms.isolated).toBe(l.char);
    expect(l.connectsToNext).toBe(!NON_CONNECTING.has(l.char));
    if (l.connectsToNext) {
      expect(l.forms.initial).toBe(`${l.char}ـ`);
      expect(l.forms.medial).toBe(`ـ${l.char}ـ`);
    } else {
      expect(l.forms.initial).toBe(l.char);
      expect(l.forms.medial).toBe(`ـ${l.char}`);
    }
    expect(l.forms.final).toBe(`ـ${l.char}`);
  });

  it.each(letters.map((l) => [l.id, l] as const))("%s : chaque exemple contient la lettre", (_, l) => {
    for (const ex of l.examples) expect(ex.fa).toContain(l.char);
  });

  it("les lettres similaires existent", () => {
    const ids = new Set(letters.map((l) => l.id));
    for (const l of letters) for (const s of l.similarLetters ?? []) expect(ids, `${l.id} → ${s}`).toContain(s);
  });
});

describe("leçons", () => {
  it("au moins une leçon est chargée", () => {
    expect(lessons.length).toBeGreaterThan(0);
  });

  it("ids de leçons uniques", () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
  });

  it("ids de vocabulaire uniques dans tout le site (clés de révision)", () => {
    const seen = new Map<string, string>();
    for (const lesson of lessons)
      for (const v of lesson.vocabulary) {
        expect(seen.has(v.id), `"${v.id}" est dans ${seen.get(v.id)} et ${lesson.id}`).toBe(false);
        seen.set(v.id, lesson.id);
      }
  });

  it("les prérequis existent", () => {
    const ids = new Set(lessons.map((l) => l.id));
    for (const l of lessons) for (const p of l.prerequisites) expect(ids, `${l.id} → ${p}`).toContain(p);
  });

  it("pas de ي ou ك arabes dans le texte persan", () => {
    for (const lesson of lessons)
      for (const v of lesson.vocabulary) {
        expect(ARABIC_ONLY.test(v.fa), `${v.id} (fa)`).toBe(false);
        expect(ARABIC_ONLY.test(v.faVowelled), `${v.id} (faVowelled)`).toBe(false);
      }
  });

  it("faVowelled = fa + voyelles uniquement", () => {
    // On compare sans signes vocaliques des deux côtés : certains font partie de
    // l'orthographe usuelle (le tanwin de لطفاً), les autres ne figurent que dans faVowelled.
    const strip = (s: string) => s.replace(/[ً-ٰٟ]/g, "");
    for (const lesson of lessons) for (const v of lesson.vocabulary) expect(strip(v.faVowelled), v.id).toBe(strip(v.fa));
    for (const l of letters) for (const ex of l.examples) expect(strip(ex.faVowelled), `${l.id}: ${ex.fa}`).toBe(strip(ex.fa));
  });
});

describe("anecdotes", () => {
  it("ont des id uniques", () => {
    expect(new Set(anecdotes.map((a) => a.id)).size).toBe(anecdotes.length);
  });

  it.each(anecdotes.map((a) => [a.id, a] as const))("%s : cite au moins une source", (_, a) => {
    // Le schéma l'impose déjà ; ce test rend la règle visible dans le rapport.
    expect(a.sources.length).toBeGreaterThan(0);
    for (const s of a.sources) if (s.url) expect(s.url).toMatch(/^https:\/\//);
  });

  it.each(anecdotes.map((a) => [a.id, a] as const))("%s : renvoie à des mots et lettres qui existent", (_, a) => {
    const letterIds = new Set(letters.map((l) => l.id));
    for (const id of a.vocabIds ?? []) expect(vocabById.has(id), `mot inconnu : ${id}`).toBe(true);
    for (const id of a.letterIds ?? []) expect(letterIds.has(id), `lettre inconnue : ${id}`).toBe(true);
  });

  it("anecdote du jour : stable sur la journée, change le lendemain", () => {
    expect(anecdoteOfTheDay("2026-12-14")).toBe(anecdoteOfTheDay("2026-12-14"));
    expect(anecdoteOfTheDay("2026-12-15")).not.toBe(anecdoteOfTheDay("2026-12-14"));
  });
});

describe("aide aux débutants dans les exercices", () => {
  const PERSIAN = /[؀-ۿ]/;

  it.each(lessons.flatMap((l) => l.exercises.filter((e) => e.type === "typing").map((e) => [e.id, l, e] as const)))(
    "%s : l'exercice d'écriture indique le mot attendu (vocabId ou hint)",
    (_, lesson, ex) => {
      if (ex.type !== "typing") return;
      const word = ex.vocabId ? lesson.vocabulary.find((v) => v.id === ex.vocabId) : ex.hint;
      expect(word, "ajouter vocabId ou hint").toBeDefined();
      expect(isCorrectAnswer(ex.answer, [word!.fa]), "le mot indiqué doit être la réponse").toBe(true);
    },
  );

  it.each(lessons.flatMap((l) => l.exercises.map((e) => [e.id, e] as const)))(
    "%s : une consigne qui cite du persan donne sa prononciation entre parenthèses",
    (_, ex) => {
      if (!("promptFr" in ex) || !PERSIAN.test(ex.promptFr)) return;
      expect(ex.promptFr).toMatch(/\([^)]*[a-zâêîôû][^)]*\)/);
    },
  );
});
