/**
 * Accès au stockage local, isolé ici pour deux raisons :
 * 1. localStorage peut être indisponible (navigation privée, quota plein,
 *    WebView restreinte) : on bascule alors en mémoire au lieu de planter.
 * 2. Le jour où l'on ajoutera des comptes, il suffira de fournir un autre
 *    StateStorage (synchronisation serveur) sans toucher aux composants.
 */
import { createJSONStorage, type StateStorage } from "zustand/middleware";

/** Préfixe commun à toutes les clés, pour ne pas collisionner avec d'autres sites en localhost. */
export const STORAGE_PREFIX = "farsi-facile:";

function memoryStorage(): StateStorage {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

function safeLocalStorage(): StateStorage {
  try {
    const probe = `${STORAGE_PREFIX}probe`;
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    console.warn("[farsi-facile] localStorage indisponible : la progression ne sera pas conservée.");
    return memoryStorage();
  }
}

export const appStorage = createJSONStorage(() => (typeof window === "undefined" ? memoryStorage() : safeLocalStorage()));

/** Efface toutes les données du site (bouton « Réinitialiser »). */
export function clearAllAppData(): void {
  try {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* rien à effacer */
  }
}
