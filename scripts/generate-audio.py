"""
Génère les fichiers audio manquants avec la synthèse vocale Piper (hors ligne, gratuite).

Voix utilisée : fa_IR « ganji » (medium), entraînée sur un jeu de données sous licence CC0.
Les MP3 produits peuvent donc être publiés avec le reste du contenu (CC BY-SA 4.0).

Installation (une seule fois) :
    python -m venv .venv-tts
    .venv-tts\\Scripts\\activate          (Windows)   |   source .venv-tts/bin/activate   (macOS/Linux)
    pip install piper-tts lameenc
    # Modèle de voix (~63 Mo), à placer où vous voulez :
    #   https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/ganji/medium/fa_IR-ganji-medium.onnx
    #   https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/ganji/medium/fa_IR-ganji-medium.onnx.json

Utilisation :
    python scripts/generate-audio.py --voice chemin/vers/fa_IR-ganji-medium.onnx
    python scripts/generate-audio.py --voice ... --check     # affiche la prononciation (API), sans rien écrire
    python scripts/generate-audio.py --voice ... --force     # régénère tout (écrase !)

Par défaut, les fichiers existants ne sont JAMAIS écrasés : un enregistrement fait par un
locuteur natif et déposé dans public/audio est conservé.

Si la synthèse lit mal un mot (souvent faute de voyelle courte : نه lu « na » au lieu de « noh »),
ajoutez dans le JSON un champ "tts" avec la voyelle utile ("tts": "نُه"), vérifiez avec --check,
puis régénérez ce fichier (supprimez-le d'abord, ou utilisez --only).
"""
from __future__ import annotations

import argparse
import glob
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"


def collect() -> dict[str, str]:
    """Renvoie {chemin audio relatif à public/ : texte persan à lire}."""
    items: dict[str, str] = {}

    def add(path: str | None, text: str, where: str) -> None:
        if not path:
            return
        if path in items and items[path] != text:
            sys.exit(f"✗ {path} est utilisé pour deux textes différents ({items[path]!r} / {text!r}), dans {where}")
        items[path] = text

    alphabet = json.loads((ROOT / "content/alphabet/letters.json").read_text(encoding="utf-8"))
    for letter in alphabet["letters"]:
        # La lettre est lue par son nom (« be », « djim »…), écrit avec ses voyelles.
        add(letter.get("audio"), letter["name"]["fa"], f"lettre {letter['id']}")
        for ex in letter["examples"]:
            add(ex.get("audio"), ex.get("tts") or ex["fa"], f"exemple de {letter['id']}")

    for file in sorted(glob.glob(str(ROOT / "content/lessons/**/*.json"), recursive=True)):
        lesson = json.loads(Path(file).read_text(encoding="utf-8"))
        for word in lesson["vocabulary"]:
            add(word.get("audio"), word.get("tts") or word["fa"], f"{lesson['id']} / {word['id']}")
    return items


def synthesize(voice, text: str, config) -> tuple[bytes, int, float]:
    """Une prise : (PCM 16 bits mono, fréquence, durée de parole en secondes, silences exclus)."""
    import array

    pcm = bytearray()
    rate = voice.config.sample_rate
    for chunk in voice.synthesize(text, syn_config=config):
        pcm += chunk.audio_int16_bytes
        rate = chunk.sample_rate
    samples = array.array("h", bytes(pcm))
    threshold = max((abs(x) for x in samples), default=0) * 0.03
    loud = [i for i, x in enumerate(samples) if abs(x) > threshold]
    if not loud:
        return bytes(pcm), rate, 0.0
    # On coupe les silences ajoutés par le modèle (jusqu'à 0,6 s), en gardant 40 ms de marge
    # pour ne pas couper une consonne finale douce.
    margin = int(rate * 0.04)
    start, end = max(0, loud[0] - margin), min(len(samples), loud[-1] + margin)
    return samples[start:end].tobytes(), rate, (loud[-1] - loud[0]) / rate


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--voice", required=True, help="chemin du modèle .onnx (le .onnx.json doit être à côté)")
    parser.add_argument("--force", action="store_true", help="écrase les fichiers existants")
    parser.add_argument("--check", action="store_true", help="affiche les phonèmes sans générer")
    parser.add_argument("--only", nargs="*", default=[], help="ne traite que ces chemins (ex. audio/lessons/a1-02/noh.mp3)")
    parser.add_argument("--speed", type=float, default=1.15, help="lenteur (length_scale) : >1 = plus lent, adapté aux débutants")
    parser.add_argument("--takes", type=int, default=5, help="nombre de prises par fichier (on garde la médiane)")
    args = parser.parse_args()

    try:
        from piper_tts import PiperVoice, SynthesisConfig  # piper-tts ≥ 1.9
    except ImportError:
        from piper import PiperVoice, SynthesisConfig  # anciennes versions
    import lameenc

    voice = PiperVoice.load(args.voice)
    items = collect()
    if args.only:
        items = {p: t for p, t in items.items() if p in args.only}

    done = skipped = 0
    for rel, text in sorted(items.items()):
        if args.check:
            phonemes = " ".join("".join(p) for p in voice.phonemize(text))
            print(f"{rel:45} {text:26} /{phonemes}/")
            continue
        out = PUBLIC / rel
        if out.exists() and not args.force:
            skipped += 1
            continue

        # Plus le texte est court, plus on ralentit : une phrase à vitesse « débutant »,
        # un mot isolé plus lentement, une syllabe (nom de lettre, نُه…) encore plus.
        phonemes = sum(len(p) for p in voice.phonemize(text))
        slowdown = 1.0 if " " in text.strip() else (1.55 if phonemes <= 4 else 1.2)
        config = SynthesisConfig(length_scale=args.speed * slowdown)

        # La durée des mots courts varie beaucoup d'une prise à l'autre : on fait plusieurs
        # prises et on garde la prise MÉDIANE (ni tronquée, ni anormalement étirée).
        takes = sorted((synthesize(voice, text, config) for _ in range(args.takes)), key=lambda t: t[2])
        pcm, rate, speech = takes[len(takes) // 2]
        # 120 ms de silence au début : certains navigateurs mangent le tout début du son.
        pcm = bytes(int(rate * 0.12) * 2) + pcm + bytes(int(rate * 0.08) * 2)

        encoder = lameenc.Encoder()
        encoder.set_bit_rate(64)
        encoder.set_in_sample_rate(rate)
        encoder.set_channels(1)
        encoder.set_quality(2)  # 2 = haute qualité
        mp3 = encoder.encode(pcm) + encoder.flush()

        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(mp3)
        done += 1
        print(f"✓ {rel}  ({text}, {speech:.2f} s)")

    if not args.check:
        print(f"\n{done} fichier(s) généré(s), {skipped} déjà présent(s) conservé(s).")


if __name__ == "__main__":
    main()
