/**
 * Dates « calendaires » au format AAAA-MM-JJ, dans le fuseau local de
 * l'utilisateur. On évite les timestamps pour la répétition espacée et la
 * série de jours : seule la date compte, et une chaîne se stocke et se
 * compare simplement.
 */
export type ISODate = string;

const pad = (n: number) => String(n).padStart(2, "0");

export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): ISODate {
  return toISODate(new Date());
}

function parse(iso: ISODate): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y: y!, m: m!, d: d! };
}

export function addDays(iso: ISODate, days: number): ISODate {
  const { y, m, d } = parse(iso);
  return toISODate(new Date(y, m - 1, d + days));
}

/** Nombre de jours entre a et b (b - a). Calculé en UTC pour ignorer les changements d'heure. */
export function diffDays(a: ISODate, b: ISODate): number {
  const pa = parse(a);
  const pb = parse(b);
  return Math.round((Date.UTC(pb.y, pb.m - 1, pb.d) - Date.UTC(pa.y, pa.m - 1, pa.d)) / 86_400_000);
}
