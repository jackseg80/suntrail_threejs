# Normales — fenêtres et cycles du banc local, 20 octobre 2026

Le pilote local distingue désormais préparation, capture, fenêtre de rendu,
retrait des tuiles, reprise et éviction. Le scénario complet reste **refusé pour
la performance** : les deux variantes reproduisent un écart visuel à la reprise
depuis le cache. Aucun fichier produit ou Android n'est modifié.

La référence et le candidat connus conservent leurs huit différences d'exécution,
le même profil, quatre couleurs Suisse v6 et leur parent d'élévation z12. Le vrai
worker et les vraies tuiles sont utilisés ; le transport des cinq extraits est
celui du précédent banc. Les hashes des hauteurs et des normales restent vérifiés
hors fenêtre. Il ne s'agit pas de la lecture native d'un pack.

## Résultats vérifiés

- Six cycles : pour chaque variante, chargement neuf, reprise avec les textures
  du cache et rechargement après éviction. La reprise réutilise les mêmes objets
  textures et matériaux, sans nouvelle réponse worker ; le troisième cycle reçoit
  quatre nouvelles réponses et de nouvelles textures.
- Les quatre scènes neuves/après éviction retrouvent exactement l'image admise
  précédemment. Quatre fenêtres de douze rendus sont admises : zéro chargement,
  réponse ou opération de contrôle lourd dans ces fenêtres. Aucune durée/FPS n'est
  interprétée ; le coût du collecteur Android et la garde de 5 ms restent ouverts.
- Les deux reprises en cache diffèrent de l'image neuve de **37 pixels**, avec un
  écart maximal de canal de **111**. Les deux variantes ont exactement la même
  image pour chaque régime. Les reprises sont refusées **avant** d'ouvrir une
  fenêtre de rendu. Aucun seuil de tolérance n'a été introduit. La cause n'est
  pas établie ; l'ordre des matériaux au réemploi constitue une piste à examiner.
- Vingt refus attendus vérifient notamment qu'une capture, une destruction ou
  une seconde fenêtre ne peuvent chevaucher la fenêtre active, et qu'une fenêtre
  ne peut commencer pendant une capture asynchrone. Ces scènes de contrôle sont
  distinctes des quatre fenêtres admises.
- Chaque retrait enlève les quatre meshes et les références des tuiles. Sans
  éviction, douze textures restent volontairement dans le cache. Après éviction,
  le cache et les géométries passent à zéro ; aucun accroissement du pool de
  quatre workers n'est observé. Le pool persiste jusqu'à la fermeture du contexte.
- Le compteur du moteur passe de treize à **une** texture, pas zéro. Un témoin
  indépendant avec un matériau standard, puis les uniforms réels des tuiles,
  identifient cette ressource partagée : `DFG_LUT`, 16 × 16. Elle est interne à
  l'éclairage de Three.js et reste stable entre les cycles. Cela ne prouve ni sa
  libération physique au niveau du pilote, ni le ramasse-miettes des bitmaps.

Les premières attentes de zéro/douze textures et le contrôle à sampler nul
étaient incorrects. Leurs refus et les inspections sont conservés ; le contrôle
admis utilise un matériau standard et vérifie nom, dimensions et identité de la
table DFG. Les premières captures d'écart en cache sont également conservées.

## Qualité et limites

TypeScript du pilote en référence et avec les overlays canoniques candidat,
lint et format du banc passent. Les **2 015 tests produit dans 172 fichiers**
passent après un premier lancement bloqué par le sandbox sur les fichiers
temporaires. Le lint produit passe. `npm run check` reste en échec sur le format
de sept fichiers produit préexistants et inchangés ; son étape TypeScript passe.
Ces fichiers n'ont pas été reformattés dans ce lot.

Chromium local avec rendu logiciel, caméra fixe, quatre tuiles séquentielles,
sans ombres ni objets : aucun gain CPU, GPU, PSS, FPS ou énergie sur l'A53 n'est
qualifié. Le contrôle d'éclairage préalable exclut toute revendication de démarrage
natif froid. La reprise graphique après perte de contexte n'est pas exercée ici.
Aucun APK, accès au téléphone, installation, reset, push ou publication.

Preuves :
`outputs/progressive-terrain/normal-isolated-bench-lifecycle-local-2026-10-20/`
(`browser-tests-v4.json`, `quality.json`, `captures-v4/`, `web-v3/`,
`bundle-*-v3.json`, `canonical-typecheck-v3.json`, `source-quality-v4.json`).
Les builds et résultats antérieurs sont des étapes non admises, conservées sans
écrasement. L'archive Git compacte conserve les sources et les preuves hors builds.

Prochaine action locale : déterminer la cause de ces 37 pixels à la reprise,
en contrôlant d'abord l'ordre de rendu et la réutilisation des matériaux, sans
changer les deux variantes ni assouplir l'admission. Les performances appareil
restent suspendues à cette égalité et aux autres gardes encore ouvertes.
