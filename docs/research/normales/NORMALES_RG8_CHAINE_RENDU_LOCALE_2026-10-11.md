# Normales RG8 — vraie chaîne de rendu et rétention après restauration

État du 11 octobre 2026, base `5a18d9d69b9b8a11b469acf98e07397e685f8e91`.
Décision : **contre-test de nettoyage historique validé localement ; aucune
promotion du RG8 seul, aucune qualification native**.

La chaîne worker → gestionnaire → Tile → cache → upload → shaders de terrain
passe les contrôles fonctionnels. Elle révèle aussi une rétention CPU après
restauration du contexte, absente des simples compteurs GPU. Un nettoyage
expérimental des anciennes références de samplers la supprime dans ce banc.
Le produit et les dépendances installées restent inchangés.

## Périmètre et preuves fonctionnelles

Le banc utilise les vrais TileWorker, WorkerManager, Tile, cache, queue de
construction, géométries à skirt, pool de matériaux et shaders MeshStandard
du terrain. Deux workers réels sont créés, avec un nombre de cœurs fixé à deux
pour borner le banc. Le chargeur `tileLoader` est remplacé par un adaptateur
fournissant des PNG locaux ; state, liste des tuiles actives et services annexes
sont des fixtures. Végétation, bâtiments, hydrologie, POI et ombres sont désactivés.
Les matériaux de profondeur sont créés, mais leur passe n'est pas rendue.
Ce n'est pas le parcours complet de l'application, des packs ou de la navigation.

Dans chaque cycle 512² : trois demandes partagent une tâche, une tuile est
annulée et les deux autres chargent ; une troisième tuile vivante reprend le
cache chaud. Le banc rend la scène, restaure le contexte, évince les deux entrées
du cache, puis libère les propriétaires un par un. Les autres propriétaires
gardent leur image. Le dernier départ libère les six textures des tuiles et
les écouteurs de leurs normales ; les queues du gestionnaire sont vides.

`chain-v5` : **20 cycles, 928 assertions**, quatre axes : bitmap/RG, suppression
originale/protection expérimentale séparée. **10 paires d'images du vrai terrain
sont identiques octet par octet** en 144×112, avec terrain visible et opaque.
La restauration conserve les pixels. Le cache chaud et les rendus répétés
ne provoquent pas d'upload supplémentaire ; la restauration fait un upload
par normale GPU. L'erreur GL 1282 de suppression après restauration persiste
pour les deux formats sans protection, et vaut zéro avec elle. RG8 ne la corrige pas.

## Ce que les tailles montrent réellement

Deux objets texture de normale utilisent une même source transférée ; leur
source Three.js distincte entraîne deux ressources GPU. La reprise chaude
partage le premier objet texture. Ce cas forcé vérifie les propriétaires ;
il n'établit pas la fréquence de cette duplication dans l'application.

| Ressource à la phase chargée               | Bitmap témoin           | RG expérimental  |
| ------------------------------------------ | ----------------------- | ---------------- |
| Texels des deux normales GPU               | 2 Mio RGBA8             | 1 Mio RG8        |
| Estimation du cache pour les six textures  | 6 Mio                   | 5 Mio            |
| Tableau CPU unique de normales transférées | Aucun tableau RG retenu | 512 Kio partagés |
| Tableau DEM unique partagé                 | 1 Mio                   | 1 Mio            |

Les formats sont observés dans les appels réels `texStorage2D` ; les tailles
sont des demandes nominales de texels, pas une mesure de la mémoire du pilote.
Le diagnostic du cache compte deux vues DEM comme 2 Mio et deux textures RG
comme 1 Mio ; le banc déduplique leurs ArrayBuffer et obtient respectivement
1 Mio et 512 Kio uniques. Une LUT d'éclairage interne DFG 16² RG16F reste dans
le renderer après libération des tuiles : sept textures chargées, puis une.
Elle est distincte des six textures des tuiles, pas une normale oubliée.

Le calcul crée toujours 1 Mio RGBA transitoire, puis 512 Kio de packing RG,
par réponse 512². Cette coexistence est comptabilisée à partir du code ; aucun
pic mémoire natif ou total n'est mesuré. Les bitmaps/canvas, géométries,
compilations, driver et caches de packs ne sont pas compris dans cette économie.

## Rétention trouvée et contre-test

Après cinq cycles avec restauration, les cinq buffers RG restent accessibles
par WeakRef après GC forcé : **2 621 440 octets, soit 2,5 Mio**. Le compteur GPU
des tuiles est pourtant revenu à zéro. La protection de suppression seule
ne change pas cette rétention. Le stockage backing V8 augmente d'environ
512 Kio par cycle ; il n'est pas une mesure PSS Android.

`retainers-v2` isole le mécanisme : cinq cycles ordinaires et cinq avec
restauration, **227 + 232 assertions**. Sans restauration, aucun buffer RG
ne reste accessible après chaque libération/GC. Avec restauration, quinze
anciens groupes d'uniformes portent encore des normales après cinq cycles,
représentant les mêmes cinq buffers partagés, soit 2,5 Mio uniques. Les groupes
actuels sont nettoyés. Le seul nettoyage du pool de matériaux laisse ces anciens
uniformes et buffers ; le teardown complet du renderer les libère.

