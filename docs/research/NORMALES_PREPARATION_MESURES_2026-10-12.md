# Normales — préparation des mesures du 12 octobre 2026

**Le banc local sait maintenant imposer le même cadrage et vérifier les pixels
couverts par du terrain complet. Aucun nouvel accès A53, APK ou gain de
performance n'est revendiqué dans ce lot.** Three.js et le code produit restent
inchangés. Cette préparation suit l'admission fonctionnelle commitée `f0f14d45`.

## Contrôles validés

- Caméra réelle Three : sept tests, 1 000 soumissions imposées, 42 composantes
  volontairement corrompues détectées, NaN, changement de scène/origine/projection
  refusés. Pose, matrices, méthode de rendu et demande active restaurées au départ.
- Couverture : quatre cas sur les vrais Tile/worker et le renderer minifié du
  candidat, en SwiftShader. Une vue complète couvre 16 128/16 128 pixels ; des
  images de repli couvrent zéro pixel valide ; les mêmes trois propriétaires dans
  une vue élargie couvrent seulement 1 824 pixels (11,3 %) ; la liste vide couvre
  zéro. Les 61 assertions de la chaîne réelle passent encore avec le contrôle.
- Présentation : six tests de comptage, avec rejet des processus/UID/couches
  étrangers, doublons de surface, liens compositeur absents ou ambigus, traces
  perdues, frames non terminées et fenêtres invalides. Les frames abandonnées ne
  sont pas créditées comme présentées ; un DisplayFrame commun se compte une fois.
- Relecture locale de la trace historique attribuée : 278 frames de surface,
  242 présentations conservées et 36 frames de marge exclues après recadrage
  temporel de démonstration. Ce recadrage n'est pas une fenêtre de mouvement
  observée ; aucun FPS ni gain n'est calculé.
- La paire fonctionnelle A53 précédente est refusée pour une mesure comparative :
  positions, cibles et populations physiques diffèrent (32/36 tuiles au premier
  instant 3D). Les 55 rasters communs exacts ne corrigent pas ces différences.

Les scripts ciblés passent syntaxe, formatage, ESLint et analyse syntaxique Python.
Les sources avant formatage et les sorties des tentatives sont conservées. Les
scripts réellement testés conservent la même sémantique après formatage. Le pilote
natif est préparé et vérifié syntaxiquement ; il n'a pas été exécuté.

## Ce que vérifie le masque

Le dénominateur est **tout le buffer de dessin**, sans retirer le ciel, le fond
blanc ou les trous. Un passage hors écran utilise les géométries et le shader de
déplacement effectivement compilé des tuiles, la caméra prescrite et la profondeur.
Il distingue terrain physique complet et repli, puis lit les pixels. L'admission
exige 95 % de pixels valides. Le contrôle écarte les tuiles 2D, les normales non
liées au shader, les données manquantes et les matériaux encore translucides.
Les éléments non terrain et les interfaces HTML ne sont pas crédités.

Les matériaux de contrôle sont distincts, sans copie JSON des shaders/textures
dans `userData`. Seuls les uniformes propres au terrain sont lus, avec des
enveloppes distinctes. Les textures/géométries du produit ne sont pas détruites.
Le framebuffer et les matériaux temporaires sont libérés, les uniformes originaux
et les compteurs de ressources restent inchangés. L'état du renderer est restauré.
Le compteur de dessins avance pour les passages hors écran ; il n'est jamais
rembobiné et ne devient pas un compteur de présentations.

Ce masque n'est pas une comparaison des pixels colorés A/B, une preuve de qualité
de tous les overlays ou une qualification de VSM/cube/MSAA. La population physique,
les sources, le profil, la projection et les empreintes doivent aussi correspondre.
La caméra prescrite est une condition d'essai à demande active ; elle ne qualifie
pas le comportement de navigation libre, testé séparément dans l'admission A53.

## Coût et arrêts conservés

