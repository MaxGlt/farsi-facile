/**
 * Lecture audio avec repli.
 *
 * 1. On essaie le fichier enregistré (meilleure qualité, voix native).
 * 2. S'il manque, on utilise la synthèse vocale du navigateur si une voix
 *    persane (fa-IR / fa) est installée.
 * 3. Sinon on renvoie "unavailable" et l'interface le signale.
 *
 * Cela permet de publier des leçons AVANT d'avoir tous les enregistrements.
 */
export type PlayResult = "file" | "speech" | "unavailable";

let current: HTMLAudioElement | null = null;

function playFile(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    current?.pause();
    // ?v=… : change dès qu'un fichier audio change, pour ne pas rejouer une ancienne version en cache.
    const audio = new Audio(`${import.meta.env.BASE_URL}${src}?v=${__AUDIO_VERSION__}`);
    current = audio;
    audio.addEventListener("error", () => resolve(false), { once: true });
    audio.play().then(() => resolve(true), () => resolve(false));
  });
}

function findPersianVoice(): SpeechSynthesisVoice | undefined {
  if (typeof speechSynthesis === "undefined") return undefined;
  return speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("fa"));
}

function speak(text: string): boolean {
  const voice = findPersianVoice();
  if (!voice) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.85; // un peu plus lent pour les débutants
  speechSynthesis.speak(u);
  return true;
}

export async function playPersian(src: string | undefined, text: string): Promise<PlayResult> {
  if (src && (await playFile(src))) return "file";
  if (speak(text)) return "speech";
  return "unavailable";
}

// Certains navigateurs chargent les voix de façon asynchrone : on les « réveille » au démarrage.
if (typeof speechSynthesis !== "undefined") speechSynthesis.getVoices();
