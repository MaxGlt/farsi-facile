# Contribuer à Farsi Facile

Merci ! Il n'est pas nécessaire de savoir programmer pour ajouter ou corriger une leçon.

## Corriger une erreur

Une coquille ou une traduction discutable ? Ouvrez une *issue* sur GitHub, ou modifiez directement le fichier JSON concerné dans `content/` via le bouton ✏️ de GitHub : une pull request est alors proposée automatiquement.

## Écrire une leçon

1. Copiez `content/lessons/a1/01-salutations.json` en `content/lessons/a1/04-famille.json` (par exemple).
2. Ouvrez-le dans **VS Code**. Grâce à la ligne `"$schema"`, l'éditeur propose les champs et souligne les erreurs en rouge.
3. Modifiez :
   - `id` : identifiant unique, en minuscules et avec des tirets (`a1-04-famille`) ;
   - `order` : position dans le niveau ;
   - `prerequisites` : leçon(s) à terminer avant celle-ci ;
   - `vocabulary` : les mots (voir ci-dessous) ;
   - `exercises` : les exercices, qui **désignent les mots par leur `id`**.
4. Lancez `npm test`. Les tests indiquent précisément ce qui ne va pas.
5. Proposez une pull request.

La leçon apparaît automatiquement sur le site : aucun code à modifier.

### Un mot de vocabulaire

```json
{
  "id": "madar",
  "fa": "مادر",
  "faVowelled": "مادَر",
  "translit": "mâdar",
  "romanization": "mādar",
  "fr": "mère",
  "register": "neutre",
  "audio": "audio/lessons/a1-04/madar.mp3",
  "image": "images/vocab/mere.svg",
  "noteFr": "Remarque facultative affichée sous le mot."
}
```

| Champ | Règle |
|---|---|
| `id` | **unique dans tout le site** et **jamais renommé** : c'est la clé des cartes de révision des utilisateurs |
| `fa` | orthographe usuelle, sans voyelles courtes |
| `faVowelled` | le même texte avec les harakat (ـَ ـِ ـُ ـْ). Les tests vérifient qu'en retirant les voyelles on retrouve `fa` |
| `translit` / `romanization` | voir [TRANSLITTERATION.md](TRANSLITTERATION.md) |
| `register` | `familier` (oral, entre proches), `neutre` (courant), `formel` (poli, avec شما) ou `soutenu` (écrit, discours) |
| `usageFr` | « Quand l'utiliser ? » : une situation concrète (avec qui, où). Fortement recommandé pour les expressions |
| `audio`, `image` | facultatifs, chemins relatifs à `public/` |

### Les types d'exercices

```json
{ "id": "a1-04-ex1", "type": "mcq", "direction": "fr-to-fa", "promptFr": "Comment dit-on « mère » ?", "options": ["madar", "pedar", "baradar"], "answer": "madar" }
{ "id": "a1-04-ex2", "type": "match", "promptFr": "Associe…", "pairs": [{ "vocabId": "madar", "with": "fr" }, { "vocabId": "pedar", "with": "image" }] }
{ "id": "a1-04-ex3", "type": "typing", "promptFr": "Écris « mère » en persan.", "answer": "مادر", "vocabId": "madar" }
{ "id": "a1-04-ex4", "type": "listening", "mode": "choose", "vocabId": "madar", "options": ["madar", "pedar"] }
{ "id": "a1-04-ex5", "type": "listening", "mode": "transcribe", "vocabId": "madar" }
{ "id": "a1-04-ex6", "type": "order", "promptFr": "Remets les mots dans l'ordre : « C'est mon père. »", "vocabId": "in-pedar-e-man-ast" }
```

Pensez aux débutants qui ne savent pas encore lire :

