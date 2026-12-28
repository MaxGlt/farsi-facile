import { describe, expect, it } from "vitest";
import { isCorrectOrder, shuffleTiles, toTiles } from "@/features/exercises/wordOrder";
import { lessons, vocabById } from "@/lib/content";

const sentence = vocabById.get("man-yek-baradar-daram")!;

describe("remettre les mots dans l'ordre", () => {
  it("découpe la phrase sans la ponctuation, avec la translittération de chaque mot", () => {
    const tiles = toTiles(sentence);
    expect(tiles.map((t) => t.fa)).toEqual(["من", "یک", "برادر", "دارم"]);
    expect(tiles.map((t) => t.translit)).toEqual(["man", "yek", "barâdar", "dâram"]);
    // Le « ? » précédé d'une espace, à la française, ne fait pas une étiquette.
    expect(toTiles(vocabById.get("shoma-irani-hastid")!).map((t) => t.translit)).toEqual(["chomâ", "irâni", "hastid"]);
  });

  it("ne coupe pas au demi-espace", () => {
    expect(toTiles(vocabById.get("anha-hastand")!)).toHaveLength(2);
  });

  it("refuse une phrase dont la translittération n'a pas le même nombre de mots", () => {
    expect(() => toTiles(vocabById.get("si-o-panj-sal-daram")!)).toThrow(/nombre de mots/);
  });

  it("accepte le bon ordre seulement, et une phrase complète", () => {
    const tiles = toTiles(sentence);
    expect(isCorrectOrder(tiles, tiles)).toBe(true);
    expect(isCorrectOrder([...tiles].reverse(), tiles)).toBe(false);
    expect(isCorrectOrder(tiles.slice(0, 3), tiles)).toBe(false);
    expect(isCorrectOrder([], tiles)).toBe(false);
  });

  it("deux mots identiques sont interchangeables", () => {
    const [a, b, c] = toTiles(sentence);
    const twin = { ...a!, id: 9 };
    expect(isCorrectOrder([twin, b!, a!, c!], [a!, b!, twin, c!])).toBe(true);
  });

  it("le mélange garde tous les mots et ne donne jamais la réponse", () => {
    const tiles = toTiles(sentence);
    for (let i = 0; i < 300; i++) {
      const mixed = shuffleTiles(tiles);
      expect(mixed.map((t) => t.id).sort()).toEqual([0, 1, 2, 3]);
      expect(isCorrectOrder(mixed, tiles)).toBe(false);
    }
  });

  it.each(lessons.flatMap((l) => l.exercises.filter((e) => e.type === "order").map((e) => [e.id, e.vocabId] as const)))(
    "%s : la phrase se découpe en au moins trois étiquettes",
    (_, vocabId) => {
      expect(toTiles(vocabById.get(vocabId)!).length).toBeGreaterThanOrEqual(3);
    },
  );
});
