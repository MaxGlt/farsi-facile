import { describe, expect, it } from "vitest";
import { addDays, diffDays } from "@/lib/dates";
import { isCorrectAnswer, normalizePersian, toPersianDigits } from "@/lib/persian";
import { createCard, isDue, reviewCard } from "@/features/review/sm2";
import { displayedStreak, registerActivity } from "@/features/progress/streak";

describe("normalisation du persan", () => {
  it("accepte les lettres d'un clavier arabe (ي, ك)", () => {
    expect(isCorrectAnswer("كتاب", ["کتاب"])).toBe(true);
    expect(isCorrectAnswer("مرسي", ["مرسی"])).toBe(true);
  });

  it("ignore voyelles, ponctuation, espaces et ZWNJ", () => {
    expect(isCorrectAnswer("سَلام", ["سلام"])).toBe(true);
    expect(isCorrectAnswer("خوبم ممنون", ["خوبم، ممنون"])).toBe(true);
    expect(isCorrectAnswer("رنگ ها", ["رنگ‌ها"])).toBe(true);
  });

  it("refuse une réponse vide ou fausse", () => {
    expect(isCorrectAnswer("   ", ["سلام"])).toBe(false);
    expect(isCorrectAnswer("سلم", ["سلام"])).toBe(false);
  });

  it("convertit les chiffres", () => {
    expect(normalizePersian("۱۲۳")).toBe("123");
    expect(toPersianDigits(2026)).toBe("۲۰۲۶");
  });
});

describe("dates", () => {
  it("ajoute des jours en changeant de mois et d'année", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("compte les jours malgré le changement d'heure", () => {
    expect(diffDays("2026-03-28", "2026-03-30")).toBe(2);
  });
});

describe("SM-2", () => {
  const today = "2026-12-14";

  it("une nouvelle carte est due le lendemain", () => {
    const c = createCard("salam", today);
    expect(c.due).toBe("2026-12-15");
    expect(isDue(c, today)).toBe(false);
    expect(isDue(c, "2026-12-15")).toBe(true);
  });

  it("intervalles 1, 6 puis × facilité", () => {
    let c = createCard("salam", today);
    c = reviewCard(c, 4, today);
    expect(c.interval).toBe(1);
    c = reviewCard(c, 4, today);
    expect(c.interval).toBe(6);
    c = reviewCard(c, 4, today);
    expect(c.interval).toBe(Math.round(6 * c.ease));
  });

  it("un oubli remet la carte à zéro et baisse la facilité (min 1.3)", () => {
    let c = { ...createCard("salam", today), repetitions: 5, interval: 40 };
    c = reviewCard(c, 1, today);
    expect(c.repetitions).toBe(0);
    expect(c.interval).toBe(1);
    expect(c.ease).toBeLessThan(2.5);
    for (let i = 0; i < 20; i++) c = reviewCard(c, 0, today);
    expect(c.ease).toBe(1.3);
  });

  it("« facile » augmente la facilité", () => {
    expect(reviewCard(createCard("x", today), 5, today).ease).toBe(2.6);
  });
});

describe("série de jours", () => {
  const empty = { streak: 0, longestStreak: 0, lastActiveDate: null };

  it("démarre, continue, et ne compte pas deux fois le même jour", () => {
    let s = registerActivity(empty, "2026-12-14");
    s = registerActivity(s, "2026-12-14");
    expect(s.streak).toBe(1);
    s = registerActivity(s, "2026-12-15");
    expect(s.streak).toBe(2);
    expect(s.longestStreak).toBe(2);
  });

  it("repart à 1 après un jour manqué, en gardant le record", () => {
    let s = registerActivity(registerActivity(empty, "2026-12-14"), "2026-12-15");
    expect(displayedStreak(s, "2026-12-17")).toBe(0);
    s = registerActivity(s, "2026-12-17");
    expect(s.streak).toBe(1);
    expect(s.longestStreak).toBe(2);
  });
});
