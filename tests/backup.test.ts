import { describe, expect, it } from "vitest";
import { mergeBackup, parseBackup, serializeBackup, type BackupData } from "@/features/settings/backup";
import { createCard, reviewCard } from "@/features/review/sm2";

const empty: BackupData = {
  progress: { streak: 0, longestStreak: 0, lastActiveDate: null, completedLessons: {}, lettersSeen: [] },
  cards: {},
};

const salam = createCard("salam", "2026-12-20");
const data: BackupData = {
  progress: {
    streak: 3,
    longestStreak: 8,
    lastActiveDate: "2026-12-23",
    completedLessons: { "a1-01-salutations": { completedAt: "2026-12-20", bestScore: 80 } },
    lettersSeen: ["alef", "be"],
  },
  cards: { salam: reviewCard(salam, 4, "2026-12-23"), mersi: createCard("mersi", "2026-12-20") },
};

describe("export et import de la progression", () => {
  it("retrouve exactement ce qui a été exporté", () => {
    expect(parseBackup(serializeBackup(data, "2026-12-24"))).toEqual(data);
    expect(parseBackup(serializeBackup(empty, "2026-12-24"))).toEqual(empty);
  });

  it("refuse un fichier abîmé ou étranger", () => {
    const valid = JSON.parse(serializeBackup(data, "2026-12-24"));
    const bad: unknown[] = [
      null,
      [],
      {},
      { ...valid, app: "autre" },
      { ...valid, version: 2 },
      { ...valid, cards: { salam: { ...valid.cards.salam, id: "mersi" } } },
      { ...valid, cards: { salam: { ...valid.cards.salam, due: "2026-02-31" } } },
      { ...valid, cards: { salam: { ...valid.cards.salam, ease: "2.5" } } },
      { ...valid, progress: { ...valid.progress, streak: -1 } },
      { ...valid, progress: { ...valid.progress, lettersSeen: [1] } },
    ];
    for (const b of bad) expect(parseBackup(JSON.stringify(b)), JSON.stringify(b)).toBeNull();
    for (const text of ["", "pas du JSON", "{"]) expect(parseBackup(text)).toBeNull();
  });

  it("sur un appareil neuf, reprend toute la sauvegarde ; une sauvegarde vide ne change rien", () => {
    expect(mergeBackup(empty, data)).toEqual(data);
    expect(mergeBackup(data, empty)).toEqual(data);
    expect(mergeBackup(data, data)).toEqual(data);
  });

  it("garde le meilleur score, la dernière date et toutes les lettres vues", () => {
    const other: BackupData = {
      ...empty,
      progress: {
        ...empty.progress,
        completedLessons: {
          "a1-01-salutations": { completedAt: "2026-12-22", bestScore: 60 },
          "a1-02-chiffres": { completedAt: "2026-12-22", bestScore: 100 },
        },
        lettersSeen: ["be", "pe"],
      },
    };
    const { progress } = mergeBackup(data, other);
    expect(progress.completedLessons).toEqual({
      "a1-01-salutations": { completedAt: "2026-12-22", bestScore: 80 },
      "a1-02-chiffres": { completedAt: "2026-12-22", bestScore: 100 },
    });
    expect(progress.lettersSeen).toEqual(["alef", "be", "pe"]);
  });

  it("garde la série la plus récente et le record", () => {
    const older: BackupData = { ...empty, progress: { ...empty.progress, streak: 12, longestStreak: 12, lastActiveDate: "2026-12-01" } };
    for (const merged of [mergeBackup(data, older), mergeBackup(older, data)])
      expect(merged.progress).toMatchObject({ streak: 3, lastActiveDate: "2026-12-23", longestStreak: 12 });
  });

  it("garde la révision la plus récente de chaque carte", () => {
    const newer = reviewCard(data.cards.salam!, 5, "2026-12-24");
    const other: BackupData = { ...empty, cards: { salam: newer } };
    expect(mergeBackup(data, other).cards).toEqual({ ...data.cards, salam: newer });
    expect(mergeBackup(other, data).cards).toEqual({ ...data.cards, salam: newer });
  });
});
