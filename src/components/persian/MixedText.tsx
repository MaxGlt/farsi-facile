/**
 * Texte français qui cite du persan : chaque passage persan est isolé
 * (sens de lecture droite-gauche, police persane) sans perturber la
 * ponctuation française qui l'entoure.
 */

/** Suite de mots en écriture persane (lettres, signes, demi-espaces), espaces compris entre deux mots. */
const PERSIAN_RUN = /([؀-ۿ‌]+(?:[ ‌]+[؀-ۿ‌]+)*)/;

export function MixedText({ text }: { text: string }) {
  return (
    <>
      {text.split(PERSIAN_RUN).map((part, i) =>
        i % 2 === 1 ? (
          <bdi key={i} lang="fa" dir="rtl" className="font-fa text-[1.1em]">{part}</bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}
