import type { VocabItem } from "@/schemas/content";

/** Libellés des registres, du plus relâché au plus soigné. */
const REGISTER_LABEL = { familier: "familier", neutre: "courant", formel: "poli", soutenu: "soutenu" } as const;

export function RegisterBadge({ register }: { register: NonNullable<VocabItem["register"]> }) {
  return <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-700">registre {REGISTER_LABEL[register]}</span>;
}
