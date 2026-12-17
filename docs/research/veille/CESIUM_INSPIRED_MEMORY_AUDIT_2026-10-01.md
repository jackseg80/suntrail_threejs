# Optimisations SunTrail inspirées de CesiumJS et MapLibre GL JS

Date : 2026-10-01. Audit initial du code et des mesures existantes, sans nouveau test sur téléphone ni modification du moteur.

## Conclusion

CesiumJS est open source sous Apache 2.0. Son code peut être étudié. Si du code est repris, conserver les mentions de licence/NOTICE applicables, indiquer les modifications et vérifier la licence du fichier concerné et de ses dépendances. Cesium ion est un service distinct ; il n’est pas nécessaire à cet audit.

L’étude présente un intérêt pour optimiser SunTrail. Elle ne démontre pas que les 37 % de PSS économisés par le laboratoire sont reproductibles dans SunTrail. L’écart provient potentiellement du nombre de ressources résidentes, de leurs représentations, des caches et de l’interface initialisée ; l’attribution reste à mesurer.

## Références et périmètre

- Mesures A53 : SunTrail 5.92.1, commit dfd736bc44729616152f3ad170d938b890360075, worktree de référence avec instrumentation.
- Code SunTrail actuel : HEAD c052a4b2, source 5.92.2. Le rééchantillonnage et les normales parentes ont été corrigés depuis la référence ; les anciens chiffres ne mesurent pas cette version.
- CesiumJS 1.145.0 installé dans le laboratoire, @cesium/engine 26.3.0.
- [Licence Cesium](https://github.com/CesiumGS/cesium/blob/1.145/LICENSE.md) ; [licence Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).
- [HeightmapTerrainData](https://github.com/CesiumGS/cesium/blob/1.145/packages/engine/Source/Core/HeightmapTerrainData.js) ; [TerrainEncoding](https://github.com/CesiumGS/cesium/blob/1.145/packages/engine/Source/Core/TerrainEncoding.js) ; [TileReplacementQueue](https://github.com/CesiumGS/cesium/blob/1.145/packages/engine/Source/Scene/TileReplacementQueue.js).

## Preuve déjà disponible

Extraction de outputs/android/A53/2026-09-30T20-42-37.388Z/runs.json : snapshot.tiles.cache, après chaque trajectoire Three.js de 60 s.

| Répétition | Entrées | Clés actives | Textures | Pixels CPU (Mio) | Textures estimées (Mio) | Entrées inactives |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 80 | 86 | 240 | 80 | 180 | 0 |
| 1 | 80 | 86 | 240 | 80 | 180 | 0 |
| 2 | 80 | 86 | 240 | 80 | 180 | 0 |
| 3 | 80 | 86 | 240 | 80 | 180 | 0 |
| 4 | 80 | 86 | 240 | 80 | 180 | 0 |

Les octets CPU correspondent aux tableaux référencés par le cache. Les textures sont estimées par dimensions × 4 dans getTileCacheStats ; ce chiffre ne mesure pas les allocations du pilote, les surfaces bitmap, ni toute la scène. Ne pas additionner ces nombres à la PSS : leur comptabilité peut se recouvrir. Le cache ne recense pas nécessairement toutes les ressources des 86 clés actives.

Le profil de comparaison est custom : ses paramètres principaux correspondent au preset Équilibré, mais son cache utilise la branche 80 entrées, contre 120 pour balanced mobile. Le constat ne signifie pas que tout SunTrail habituel possède ce même plafond.

Toutes les entrées du cache sont actives. Une réduction du plafond des entrées inactives ne libérerait donc pas directement ces 80 entrées et risque d’augmenter les rechargements. La priorité est le coût par ressource et le partage, avant la réduction de couverture ou de détail.

## Ce que fait Cesium, et ce que fait déjà SunTrail

| Mécanisme | Code vérifié | Application à SunTrail |
|---|---|---|
| Libération de la heightmap après construction du mesh | HeightmapTerrainData.createMesh remet _buffer à undefined, conserve _mesh | SunTrail déplace les sommets dans le shader : sa texture d’altitude reste nécessaire au rendu. Le tableau CPU sert aussi à l’altitude métier ; le supprimer sans remplacement casserait des usages. Chercher les représentations réellement inutiles et un échantillonneur partagé. |
| Sommets encodés dans un buffer, quantification conditionnelle BITS12 | TerrainEncoding, stride de base 3 contre 6 composantes Float32, attributs optionnels supplémentaires | SunTrail partage déjà une géométrie plane par résolution. Réduire les sommets aura probablement un intérêt inférieur au partage des rasters ; aucune attribution mesurée de l’écart PSS à la quantification. |
| Éviction LRU des tuiles non utilisées, protection des tuiles rendues | TileReplacementQueue.trimTiles peut dépasser le plafond pour protéger la vue | SunTrail possède déjà BoundedCache, pinning, références de textures et purge des pixels inactifs. Introduire des budgets en octets et un meilleur suivi des propriétaires serait une évolution, pas un cache entièrement nouveau. |
| Données d’altitude source partagées | Laboratoire packSource.raster indexe les parents z12, déduplique les promesses et borne à 64 rasters | Le worker SunTrail transforme chaque relief parent en raster enfant ; chaque enfant possède ensuite ses pixels/bitmap/normalmap. Le partage du parent est la piste prioritaire, sous réserve de préserver exactement l’interpolation actuelle. Ce choix appartient au laboratoire ; ne pas l’attribuer automatiquement au moteur Cesium. |
| Ressources normales compactes | Cesium dispose d’attributs de normales encodés ; SunTrail a déjà son encodage RG | SunTrail conserve néanmoins une sortie worker RGBA et une texture Bitmap. Un vrai stockage à deux canaux est à expérimenter séparément ; compatibilité, upload et gain physique du pilote doivent être mesurés. |

Sources SunTrail : src/modules/tileCache.ts (restoreCachedPixelData, textureRefs, cachedTextureOwners, getTileCacheStats, purgeOldPixelData), src/modules/geometryCache.ts, src/modules/materialPool.ts, src/modules/terrain/Tile.ts, src/workers/tileWorker.ts, src/modules/elevationParentTile.ts, src/workers/terrainNormals.ts, src/modules/terrain/normalEncoding.ts.

## Priorité utilisateur — continuité de la carte et relief progressif

Ajout le 2026-10-01 après le retour utilisateur : au passage 2D→3D et pendant le zoom, afficher rapidement une vue cohérente, même provisoirement peu détaillée, puis la raffiner sans révéler la carte par rectangles isolés. Cette priorité précède les essais de pool GPU.

### Diagnostic initial vérifié, attribution encore à mesurer

Dans SunTrail actuel, terrain.rebuildActiveTiles retire les tuiles dataMode2D de zoom >10 pour recharger des données 3D valides. updateVisibleTiles vise principalement un niveau de zoom courant ; tileQueue priorise visibilité/distance et borne les charges/constructions. La conservation des tuiles lors d’un dézoom, les fades et le préchargement de parents existent déjà. Ils ne constituent pas une garantie générale d’aperçu 3D complet au changement de mode. Mesurer le moment exact du retrait, de la disponibilité parent et du premier mesh avant d’attribuer toute la lenteur à ce seul mécanisme.

La [documentation Cesium Globe](https://cesium.com/learn/cesiumjs/ref-doc/Globe.html#loadingDescendantLimit) décrit un arbitrage explicite : charger/rendre un parent avant ses nombreux descendants améliore le retour visuel mais peut allonger le chargement global. LOD par erreur à l’écran et préchargement d’ancêtres complètent ce mécanisme. Cela explique une différence possible de perception ; ce n’est pas une mesure que le laboratoire charge plus vite ni une analyse de l’implémentation interne de Google Earth.

### Expérience à placer en premier après instrumentation

1. Conserver la couleur déjà affichée dans un aperçu visuel distinct pendant le passage en 3D ; ne pas réintroduire une tuile 2D comme faux relief métier. Propriétaires de ressources explicites, pas de fermeture/recyclage pendant l’affichage.
2. Donner priorité à quelques parents couvrant réellement la vue, avec relief grossier dérivé des données disponibles et grille de rendu réduite. Vérifier d’abord les niveaux couleur/relief effectivement présents dans les packs et leurs limites. Si aucun parent valide n’existe, conserver le dernier aperçu disponible ; ne pas fabriquer une couverture physique.
3. Raffiner les zones visibles selon le besoin à l’écran. Garder le parent de chaque zone jusqu’à ce que son remplacement couvre cette zone sans trou ; remplacement groupé ou fade court à comparer, budget borné pour le double rendu.
4. Pendant un geste, réserver du temps au rendu/caméra et limiter le travail fin en arrière-plan. Reprendre le raffinement au repos avec priorité au centre visible et à la couverture manquante ; éviter famine et accumulation de requêtes obsolètes.
5. Revenir automatiquement au détail cible, aux ombres et aux fonctions du preset. Ne pas obtenir un gain permanent en conservant une qualité dégradée.

Limiter les ancêtres et générations résidents, les tâches et les uploads ; le double rendu temporaire peut coûter RAM/GPU. Raccords, z-fighting, déplacements de caméra/trace et alternances rapides 2D/3D sont les principaux risques. Les données physiques et les classifications solaires restent celles de l’échantillonneur qualifié ; la qualité provisoire du rendu ne devient pas une preuve de précision.

### Mesures supplémentaires obligatoires

- Temps depuis la commande 3D jusqu’au premier aperçu texturé, puis jusqu’à 95 % de couverture visuelle grossière réelle.
- Temps jusqu’à 95 % de couverture à la qualité cible, mesuré séparément ; aucune équivalence entre aperçu grossier et carte finale.
- Part de vue vide au cours du temps, durée des trous, remplacements/fades et convergence après fin du geste ; capturer une séquence vidéo en plus des images finales.
- Latence tactile, p50/p95 pendant le raffinement, tâches longues et pics PSS ; tester entrée froide, cache chaud, déplacement vers une zone neuve, zoom rapide/dézoom, hors ligne et parents manquants.
- Même scène et qualité finale qu’avant ; résultats de continuité visuelle séparés des gains de chargement brut. Un rendu progressivement plus agréable peut être retenu pour ce bénéfice mesuré, sans prétendre qu’il charge plus vite.

## Complément MapLibre GL JS — audit du 2026-10-01

MapLibre GL JS est open source sous BSD-3-Clause. Étudier ses techniques est possible ; toute reprise de code conserve copyright, conditions et disclaimer, et respecte les licences des parties incorporées. Source examinée : tag v6.11.2, release désignée comme la plus récente par GitHub lors du contrôle (commit abrégé acb7b72). Aucun test MapLibre n’a été réalisé sur téléphone ; aucun gain de RAM/FPS ne lui est attribué.

[Licence](https://github.com/maplibre/maplibre-gl-js/blob/v6.11.2/LICENSE.txt), [release v6.11.2](https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.11.2), [empreintes et emplacements des sources inspectées](MAPLIBRE_SOURCE_EVIDENCE_2026-10-01.json). Les sources téléchargées et leur licence sont conservées sous outputs/research/maplibre-v6.11.2 ; les chemins absents/404 ne sont pas utilisés comme preuve.

### Différences utiles et mécanismes déjà présents

| Piste vérifiée | MapLibre | Cesium 1.145.0 / SunTrail actuel | Décision |
|---|---|---|---|
| Un buffer CPU réutilisé pour les sondes et l’upload | DEMData utilise plusieurs vues sur le même ArrayBuffer ; getPixels transmet ces octets à la texture sans exiger un ImageBitmap DEM résident. | SunTrail conserve pixelData et un bitmap d’altitude ; créer une vue Uint8ClampedArray ne copie déjà pas son buffer. Le bitmap constitue cependant une représentation supplémentaire. Cesium libère sa heightmap après mesh, avec une architecture différente. | Expérience dédiée : texture de données alimentée par le buffer physique conservé, puis comparer PSS, upload et restauration. Aucun gain natif garanti ; conserver RGB exact, alpha, filtrage et coordonnées. |
| Pool d’allocations GPU distinct du contenu des tuiles | Painter.saveTileTexture/getTileTexture recycle par taille, limite à 50 textures par classe, détruit le surplus ; Texture.update utilise texSubImage2D à dimensions compatibles. | Le chemin ImageryLayer Cesium inspecté crée ses textures, sans pool équivalent repéré à cet endroit ; aucune absence globale affirmée. SunTrail partage les textures de contenu par références mais n’a pas de pool explicite de réaffectation entre contenus. Three.js possède déjà ses propres règles d’upload. | Nouvelle expérience conditionnelle : réutilisation GPU avec budget total en octets et propriétaires/générations explicites. Peut réduire le travail d’allocation mais augmenter la rétention ; n’est pas une économie RAM garantie. |
| Projection envoyée une fois par tuile/image | projection_uniform_buffer garde un buffer par clé pendant l’image, réutilise ensuite ses buffers ; release #8545 documente ce changement. | Cesium possède UniformState/automatic uniforms ; Three.js compare déjà les valeurs d’uniforms avant upload. Le mécanisme exact n’est pas directement interchangeable. | Compter les uploads/passes avant intervention ; priorité basse. Aucune réécriture du renderer sans duplication réellement mesurée. |
| Samplers et transformations DEM préparés | Terrain.getElevationSampler conserve une transformation enfant→DEM et le sampler, invalide selon l’ensemble rendu/source, ne mémorise pas les manques. | Le laboratoire Cesium conserve ses rasters source ; SunTrail possède déjà un index spatial, hintTile et lastUsedTile, mais calcule encore les coordonnées/interpolations lors des sondes. Cesium a aussi une hiérarchie de terrain ; idée non exclusive. | Étendre le partage du relief avec un cache de transformations compatible avec le sampler actuel. Mesurer analyses de trace/soleil, précision et invalidation ; ne pas remplacer l’index existant. |
| Source DEM réellement distincte des tuiles de rendu | Terrain résout la tuile DEM chargée, calcule une matrice vers ce parent et réutilise demTexture ; DEMData interpole après décodage. | Cesium a déjà des sources terrain/imagerie distinctes. SunTrail supporte z12 mais produit des rasters enfants ; le partage est déjà la première piste de cet audit. | Confirme la faisabilité architecturale ; approfondir la piste existante, pas la présenter comme une optimisation exclusive à MapLibre. |
| Cache adapté à la surface visible | TileManager.updateCacheSize dimensionne le cache hors vue selon viewport, tileSize et niveaux de zoom. | Cesium LRU protège la vue ; SunTrail borne déjà caches, préchargement et tuiles actives selon le preset. Dans nos snapshots, aucune entrée n’est inactive. | Ne règle pas directement les 80 entrées actives. Mesurer les retours chauds ; priorité derrière coût par ressource et partage. |
| Un FBO partagé pour le drapage et pool RTT nettoyé au repos | Painter partage un FBO et libère les textures RTT inutilisées au repos ou retrait du terrain. | SunTrail affiche directement ses textures sur les meshes ; pas de FBO de drapage par tuile identifié à supprimer. Cesium possède d’autres mécanismes de framebuffers. | Exclu du premier lot SunTrail ; inutile de créer une passe intermédiaire pour copier cette optimisation. |
| Workers, buffers compacts, rendu à la demande, index spatial | Mécanismes présents dans MapLibre. | Cesium dispose d’analogues ; SunTrail a workerManager avec dédoublonnage/concurrence, buffers transférables, géométries/materials partagés, tileSpatialIndex et rendu conditionné par la demande. | Pas une nouveauté à implémenter. Réutiliser ces outils et ne traiter que leurs lacunes mesurées. |

Le code inspecté ne démontre pas une technique universellement absente de tout Cesium. Il identifie des mécanismes précis qui pourraient compléter SunTrail. La gestion d’un moteur tiers n’est pas en soi une preuve de gain.

### Risques et cas de régression à ajouter

L’[issue MapLibre #8377](https://github.com/maplibre/maplibre-gl-js/issues/8377) décrit une rétention excessive du pool de drapage en 6.7.0. Le tag 6.11.2 inspecté possède nettoyage RTT au repos/retrait et plafond du pool de textures de tuiles : ne pas transposer ce problème historique à la version actuelle comme un défaut vérifié. Ce plafond par classe ne garantit pas un budget total en octets.

Vérifier pool : vues de grande taille puis petite, changement de dimensions/formats, déplacement, repos, 2D/3D, changement de pack, perte/restauration WebGL ; aucune réaffectation d’une texture visible, aucun pixel provenant d’une ancienne génération. Pool borné total et mécanisme de purge sous pression.

DEM : vérifier centres de pixels, interpolation après décodage, halo entre voisins, arrondi et manques. Les bordures provisoires de rendu ne deviennent pas des altitudes métier connues. MapLibre et notre sampler ne doivent pas être déclarés numériquement interchangeables sans fixtures.

Sources complémentaires SunTrail/Three : src/modules/workerManager.ts, src/modules/terrain/tileQueue.ts, src/modules/tileSpatialIndex.ts, src/modules/analysis.ts ; node_modules/three/src/renderers/webgl/WebGLUniforms.js et WebGLTextures.js. Cesium : Scene/ImageryLayer.js et Renderer/ShaderProgram.js/UniformState dans le package installé.

## Plan mis à jour : conserver uniquement les gains démontrés

Le [plan d’expérimentation détaillé](../plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md) est la référence commune aux pistes Cesium et MapLibre :

1. Attribuer les octets et chronométrer les transitions ; expérimenter en priorité une couverture visuelle grossière continue, puis son raffinement.
2. Dédupliquer les lectures/décodages des parents, puis partager réellement le relief.
3. Tester un buffer physique conservé servant aussi d’entrée à la texture GPU, afin de supprimer le bitmap DEM redondant si possible.
4. Préparer les transformations et samplers physiques réutilisables.
5. Tester un pool GPU borné uniquement si des allocations coûteuses sont mesurées.
6. Évaluer séparément formats RG, budgets en octets et durée de vie des bitmaps.
7. Regrouper les envois GPU seulement après preuve que les caches Three.js existants ne suffisent pas.

Référence et variante isolées, un changement à la fois, tests numériques avant mesures Android, puis cinq répétitions alternées avec qualité/données identiques. Rejeter une régression démontrée de mémoire, fluidité, chargement, précision ou hors ligne. Une attribution insuffisante ou une dispersion importante laisse la piste non qualifiée ; aucun seuil de ralentissement toléré emprunté à l’étude de migration.

La continuité d’affichage 2D→3D/zoom devient la première expérience utilisateur ; le partage de relief reste prioritaire parmi les économies de RAM. Le pool GPU vise surtout les allocations et peut augmenter la RAM. L’optimisation du drapage par FBO partagé est exclue du premier lot, SunTrail n’ayant pas le même pipeline.

## État de cette intervention

Licences et sources Cesium/MapLibre, code SunTrail actuel et anciennes mesures inspectés ; audit et plan mis à jour. Aucun code de rendu modifié, aucun nouveau test Android, aucune installation, aucun commit/publication. L’optimisation de SunTrail peut poursuivre indépendamment de la migration Cesium arrêtée.
