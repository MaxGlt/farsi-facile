/**
 * Reprise d'une activité en cours (leçon, quiz, révision) après un rechargement.
 * - « local » : gardé même si l'onglet est fermé (leçon commencée) ;
 * - « session » : gardé pour cet onglet seulement (quiz, révision du jour).
 * Ce qui est relu n'est pas fiable (ancienne version, contenu modifié) :
 * chaque appelant le vérifie avant de s'en servir.
 */
import { STORAGE_PREFIX } from "@/lib/storage";

type Kind = "local" | "session";

const area = (kind: Kind) => (kind === "local" ? window.localStorage : window.sessionStorage);
const keyOf = (name: string) => `${STORAGE_PREFIX}en-cours:${name}`;

export function loadSession(kind: Kind, name: string): unknown {
  try {
    return JSON.parse(area(kind).getItem(keyOf(name)) ?? "null");
  } catch {
    return null;
  }
}

export function saveSession(kind: Kind, name: string, value: unknown): void {
  try {
    area(kind).setItem(keyOf(name), JSON.stringify(value));
  } catch {
    /* stockage indisponible : l'activité continue, sans reprise possible */
  }
}

export function clearSession(kind: Kind, name: string): void {
  try {
    area(kind).removeItem(keyOf(name));
  } catch {
    /* rien à effacer */
  }
}

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
export const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
/** Entier compris entre 0 et `max` inclus. */
export const isIndex = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
