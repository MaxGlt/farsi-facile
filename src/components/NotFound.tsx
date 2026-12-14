import { Link } from "react-router";

export function NotFound() {
  return (
    <div className="py-16 text-center">
      <p lang="fa" dir="rtl" className="fa text-4xl text-brand-700">گم شدیم!</p>
      <p className="mt-2 text-stone-700">« On s'est perdus ! » Cette page n'existe pas.</p>
      <Link to="/" className="mt-6 inline-block font-semibold text-brand-700 underline">Retour à l'accueil</Link>
    </div>
  );
}