L'objet enveloppe `shader` peut disparaître alors que `shader.uniforms` est
encore retenu. Il faut observer directement les uniformes pour attribuer le
buffer, et non conclure à partir de l'enveloppe. Les propriétaires racines des
anciens uniformes dans toutes les structures internes de Three.js ne sont pas
entièrement cartographiés par ce banc.

`cleanup-v1` contre-teste une correction limitée : lors du relâchement d'un
matériau, vider ses anciennes références `uNormalMap`, `uElevationMap`,
`uOverlayMap` et `uWaterMask`, puis appeler la libération existante. L'observation
des générations emploie des références faibles, sans posséder leurs buffers.
Le renderer reste vivant pendant les cinq cycles.

- **232 assertions témoin et 232 candidat** passent ; cinq images sont identiques.
- Le témoin retient 512 Kio supplémentaires par cycle, soit 2,5 Mio après cinq.
  Le candidat ne retient aucun des cinq buffers RG après chaque libération/GC.
- L'éviction et la libération d'un matériau ne détruisent pas la normale
  d'une autre tuile encore active ; ses pixels et ressources restent valides.
- Le nettoyage observé cumule environ **0,10 ms sur les cinq cycles** dans ce
  banc desktop. Ce n'est pas une durée native ni un gain de FPS.

Cette correction est un adaptateur de contre-test attaché au vrai pool, pas
encore une implémentation produit ou un contrat de stockage de générations
qualifié. Il faut raccorder cette gestion au candidat réel, la borner et vérifier
réutilisations, matériaux de profondeur et groupes d'uniformes collectés.

Les wrappers ImageBitmap restent accessibles aux WeakRef dans plusieurs axes,
même après teardown. Aucune fermeture explicite n'a été ajoutée. Le banc ne
permet donc pas de chiffrer leur mémoire native, d'affirmer leur libération ou
de promettre une baisse du total mémoire en remplaçant les bitmaps par RG.

## Mesure et essais arrêtés conservés

Le collecteur de ressources reste sous 0,31 ms par lecture et le journal GL sous
0,21 ms cumulée par cycle dans `chain-v5`, pour un plafond fixé à 5 ms. Les GC
forcés et lectures de heap ont lieu après les cycles ; leur durée ne compte pas
comme une mesure de fluidité. Les axes sont exécutés par blocs, pas comme une
campagne temporelle alternée de performance. Aucun accès réseau extérieur.

- `chain-v1` et `v2` s'arrêtent sur l'image témoin après restauration : le fond
  `setClearColor` du banc devient transparent. Les images v2 conservent ce
  diagnostic. Un fond durable dans la scène et une garde d'opacité corrigent
  le banc, sans changer le produit. La septième texture est identifiée comme
  la LUT DFG partagée, pas un repli supposé ni une texture de tuile.
- `chain-v3` s'arrête sur l'hypothèse erronée que tous les wrappers seraient
  collectés immédiatement après le premier GC. Les observations de GC sont
  ensuite séparées du contrat fonctionnel de libération GPU, sans masquer
  la rétention RG mesurée ni déclarer la qualification mémoire positive.
- `chain-v4` complète le témoin puis s'arrête avant comparaison RG : le banc
  Vite ne surchargeait pas l'URL avec query du vrai worker. La résolution des
  identités est corrigée dans le banc ; le candidat et le produit restent inchangés.
- `retainers-v1` réfute la détection via la seule enveloppe shader et la
  suffisance du nettoyage des matériaux. `retainers-v2` observe les uniformes
  directement ; `cleanup-v1` teste une intervention différente et limitée.

Les scripts exacts exécutés, reçus bruts, résultats négatifs et images sont
conservés. Les copies volumineuses de preuves sont compressées sans perte dans
l'archive, avec empreinte brute et stockée. Aucun APK, pack ou copie d'application.

## Suite et conservation

La suite justifiée est **le raccordement isolé du nettoyage des générations
d'uniformes au vrai pool**, avec budget borné, réutilisation et profondeur,
puis TypeScript et contrôles ciblés. Le candidat RG seul n'est pas promu.
Un APK Diagnostic comparatif sera pertinent après cette correction qualifiée ;
aucune installation ou préparation lourde lancée maintenant. A53 et S23 restent
à mesurer séparément pour PSS, pics, gestes et frames présentées. Aucun gain
de fluidité, d'autonomie ou de mémoire totale native revendiqué.

Les cinq espaces Git et les sept fichiers étrangers sont préservés ; `src/`
reste identique au lot caméra/zoom adopté. Les 75 tests et le contrôle TypeScript
du raccordement précédent sont réutilisés, leurs sources candidates étant
inchangées. Ce lot vérifie les scripts du banc ; il ne déclare pas le formatage
global du produit corrigé. Aucun push, appareil, installation ou publication.

Preuves : [revue](experiments/normal-rg8-chain-2026-10-11/review.json),
[chaîne complète](experiments/normal-rg8-chain-2026-10-11/chain-v5/qualification.json),
[rétention](experiments/normal-rg8-chain-2026-10-11/retainers-v2/qualification.json),
[contre-test de nettoyage](experiments/normal-rg8-chain-2026-10-11/cleanup-v1/qualification.json),
[manifeste](experiments/normal-rg8-chain-2026-10-11/manifest.json).
