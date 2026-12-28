# Farsi Facile (فارسی)

Site gratuit et open source pour apprendre le persan (farsi), pour les francophones.

**Accéder au site : https://maxglt.github.io/farsi-facile/**

- **Alphabet** : les 32 lettres, leurs 4 formes, leur son et des mots d'exemple, avec un quiz pour les reconnaître.
- **Leçons A1** : vocabulaire avec persan, translittération et traduction, que l'on peut afficher ou masquer.
- **Exercices** : QCM, association mot/image, mots à remettre dans l'ordre, écriture au clavier virtuel (alphabet persan ou lettres françaises), écoute.
- **Nombres** : lire, dire et écrire les nombres de 1 à 100 en chiffres persans (۰ à ۹).
- **Révision espacée** (algorithme SM-2) des mots appris : persan → français, français → persan ou à l'écoute.
- **Progression** : série de jours, mots appris, leçons terminées. Une leçon commencée reprend où l'on s'était arrêté. Tout est stocké uniquement dans le navigateur ; on peut l'exporter dans un fichier et l'importer sur un autre appareil.

## Installation

Prérequis : [Node.js](https://nodejs.org) 20 ou plus récent.

```bash
git clone https://github.com/MaxGlt/farsi-facile.git
cd farsi-facile
npm install
npm run dev        # http://localhost:5173
```

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement avec rechargement à chaud |
| `npm test` | valide le contenu (JSON) et teste la logique (SM-2, normalisation…) |
| `npm run build` | vérifie les types, puis produit le site statique dans `dist/` |
| `npm run preview` | sert `dist/` en local, pour tester le build |
| `python scripts/generate-audio.py --voice …` | génère les MP3 manquants (voir docs/CONTRIBUER.md) |
| `npm run schemas` | régénère `content/schemas/*.json` après une modification de `src/schemas/content.ts` |

## Publication

Le site est publié automatiquement sur GitHub Pages. À chaque push sur `main`, le workflow `.github/workflows/deploy.yml` lance les tests et le build, puis met le site en ligne. Sur une pull request, il ne fait que les tests : un contenu invalide est signalé avant la fusion.

Pour publier votre propre copie du projet (fork), une seule étape : **Settings → Pages → Source : « GitHub Actions »**. Rien d'autre à configurer : les assets sont en chemins relatifs (`base: "./"`) et la navigation passe par le hash (`/#/alphabet`), ce qui fonctionne quel que soit le nom du dépôt.

## Architecture

```
content/            contenu pédagogique (JSON), sans code : c'est ici qu'on ajoute des leçons
  alphabet/letters.json
  lessons/a1/*.json  chargés automatiquement (import.meta.glob)
  schemas/           JSON Schema générés pour l'autocomplétion dans VS Code
public/             audio et images, servis tels quels
src/
  schemas/content.ts  schémas Zod = source unique des types et de la validation
  lib/                persian.ts (normalisation Unicode), storage, audio, content, dates
  stores/             état persistant (Zustand + localStorage) : réglages, progression, cartes SRS
  components/         UI générique et composants persans (PersianText, AudioButton…)
  features/           alphabet, lessons, exercises, numbers, review (SM-2), progress, settings
tests/              Vitest : contenu + logique
```

Principaux choix :

- **Le contenu est séparé du code.** Ajouter une leçon revient à ajouter un fichier JSON. Les tests vérifient chaque fichier : schéma, ids uniques, références des exercices, absence de ي/ك arabes, cohérence entre les versions avec et sans voyelles.
- **Normalisation des réponses** (`src/lib/persian.ts`). Une réponse tapée sur un clavier arabe (ي, ك), avec ou sans voyelles, avec un espace ou un demi-espace (ZWNJ), est acceptée.
- **RTL.** Chaque bloc persan porte `lang="fa" dir="rtl"` et la classe `.fa` : police Vazirmatn, interligne de 2 pour les harakat, isolation bidi. L'interface reste en LTR.
- **Police Vazirmatn embarquée** (`@fontsource-variable/vazirmatn`) : aucun appel à Google Fonts, et elle fonctionnera hors ligne avec la future PWA.
- **Audio de synthèse libre.** Les MP3 de `public/audio` sont générés hors ligne par `scripts/generate-audio.py` (Piper, voix `fa_IR-ganji`, données CC0). Le champ `tts` corrige un mot mal lu, et les tests vérifient que chaque fichier cité existe. Si un fichier manque, le site essaie la synthèse vocale `fa-IR` du navigateur, puis propose de passer l'exercice d'écoute.
- **Stockage isolé** (`src/lib/storage.ts`). Pour ajouter des comptes, il suffira de remplacer l'adaptateur, sans toucher aux composants. Chaque store est versionné pour permettre des migrations.

## Contribuer

Voir [docs/CONTRIBUER.md](docs/CONTRIBUER.md) pour écrire une leçon (aucune connaissance en programmation n'est nécessaire) et [docs/TRANSLITTERATION.md](docs/TRANSLITTERATION.md) pour les conventions de romanisation.

## Feuille de route

**v0.2 : compléter l'A1**
- Leçons faites : salutations, chiffres, couleurs, se présenter, la famille, la nourriture, les jours, « être », « avoir », les nombres jusqu'à 100 et l'âge, l'ezâfe.
- Audio des leçons 7 à 12 (jours, « être », « avoir », nombres de 11 à 100, ezâfe), à générer avec `scripts/generate-audio.py` ou à enregistrer.
- Remplacer la voix de synthèse par des enregistrements de locuteurs natifs (appel à contributions), en commençant par les noms de lettres.
- Fait : exercices dédiés pour lire, dire et écrire un nombre en chiffres persans (page Nombres).

**Rubrique Histoire**
- Frise en courts chapitres, des Mèdes au persan d'aujourd'hui, avec sources obligatoires comme pour les anecdotes.

**v0.3 : mode hors ligne (PWA)**
- `vite-plugin-pwa` : manifeste, icônes, service worker qui précharge le contenu, la police et l'audio des leçons commencées.
- Installation sur l'écran d'accueil (Android/iOS).
- Rappel quotidien (Notification API, si l'utilisateur l'active).

**v0.4 : niveaux A2 et B1**
- Dialogues (nouveau type de bloc dans le schéma) et compréhension de textes courts.
- Grammaire : conjugaison au présent et au passé, pluriels (ها / ان).
- Variantes dari (Afghanistan) et tadjike, signalées par un badge comme pour le registre.
- Exercices : compléter une phrase, dictée.
- Fait, dès l'A1 : l'ezâfe et l'exercice « remettre les mots dans l'ordre ».

**v0.5 : comptes utilisateurs (optionnels)**
- Synchronisation multi-appareils via un backend gratuit (Supabase ou PocketBase auto-hébergé), avec un adaptateur `StateStorage` à la place de localStorage.
- Fait : export et import de la progression en JSON (Réglages), sans compte.
- Le site reste utilisable sans compte.

**En continu**
- Audit d'accessibilité (axe, lecteurs d'écran NVDA et VoiceOver avec voix persane).
- Traduction de l'interface : extraction des textes vers `src/i18n/` pour une version anglophone.
- Découpage du bundle (chargement paresseux des pages) quand le contenu grossira.

## Licences

- Code : [MIT](LICENSE)
- Contenu pédagogique (`content/`, `public/audio`, `public/images`) : [CC BY-SA 4.0](LICENSE-CONTENT)
- Police Vazirmatn : SIL Open Font License 1.1
- Audio : synthèse [Piper](https://github.com/OHF-Voice/piper1-gpl), voix `fa_IR-ganji-medium` (jeu de données CC0, [tts.datacula.com](https://tts.datacula.com/))
