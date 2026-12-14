/**
 * Génère les JSON Schema de /content/schemas à partir des schémas Zod.
 * Usage : npm run schemas
 * Les fichiers JSON de contenu y font référence via "$schema", ce qui donne
 * l'autocomplétion et le soulignement des erreurs dans VS Code.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { AlphabetSchema, AnecdotesFileSchema, LessonSchema } from "../src/schemas/content";

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), "../content/schemas");
mkdirSync(outDir, { recursive: true });

const targets = {
  "alphabet.schema.json": AlphabetSchema,
  "lesson.schema.json": LessonSchema,
  "anecdotes.schema.json": AnecdotesFileSchema,
} as const;

for (const [file, schema] of Object.entries(targets)) {
  // io: "input" → décrit ce que le contributeur écrit (champs optionnels inclus).
  const json = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" });
  writeFileSync(resolve(outDir, file), JSON.stringify(json, null, 2) + "\n", "utf8");
  console.log(`✓ content/schemas/${file}`);
}