Le masque prend **14,8 ms** pour le cas complet 144×112 dans le dernier banc
logiciel. Il reste strictement hors fenêtre de fluidité/PSS. Son budget de
préparation est fixé à 1 500 ms, au plus 128 propriétaires et quatre millions de
pixels, sans répétition pour chercher un passage favorable. Le bridge de lecture
des normales conserve son plafond distinct de **5 ms**. Le coût à la résolution
native de l'A53 reste inconnu ; un dépassement arrêtera le pilote.

La première tentative n'a pas lancé de navigateur dans le sandbox ; le navigateur
déjà installé est ensuite réutilisé, sans téléchargement. La deuxième détecte
une contamination des uniformes d'éclairage originaux : le masque partageait
tous les uniformes du shader. Le contrôle est corrigé pour ne lire que les
uniformes terrain, avec enveloppes distinctes ; les rendus originaux passent.
La troisième version valide les pixels, mais sa remise à zéro du compteur de
dessins est retirée pour préserver la progression interne du renderer. **Seule
`coverage-v4` est retenue pour préparer l'essai natif.**

## Présentation et mémoire

FrameTimeline relie les frames de la couche applicative à celles du compositeur.
La fin de la frame applicative décrit la soumission ; la fin du DisplayFrame
SurfaceFlinger décrit la présentation. Le comptage exige le bon PID/UID, une seule
couche et des liens cohérents. Il exclut les frames commencées avant la fenêtre
et les présentations à sa borne de fin. Il décrit la couche Diagnostic, sans
attribuer une durée GPU WebGL ou garantir le contenu du canvas à chaque frame.
[Documentation officielle FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline).

La correspondance des horloges navigateur/Android pour une vraie fenêtre de
mouvement reste à qualifier. Les anciennes traces ne sont pas réinterprétées
comme des mesures A/B du nouveau candidat. Le calcul de cadence reste désactivé
tant que cette correspondance et le contenu ne sont pas établis.

Les relevés PSS déjà attribués sont réutilisables pour leur méthode d'identité,
pas comme résultats du candidat. Ils sont séquentiels et ne garantissent aucun
pic. Les compteurs RSS de Perfetto restent distincts de la PSS ; les compteurs
interrogés périodiquement peuvent manquer des pointes brèves. Prévoir une mesure
mémoire séparée, avec processus liés vérifiés et maxima observés explicitement
étiquetés ; ne pas additionner les maxima indépendants des processus.
[Documentation officielle des compteurs mémoire](https://perfetto.dev/docs/data-sources/memory-counters).

## Pilote prêt pour une autorisation distincte

Le pilote préparé réutilise les deux APK admis. Il commence par une nouvelle
sauvegarde des réglages/données actuels. Une ancienne copie d'APK entrant n'est
réutilisée que si son empreinte correspond à l'installation présente. Aucun pack
ni projet n'est copié ou reconstruit.

Il prévoit deux passages de 30 secondes, référence puis candidat, avec pose 3D
explicite `[0,19000,9000]`, cible `[0,1500,0]`, même origine/projection/profil et
date solaire fixe. La couverture se contrôle avant/après, hors des 30 secondes.
Le programme vérifie la progression des dessins après la préparation, les normales
de la bonne variante et la population physique complète. Il arrête au premier
écart, au budget de lecture dépassé, à une couverture sous 95 % ou à une exception.

L'APK entrant et les données sont restaurés exactement, sans effacement de données.
Production, Progressive, identités Android, redirections et cinq workspaces sont
préservés. La restauration garde les contrôles d'identité et d'absence de guidage/
REC, mais peut réinstaller le Diagnostic entrant malgré un écran verrouillé ou
un état thermique ayant changé. Ce pilote ne démarre ni trace Perfetto ni campagne
PSS ; il admet la méthode avant les répétitions de performance.

Preuves : `outputs/progressive-terrain/normal-measurement-local-2026-10-12/`.
Archive compacte : `docs/research/experiments/normal-measurement-local-2026-10-12/`.
L'étape 7 du plan initial reste ouverte pour les bénéfices natifs et l'adoption.
