# Fichiers audio

Les MP3 de ce dossier sont **générés par synthèse vocale** avec Piper et la voix libre
`fa_IR-ganji-medium`, dont le jeu de données est sous licence CC0. Pour les (re)générer, utilisez
`scripts/generate-audio.py` (instructions en tête du fichier et dans `docs/CONTRIBUER.md`).

Un enregistrement par un locuteur natif est toujours préférable. Pour remplacer un fichier, déposez
le vôtre au même chemin (MP3 mono, de 64 à 96 kb/s, sans long silence). Le script ne l'écrasera pas,
sauf si on lui passe `--force`.

Si un fichier manque, le site essaie la synthèse vocale du navigateur (voix « fa-IR »), puis affiche
« audio indisponible ». Les tests (`npm test`) signalent tout fichier cité dans le JSON mais absent
de ce dossier.
