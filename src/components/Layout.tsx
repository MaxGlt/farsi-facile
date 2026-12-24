/**
 * Mise en page : en-tête + navigation.
 * Mobile-first : barre d'onglets fixée en bas (zone du pouce), qui passe
 * dans l'en-tête à partir de la largeur « md ».
 */
import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigationType } from "react-router";
import { Icon } from "@/components/ui/Icon";

/** Dépôt du projet : code, contenu pédagogique, signalement d'erreurs. */
const REPO_URL = "https://github.com/MaxGlt/farsi-facile";

const NAV = [
  { to: "/", label: "Accueil", icon: "home" },
  { to: "/alphabet", label: "Alphabet", icon: "ا" },
  { to: "/lecons", label: "Leçons", icon: "book" },
  { to: "/revision", label: "Révision", icon: "repeat" },
  { to: "/reglages", label: "Réglages", icon: "sliders" },
] as const;

function NavItems({ variant }: { variant: "top" | "bottom" }) {
  return (
    <>
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            variant === "bottom"
              ? `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${isActive ? "text-brand-700" : "text-stone-600"}`
              : `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-100 text-brand-900" : "text-stone-700 hover:bg-stone-100"}`
          }
        >
          {variant === "bottom" &&
            (item.icon === "ا" ? (
              <span aria-hidden="true" className="flex h-6 items-center font-fa text-lg font-bold leading-none">ا</span>
            ) : (
              <Icon name={item.icon} />
            ))}
          {item.label}
        </NavLink>
      ))}
    </>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  // Nouvelle page : on remonte en haut. Rechargement ou retour arrière (POP) : le navigateur
  // rétablit lui-même la position de lecture.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Aller au contenu
      </a>
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="flex items-baseline gap-2 font-bold text-brand-800">
            <span lang="fa" dir="rtl" className="fa text-xl">فارسی</span>
            <span>Farsi Facile</span>
          </NavLink>
          <nav aria-label="Navigation principale" className="hidden gap-1 md:flex">
            <NavItems variant="top" />
          </nav>
        </div>
      </header>

      <main id="contenu" className="mx-auto max-w-4xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-4xl px-4 pb-6 pt-2 text-sm text-stone-600">
        <p>
          Farsi Facile est libre et gratuit. Une erreur, une idée ?{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-800 underline hover:text-brand-900">
            Le code et le contenu sont sur GitHub
          </a>
          .
        </p>
      </footer>

      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-stone-200 bg-white md:hidden">
        <NavItems variant="bottom" />
      </nav>
    </div>
  );
}
