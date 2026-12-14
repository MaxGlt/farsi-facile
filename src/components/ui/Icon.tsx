/**
 * Jeu d'icônes au trait, dessinées en SVG (grille 24 × 24, trait de 2).
 * Une seule source pour toutes les icônes du site : même épaisseur, même style,
 * et elles prennent la couleur du texte (currentColor). Aucun emoji.
 */
import type { SVGProps } from "react";

const PATHS = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9v12h14V9" /><path d="M10 21v-6h4v6" /></>,
  book: <><path d="M4 18V6a3 3 0 0 1 3-3h12v14H7a3 3 0 0 0-3 3 2 2 0 0 0 2 2h13" /></>,
  repeat: <><path d="m17 2 4 4-4 4" /><path d="M3 12v-1a5 5 0 0 1 5-5h13" /><path d="m7 22-4-4 4-4" /><path d="M21 12v1a5 5 0 0 1-5 5H3" /></>,
  sliders: <><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></>,
  volume: <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  backspace: <><path d="M21 5H9l-6 7 6 7h12z" /><path d="m17 9-6 6M11 9l6 6" /></>,
  check: <path d="M5 12.5 10 17.5 19 7" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  flame: <path d="M12 22c-4 0-7-3-7-7 0-3.5 2.5-5.5 4-8 .5 2 1.5 3 3 3.5C12 7 12.5 4.5 14 2c1 3.5 5 6.5 5 12 0 4.5-3 8-7 8z" />,
  cards: <><rect x="3" y="7" width="13" height="14" rx="2" /><path d="M8 3h11a2 2 0 0 1 2 2v12" /></>,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></>,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, className = "", ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