- Un exercice `typing` indique le mot attendu avec `vocabId` (ou `hint` si le mot n'est pas dans la leçon). Le site affiche alors sa prononciation et propose un modèle à recopier.
- Une consigne qui cite du persan donne sa prononciation entre parenthèses : « Ton ami te dit « مرسی » (mersi). »

Les tests vérifient ces deux règles.

Un exercice `order` découpe la phrase désignée par `vocabId` en étiquettes à remettre dans l'ordre. Choisissez une phrase d'au moins trois mots, dont **un seul ordre est naturel**. La translittération doit compter autant de mots que le persan, car chaque étiquette affiche les deux : c'est le cas de « pedar-e man » (پدر من), pas de « si-o pandj » (سی و پنج). Les tests le vérifient.

Pour `typing` et `transcribe`, inutile de lister les variantes avec ou sans voyelles, avec ي/ك arabes ou avec un espace à la place du demi-espace : la correction les accepte déjà. L'élève peut aussi répondre en lettres françaises : la correction se fait alors sur `translit`. Si `acceptedAnswers` contient une réponse plus courte, ajoutez aussi sa translittération : `["هستم", "hastam"]`.

## Pièges du texte persan

- **ی et ک persans.** Utilisez ی (U+06CC) et ک (U+06A9), pas ي et ك arabes. Un clavier persan les produit correctement ; les tests refusent les formes arabes dans le contenu.
- **Demi-espace (ZWNJ, U+200C)** dans des mots comme می‌خواهم ou رنگ‌ها. Dans le JSON, vous pouvez l'écrire `‌` pour qu'il reste visible.
- **Ponctuation persane** : virgule ، et point d'interrogation ؟.
- **Registre.** Proposez la forme standard écrite et, si elle est très courante, la forme orale (`familier`) comme mot séparé.

## L'audio

Chaque mot cité dans le JSON doit avoir son fichier dans `public/audio`, sinon `npm test` échoue.

### Générer l'audio d'une nouvelle leçon (synthèse vocale)

Prérequis : Python 3.10 ou plus récent.

```bash
python -m venv .venv-tts
.venv-tts\Scripts\activate            # Windows  (macOS/Linux : source .venv-tts/bin/activate)
pip install piper-tts lameenc
```

Téléchargez la voix (environ 63 Mo) : [fa_IR-ganji-medium.onnx](https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/ganji/medium/fa_IR-ganji-medium.onnx) et [fa_IR-ganji-medium.onnx.json](https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/ganji/medium/fa_IR-ganji-medium.onnx.json), dans le même dossier.

1. **Vérifiez la prononciation** avant de générer quoi que ce soit :
   ```bash
   python scripts/generate-audio.py --voice chemin/fa_IR-ganji-medium.onnx --check
   ```
   Chaque mot s'affiche avec sa prononciation en API, à comparer avec `romanization`.
2. **Si un mot est mal lu**, c'est presque toujours une voyelle courte manquante. Ajoutez un champ `tts` avec juste la voyelle utile, puis relancez `--check` :
   ```json
   { "id": "noh", "fa": "نه", "faVowelled": "نُه", "tts": "نُه", … }        // sinon lu « na » (« non »)
   { "id": "hal-e-shoma-chetor-ast", "fa": "حال شما چطور است؟", "tts": "حالِ شما چطور است؟", … }  // ezâfe
   ```
   Attention : ajouter TOUTES les voyelles n'aide pas toujours. Par exemple, چِطور est alors lu « tchetour ». N'ajoutez que celle qui manque.
   Ne mettez **jamais de tashdid (ـّ)** dans `tts` : la synthèse lit alors le mot « tashdid » ! Pour une consonne doublée, écrivez la lettre deux fois : `"tts": "مُتَشَککِرَم"` pour motachakkeram.
3. **Générez** : seuls les fichiers absents sont créés, les autres ne sont jamais écrasés.
   ```bash
   python scripts/generate-audio.py --voice chemin/fa_IR-ganji-medium.onnx
   ```

Le script ralentit les mots isolés et les syllabes, fait 5 prises par fichier et garde la prise médiane : la voix a tendance à tronquer les mots très courts. Il coupe aussi les silences ajoutés par la voix.

### Enregistrer une voix native (toujours mieux que la synthèse)

MP3 mono, de 64 à 96 kb/s, sans long silence au début et à la fin, débit de parole naturel, un peu lent. Déposez le fichier au chemin indiqué dans le JSON, à la place du fichier de synthèse. Indiquez dans la pull request que vous acceptez de publier l'enregistrement sous licence CC BY-SA 4.0.

## Ajouter une anecdote « Le saviez-vous ? »

Les anecdotes sont dans `content/anecdotes/anecdotes.json`. Chacune s'affiche sur l'accueil (une par jour) et, si on le précise, sur une carte de leçon (`vocabIds`) ou une page de lettre (`letterIds`).

```json
{
  "id": "azur",
  "titleFr": "Du persan à l'azur",
  "textFr": "Le mot français « azur » vient du persan lâjvard (لاجورد)…",
  "vocabIds": ["abi"],
  "sources": [{ "label": "CNRTL, étymologie de « azur »", "url": "https://www.cnrtl.fr/etymologie/azur" }]
}
```

Règles :

- **Au moins une source, qui confirme tout le texte.** Si une phrase n'est pas dans la source, on l'enlève ou on ajoute une source. Les tests refusent une anecdote sans source.
- Sources à privilégier : dictionnaires (CNRTL, Larousse), encyclopédies (Encyclopaedia Iranica, Britannica), institutions (UNESCO, Unicode). Wikipédia est accepté si l'article affirme clairement le fait.
- 2 ou 3 phrases (420 caractères au plus), un ton factuel.
- Sur un sujet débattu, on présente le débat plutôt que de trancher.

