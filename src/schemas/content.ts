/**
 * Schémas du contenu pédagogique.
 *
 * C'est la SOURCE UNIQUE de vérité : les types TypeScript (z.infer), la
 * validation à l'exécution et les JSON Schema de /content/schemas (pour
 * l'autocomplétion des contributeurs dans VS Code) en sont tous dérivés.
 * Pour modifier le format d'une leçon, on modifie ce fichier, puis on lance
 * `npm run schemas`.
 */
import { z } from "zod";

/** Identifiant stable : minuscules, chiffres et tirets. Ne jamais renommer. */
const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "id : minuscules, chiffres et tirets uniquement");
const NonEmpty = z.string().trim().min(1);
/** Chemin relatif à /public (ex. "audio/alphabet/be.mp3"). */
const AssetPath = z.string().regex(/^(audio|images)\/[\w\-/.]+$/, "chemin d'asset relatif à /public");

export const LetterFormSchema = z.enum(["isolated", "initial", "medial", "final"]);

/** Un mot ou une expression, avec ses trois « couches » d'affichage. */
export const WordSchema = z.object({
  fa: NonEmpty.describe("Orthographe persane usuelle, sans voyelles courtes"),
  faVowelled: NonEmpty.describe("Même texte avec les harakat (ـَ ـِ ـُ ـْ) pour les débutants"),
  translit: NonEmpty.describe("Translittération francisée (â, ch, kh, tch, dj…)"),
  romanization: NonEmpty.describe("Romanisation standard (ā, š, x, č, ǰ…)"),
  fr: NonEmpty.describe("Traduction française"),
  audio: AssetPath.optional(),
  tts: NonEmpty.optional().describe(
    "Texte lu par la synthèse vocale (scripts/generate-audio.py) quand elle lit mal `fa` : on ajoute juste la voyelle utile, ex. نُه pour « noh » (sinon lu « na »)",
  ),
});

export const LetterSchema = z.object({
  id: Id,
  order: z.number().int().min(1).max(32),
  char: z.string().length(1).describe("Forme isolée : un seul caractère Unicode"),
  name: z.object({ fa: NonEmpty, translit: NonEmpty, romanization: NonEmpty }),
  sound: z.object({ ipa: NonEmpty, descriptionFr: NonEmpty }),
  forms: z.object({
    isolated: NonEmpty,
    initial: NonEmpty,
    medial: NonEmpty,
    final: NonEmpty,
  }).describe("Écrire les formes liées avec le tatweel « ـ » (U+0640)"),
  connectsToNext: z.boolean().describe("false pour les 7 lettres qui ne se lient jamais à gauche : ا د ذ ر ز ژ و"),
  audio: AssetPath.optional(),
  examples: z.array(WordSchema.extend({ form: LetterFormSchema })).min(1),
  similarLetters: z.array(Id).optional(),
  tipFr: z.string().optional(),
});

export const AlphabetSchema = z.object({
  $schema: z.string().optional(),
  letters: z.array(LetterSchema).length(32),
});

/** Du plus relâché au plus soigné : familier < neutre < formel (poli) < soutenu (écrit, discours). */
export const RegisterSchema = z.enum(["familier", "neutre", "formel", "soutenu"]);

export const VocabItemSchema = WordSchema.extend({
  id: Id.describe("Clé de la carte de révision : unique dans TOUT le site, ne jamais renommer"),
  register: RegisterSchema.optional(),
  usageFr: z
    .string()
    .optional()
    .describe("« Quand l'utiliser ? » : une situation concrète (avec qui, où). Ex. « Avec un inconnu ou une personne âgée. »"),
  image: AssetPath.optional(),
  noteFr: z.string().optional(),
});

const McqSchema = z.object({
  id: Id,
  type: z.literal("mcq"),
  direction: z.enum(["fa-to-fr", "fr-to-fa"]),
  promptFr: NonEmpty,
  options: z.array(Id).min(2).describe("ids de vocabulaire de la leçon"),
  answer: Id,
});

const MatchSchema = z.object({
  id: Id,
  type: z.literal("match"),
  promptFr: NonEmpty,
  pairs: z.array(z.object({ vocabId: Id, with: z.enum(["fr", "image"]) })).min(2),
});

const TypingSchema = z.object({
  id: Id,
  type: z.literal("typing"),
  promptFr: NonEmpty,
  answer: NonEmpty,
  acceptedAnswers: z.array(NonEmpty).optional(),
  vocabId: Id.optional().describe(
    "Mot du vocabulaire attendu : sa prononciation est affichée en aide. Si la réponse n'est pas dans le vocabulaire, renseigner `hint`.",
  ),
  hint: WordSchema.pick({ fa: true, faVowelled: true, translit: true, romanization: true, fr: true })
    .optional()
    .describe("Mot attendu, quand il n'est pas dans le vocabulaire de la leçon"),
});

