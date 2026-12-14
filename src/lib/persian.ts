/**
 * Outils Unicode pour le persan.
 *
 * Pourquoi c'est indispensable : un même mot persan peut s'écrire avec des
 * octets différents selon le clavier utilisé (clavier arabe vs persan),
 * avec ou sans voyelles courtes, avec un espace ou un ZWNJ… Pour corriger
 * équitablement les réponses tapées, on compare des formes NORMALISÉES.
 */

/** Variantes arabes → lettres persanes. */
const LETTER_VARIANTS: Record<string, string> = {
  "ي": "ی", // ي arabe → ی persan
  "ى": "ی", // ى (alef maqsura) → ی
  "ك": "ک", // ك arabe → ک persan
  "ة": "ه", // ة (tâ marbuta) → ه
};

/** Harakat (voyelles courtes, sukun, tashdid…) et tatweel. */
const DIACRITICS = /[ً-ٰٟـ]/g;
/** Ponctuation persane et latine ignorée lors de la correction. */
const PUNCTUATION = /[،؛؟٫٬.,;:!?¿¡«»"'“”‘’()\-\u2013\u2014…]/g; // \u2013 et \u2014 : tirets moyen et long
/** Espaces, ZWNJ (نیم‌فاصله) et ZWJ : on les ignore, un débutant les confond. */
const SPACES = /[\s‌‍‎‏]+/g;

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Convertit les chiffres persans et arabes en chiffres latins. */
export function toLatinDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (d) => {
    const i = PERSIAN_DIGITS.indexOf(d);
    return String(i >= 0 ? i : ARABIC_DIGITS.indexOf(d));
  });
}

/** Convertit un nombre en chiffres persans (ex. 12 → « ۱۲ »). */
export function toPersianDigits(input: number | string): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]!);
}

/** Forme canonique utilisée pour comparer deux réponses. */
export function normalizePersian(input: string): string {
  let s = input.normalize("NFC");
  s = s.replace(/[يىكة]/g, (c) => LETTER_VARIANTS[c] ?? c);
  s = s.replace(DIACRITICS, "");
  s = toLatinDigits(s);
  s = s.replace(PUNCTUATION, "");
  s = s.replace(SPACES, "");
  return s;
}

/** Vrai si la saisie correspond à l'une des réponses acceptées. */
export function isCorrectAnswer(input: string, accepted: readonly string[]): boolean {
  const n = normalizePersian(input);
  return n.length > 0 && accepted.some((a) => normalizePersian(a) === n);
}

/** Retire le tatweel (utile pour comparer une forme de lettre à son caractère). */
export function stripTatweel(input: string): string {
  return input.replace(/ـ/g, "");
}
