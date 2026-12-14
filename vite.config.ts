/// <reference types="vitest/config" />
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Empreinte du dossier public/audio (noms + contenus des fichiers).
 * Elle est ajoutée aux URL audio (« …/salam.mp3?v=3f2a9c1b ») : quand un fichier change
 * (nouvelle voix, enregistrement natif), le navigateur ne rejoue pas l'ancienne version en cache.
 */
function audioVersion(): string {
  const dir = fileURLToPath(new URL("./public/audio", import.meta.url));
  const hash = createHash("sha256");
  const walk = (d: string) => {
    for (const entry of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else hash.update(relative(dir, p)).update(readFileSync(p));
    }
  };
  try {
    walk(dir);
  } catch {
    return "0"; // pas encore d'audio
  }
  return hash.digest("hex").slice(0, 8);
}

// base "./" : les chemins d'assets sont relatifs, donc le site fonctionne
// sur GitHub Pages quel que soit le nom du dépôt (https://<user>.github.io/<depot>/).
// Combiné au HashRouter, aucune configuration serveur n'est nécessaire.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  define: {
    __AUDIO_VERSION__: JSON.stringify(audioVersion()),
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@content": fileURLToPath(new URL("./content", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