const ListeningSchema = z.object({
  id: Id,
  type: z.literal("listening"),
  mode: z.enum(["choose", "transcribe"]),
  vocabId: Id,
  options: z.array(Id).optional().describe("Obligatoire en mode « choose »"),
  acceptedAnswers: z.array(NonEmpty).optional(),
});

const OrderSchema = z.object({
  id: Id,
  type: z.literal("order"),
  promptFr: NonEmpty,
  vocabId: Id.describe("Phrase du vocabulaire à reconstituer (3 mots au moins, un seul ordre naturel). Les étiquettes en sont tirées automatiquement."),
});

export const ExerciseSchema = z.discriminatedUnion("type", [McqSchema, MatchSchema, TypingSchema, ListeningSchema, OrderSchema]);

export const LessonSchema = z
  .object({
    $schema: z.string().optional(),
    schemaVersion: z.literal(1),
    id: Id,
    level: z.enum(["A1", "A2", "B1"]),
    order: z.number().int().min(1),
    title: z.object({ fr: NonEmpty, fa: NonEmpty }),
    descriptionFr: NonEmpty,
    estimatedMinutes: z.number().int().positive(),
    prerequisites: z.array(Id),
    objectivesFr: z.array(NonEmpty),
    vocabulary: z.array(VocabItemSchema).min(1),
    exercises: z.array(ExerciseSchema).min(1),
  })
  // Vérifications croisées : un exercice ne peut citer que le vocabulaire de sa leçon.
  .superRefine((lesson, ctx) => {
    const ids = new Set(lesson.vocabulary.map((v) => v.id));
    const check = (ref: string, path: (string | number)[]) => {
      if (!ids.has(ref)) ctx.addIssue({ code: "custom", path, message: `vocabulaire inconnu : "${ref}"` });
    };
    lesson.exercises.forEach((ex, i) => {
      const base = ["exercises", i];
      switch (ex.type) {
        case "mcq":
          ex.options.forEach((o, j) => check(o, [...base, "options", j]));
          check(ex.answer, [...base, "answer"]);
          if (!ex.options.includes(ex.answer))
            ctx.addIssue({ code: "custom", path: [...base, "answer"], message: "la réponse doit figurer dans les options" });
          break;
        case "match":
          ex.pairs.forEach((p, j) => {
            check(p.vocabId, [...base, "pairs", j, "vocabId"]);
            const item = lesson.vocabulary.find((v) => v.id === p.vocabId);
            if (p.with === "image" && item && !item.image)
              ctx.addIssue({ code: "custom", path: [...base, "pairs", j], message: `"${p.vocabId}" n'a pas d'image` });
          });
          break;
        case "listening":
          check(ex.vocabId, [...base, "vocabId"]);
          if (ex.mode === "choose") {
            if (!ex.options?.includes(ex.vocabId))
              ctx.addIssue({ code: "custom", path: [...base, "options"], message: "en mode « choose », options doit contenir vocabId" });
            ex.options?.forEach((o, j) => check(o, [...base, "options", j]));
          }
          break;
        case "order":
          check(ex.vocabId, [...base, "vocabId"]);
          break;
        case "typing":
          break;
      }
    });
  });

export type LetterForm = z.infer<typeof LetterFormSchema>;
export type Word = z.infer<typeof WordSchema>;
export type Letter = z.infer<typeof LetterSchema>;
export type VocabItem = z.infer<typeof VocabItemSchema>;
export type Exercise = z.infer<typeof ExerciseSchema>;
export type Lesson = z.infer<typeof LessonSchema>;

/* ------------------------------------------------------------------ */
/* Anecdotes « Le saviez-vous ? »                                      */
/* ------------------------------------------------------------------ */

/** Une source vérifiable : dictionnaire, encyclopédie, institution. */
export const SourceSchema = z.object({
  label: NonEmpty.describe("Titre lisible, ex. « CNRTL, étymologie de « azur » »"),
  url: z.url().optional().describe("Lien vers la page consultée (facultatif pour un livre)"),
});

export const AnecdoteSchema = z.object({
  id: Id,
  titleFr: NonEmpty.describe("Titre court, ex. « Du bleu persan à l'azur »"),
  textFr: NonEmpty.max(420).describe("2 ou 3 phrases, 420 caractères au plus. Uniquement des faits que les sources confirment."),
  vocabIds: z.array(Id).optional().describe("Mots de leçon sur lesquels afficher l'anecdote"),
  letterIds: z.array(Id).optional().describe("Lettres de l'alphabet sur lesquelles afficher l'anecdote"),
  sources: z.array(SourceSchema).min(1, "Chaque anecdote doit citer au moins une source").describe("Au moins une source qui confirme TOUT le texte"),
});

export const AnecdotesFileSchema = z.object({
  $schema: z.string().optional(),
  schemaVersion: z.literal(1),
  anecdotes: z.array(AnecdoteSchema).min(1),
});

export type Anecdote = z.infer<typeof AnecdoteSchema>;
