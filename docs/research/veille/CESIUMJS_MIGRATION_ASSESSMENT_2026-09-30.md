# SunTrail et CesiumJS — évaluation de migration

Date : 2026-09-30. Périmètre : lecture du dépôt local, documentation officielle CesiumJS et décision de cadrage. Aucun prototype CesiumJS, benchmark comparatif ni essai Android n'a été réalisé.

## Décision

**Ne pas programmer une migration complète vers CesiumJS ni lui attribuer v6 à ce stade.** Une telle migration est techniquement possible, mais elle n'est ni simple ni justifiée par les mesures disponibles. CesiumJS résoudrait une partie du rendu cartographique général ; il ne remplacerait pas les contrats SunTrail les plus délicats : priorité des packs locaux, lecture PMTiles/OPFS, Terrain-RGB, analyse solaire physique, rendu des traces et adaptation au budget A53. Le gain de vitesse ou de temps de développement n'est pas démontré.

Une **étude comparative isolée** devient pertinente si un objectif produit nouveau impose un globe mondial, des 3D Tiles, ou si une nouvelle mesure attribue une lenteur persistante au rendu Three.js lui-même, une fois les mêmes tuiles valides en mémoire. La v6 doit rester liée à un gain utilisateur mesuré, comme le prévoit déjà la roadmap.

## Ce que montre le projet

- Aucune décision initiale expliquant explicitement pourquoi CesiumJS n'a pas été choisi n'a été trouvée dans `CLAUDE.md`, `ROADMAP.md`, `docs/`, `src/` ou `package.json`. L'évaluation v5.89 a comparé des voies d'architecture, mais n'a pas produit de prototype CesiumJS. L'explication de l'origine du choix Three.js reste donc inconnue ; la recommandation présente repose sur l'architecture et les mesures actuelles.
- La source locale est 5.92.1 préparée ; la publication et les validations appareil ne se déduisent pas de cette version (`CLAUDE.md`, `ROADMAP.md`). Le dépôt comporte déjà des modifications locales sur ces deux documents et d'autres fichiers ; cette étude ne les modifie pas.
- `docs/plans/V5_89_MAP_ARCHITECTURE_EVALUATION.md` a conservé Three.js/WebGL après diagnostic. Les lenteurs observées provenaient surtout des ressources et caches avant rendu, ainsi que de packs incorrects ou absents. Sur A53, une zone déjà chaude n'a pas relancé de demande ; une zone nouvelle avait une médiane de première soumission de 1 582,1 ms avec données de cache, CDN et relief réseau. Cette évaluation n'a pas testé CesiumJS et ne constitue donc pas un benchmark entre moteurs.
- `docs/AI_PERFORMANCE.md` rapporte un passage de 1 074,4 à 253,6 ms de médiane de première soumission en 2D A53 lorsque le relief quitte le chemin critique. Il indique aussi des PSS élevés et variables en 3D. Ces chiffres sont liés aux scénarios, appareils et builds décrits ; ils ne prédisent pas le résultat de CesiumJS.
- 32 fichiers de production sous `src/` importent directement `three` (recherche `from 'three'`, tests exclus). La dépendance concerne le terrain (`terrain/Tile.ts`, `terrain.ts`, `tileQueue.ts`), la scène et la caméra (`scene.ts`, `cameraManager.ts`), mais aussi `trackRender.ts`, `routeManager.ts`, `solarRoute.ts`, `sun.ts`, `weather.ts`, `buildings.ts`, `vegetation.ts`, `ZoneSelector.ts` et d'autres. Ce nombre est un indicateur de surface de portage, pas une estimation automatique d'effort.
- `tileLoader.ts` donne priorité à PMTiles locales, packs pays, CacheStorage hors ligne, cache normal et overview embarqué avant le réseau. Le catalogue et l'installation du pack sont gérés séparément (`packManager.ts`). Le terrain Suisse v6 utilise des tuiles d'altitude parentes (`elevationMaxZoom: 12`) ; la fidélité Terrain-RGB sans perte est une exigence des données, indépendante du moteur.
- `routeTerrain.ts` décode une grille d'altitude physique pour l'analyse solaire, indépendamment de l'exagération visuelle. `solarRoute.ts` calcule l'exposition et distingue le relief inconnu du relief connu. Le rendu Cesium des ombres ne peut pas être substitué à ce contrat métier sans comparaison numérique.
- Les budgets actuels de `scripts/check-bundle-budget.mjs` limitent les chunks applicatifs à 300 Kio, un chunk tiers ciblé à 800 Kio et le précache PWA à 2,5 Mio. Ils ne donnent pas la taille d'une build Cesium ; celle-ci doit être mesurée. Le build Capacitor emploie une base relative, le Web une base GitHub Pages (`vite.config.mts`).

## Faisabilité technique

| Domaine | Apport CesiumJS | Travail restant pour SunTrail |
| --- | --- | --- |
| Carte 2D/3D, caméra, LOD | `Viewer`/`Scene`, modes 2D/3D, globe, contrôle du niveau de détail et cache des tuiles. | Refaire gestes, cadrage, limites de zoom Free/Pro, transitions, caméra de suivi et comportement mobile. Vérifier la différence entre le globe ellipsoïdal et la carte locale actuelle. |
| Sources couleur | Fournisseurs XYZ/WMTS/WMS et interface `ImageryProvider`. | Adapter les sources multi-pays et leur attribution ; écrire un fournisseur ou une passerelle qui lit les PMTiles/OPFS/CacheStorage avec la priorité SunTrail et la gestion des trous/replis. |
| Relief | `TerrainProvider` et `HeightmapTerrainData`, avec interpolation des enfants manquants. | Décoder Terrain-RGB sans perte en hauteurs, gérer le schéma XYZ et les tuiles parentes, les bords et les niveaux maximum ; sinon convertir et distribuer une nouvelle chaîne de données terrain. Une URL de pack PMTiles n'est pas directement un terrain Cesium prêt à l'emploi. |
| Ombres et soleil | Éclairage, ombres du globe et primitives ; mode de rendu explicite. | Préserver le calcul d'horizon et d'exposition d'une route, la distinction altitude physique/exagération, les zones de terrain inconnu et les résultats numériques actuels. Les ombres du globe sont limitées au terrain visible et ont un coût supplémentaire selon la documentation Cesium. |
| Traces, POI, bâtiments, pentes, hydrologie, météo | Entités, primitives, couches et matériaux configurables. | Refaire les rendus et interactions spécifiques, souvent avec une autre API ou des shaders dédiés ; contrôler les positions verticales, l'ordre des couches et les coûts GPU. |
| Hors ligne et Android | Le moteur peut être configuré entièrement sans Cesium ion. | Embarquer ses Workers/Assets/Widgets, configurer les chemins relatifs Web/Capacitor et le cache PWA, puis valider A53/S23, mode avion, démarrage, mémoire et reprise après perte de contexte. Cesium ion est optionnel, mais ses fonds/terrain hébergés ne remplacent pas les données SunTrail hors ligne. |
| Produit et stockage | Le moteur ne change pas le guidage natif, Room ou les dépôts de parcours. | Garder ces services et réintégrer leurs vues, interactions et contrats de projection dans la nouvelle scène. |

CesiumJS est libre sous Apache 2.0 et Cesium ion est un service optionnel distinct. L'installation NPM/Vite demande aussi de servir les ressources statiques Cesium (Workers, Assets, ThirdParty, Widgets) depuis les chemins de build appropriés. Aucun coût de service n'est intrinsèque au moteur si les données sont auto-hébergées, mais toute option ion exigerait une analyse séparée des tarifs, quotas et licences de données.

## Vitesse, complexité et risque

**Vitesse : inconnue sans essai à parité.** CesiumJS possède un LOD/caching éprouvé et un mode de rendu à la demande ; il peut améliorer certains parcours. Il apporte également un globe, ses ressources et ses propres coûts CPU/GPU/mémoire. Les goulots SunTrail déjà attribués aux lectures de tuiles, décodages, caches et packs ne disparaîtraient pas par un changement de scène. Une démo ion en ligne ou avec moins de couches ne serait pas une comparaison valable.

Estimations de cadrage, pour une personne familière du code, **non mesurées** et sans engagement de date :

| Étape | Ordre de grandeur | Résultat |
| --- | ---: | --- |
| Démonstrateur Cesium en ligne avec une couche et caméra simple | 1–3 jours | Vérifie l'intégration Vite/Capacitor, pas la migration. |
| Prototype comparatif discriminant : mêmes tuiles locales, relief, une route, solaire et A53/S23 | 8–15 jours | Permet une décision fondée ; peut s'arrêter plus tôt si un blocage apparaît. |
| Portage de la carte et des interactions à parité fonctionnelle | 40–80 jours ouvrés | Estimation grossière ; dépend fortement de la reprise des shaders et des fournisseurs locaux. |
| Qualification, correction et déploiement progressif | 10–25 jours ouvrés additionnels | Web, Android, offline, batterie/mémoire, données et fonctions métier. |

Le **risque de régression d'une bascule complète est élevé**. Points critiques : carte vide ou tuiles erronées hors ligne ; disparition du relief Suisse v6 ; ombre solaire physiquement fausse ; casse des gestes, tracés, waypoints et couches ; dépassement mémoire ou perte de contexte sur A53 ; taille des assets et échec de base relative Capacitor/PWA. Les données utilisateur et le service natif devraient rester dans leurs dépôts actuels, mais la nouvelle UI peut mal les afficher ou mal les piloter. Une migration sur un seul flag en production serait trop large pour constituer un repli crédible sans validation par étapes.

## Si la décision doit être rouverte

1. **Définir l'objectif mesurable** : par exemple vue globe/3D Tiles réellement demandée, maintenance de la carte réduite, ou problème de rendu persistant attribué au moteur. Geler les scénarios, les données et les budgets avant le prototype.
2. **Mesurer la référence actuelle** en build de production sur A53/S23 et Web : même région/LOD/preset/DPR, vue 2D et 3D, réseau froid, CacheStorage, pack local encore non décodé, retour chaud ; première couverture 95 %, réponse au geste, trames p95, CPU/PSS, octets, batterie sur une fenêtre suffisante. Refaire l'état exact du pack v6 installé.
3. **Créer un prototype séparé**, sans toucher à l'application de production ni aux packs utilisateur : Cesium minimal, imagerie locale via adaptateur, Terrain-RGB lossless via `HeightmapTerrainData`, vraie lecture OPFS, caméra, route et échantillonnage solaire de référence. Consigner tous les replis réseau.
4. **Comparer à parité** de ressources, de zoom/projection, d'aire visible, de couches, de qualité d'image et de matériel. Tester les quatre scénarios de cache, le mode avion, les trous/parents d'altitude, les ombres au soleil bas, le pack incomplet et la perte de contexte. Une comparaison visuelle seule ne suffit pas.
5. **Décision Go/No-Go** : gain utilisateur clair et reproductible sur les scénarios décisifs, aucun écart solaire/altimétrique non expliqué, couverture hors ligne au moins équivalente, mémoire et batterie acceptables sur A53, et effort restant supportable. Si ce gate échoue, conserver Three.js et noter les améliorations ponctuelles révélées par le prototype.
6. **Seulement après Go**, détailler la migration par lots (adaptateurs de données, moteur d'altitude, scène/caméra, couches et objets, solaire, outils de préparation, Android/PWA, qualification), conserver l'ancien rendu comme référence pendant la qualification, puis réserver un numéro majeur suivant la valeur utilisateur et mettre à jour la roadmap. Commit, publication, upload et installation restent des étapes distinctes.

## Complément — Unity et projet expérimental séparé

Demande complémentaire du 2026-09-30 : examiner Unity et la possibilité de développer la migration dans un projet indépendant. Aucun projet Unity/Cesium ni autre chat n'a été créé.

**L'isolation rend un prototype pertinent et protège le produit actuel ; elle ne démontre pas que le moteur de remplacement sera meilleur.** Pour une expérimentation, employer un dépôt ou checkout dédié, un identifiant d'application Android distinct, une origine Web et des espaces de stockage de test propres. Réutiliser les données cartographiques en lecture seule et des parcours de test. Un clone installé avec l'identifiant Android de production pourrait remplacer l'application actuelle ; un dépôt séparé ne suffit donc pas à isoler les effets. Les fonctions livrées dans SunTrail doivent rester la référence comparative.

| Option | Réutilisation et intérêt | Principale difficulté |
| --- | --- | --- |
| CesiumJS | Conserve l'environnement TypeScript/Web/Capacitor ; permet d'extraire les services existants et de remplacer progressivement la scène. Premier candidat conseillé pour une comparaison cartographique. | Adaptateurs PMTiles/OPFS et altitude, rendu des couches métier, solaire et limites mobiles restent à qualifier. |
| Unity natif Android | Ouvre la voie à un rendu compilé et à une chaîne 3D plus riche. Intéressant si l'objectif exige cette expérience et si l'appareil en tire un bénéfice mesuré. | Portage important vers C#, reprise de l'interface HTML/CSS, de la persistance et des intégrations ; les services Java/Room peuvent être réutilisés avec un pont Android à concevoir et tester. Unity seul reste un moteur généraliste : la cartographie doit être construite ou intégrée. |
| Unity avec Cesium for Unity | Ajoute la géoréférence, le terrain et les 3D Tiles à Unity. Android et Web sont pris en charge par la documentation actuelle du paquet. | Cumule le portage Unity et l'adaptation des données SunTrail ; les packs PMTiles/OPFS ne deviennent pas automatiquement exploitables. La build Web a des conditions supplémentaires de threads natifs et d'en-têtes HTTP. |

Unity 6.0 prend en charge certains navigateurs mobiles, notamment Chrome Android et Safari iOS ; l'ancienne affirmation générale « Unity Web ne supporte pas le mobile » serait obsolète. Cette compatibilité ne constitue pas une mesure de fluidité, de poids ou d'autonomie pour SunTrail. La documentation Web indique que le C# s'exécute sur un seul thread ; des threads C/C++ sont possibles sous conditions. Cesium for Unity impose ces threads natifs pour le Web ainsi que des en-têtes COOP/COEP/CORP appropriés. Les contraintes d'hébergement et l'accès aux sources cartographiques doivent donc entrer dans l'étude.

Unity natif pourrait déplacer des coûts actuellement supportés par la WebView, mais conserverait le coût du décodage, des tuiles, du relief et du stockage. Sa performance et son autonomie ne peuvent pas être déduites du seul choix du moteur. La réécriture complète dépasserait probablement le portage CesiumJS en raison du changement de langage, d'interface et d'intégration ; aucune estimation Unity fiable n'est fournie sans prototype représentatif.

**Suite recommandée : un seul laboratoire CesiumJS avant tout chantier de migration.** Lui donner un objectif limité : une région suisse, un jeu de tuiles identique, une route, le relief, les ombres et un démarrage hors ligne sur A53/S23. Arrêter après le bilan si le gain n'est pas significatif. Étudier Unity ensuite si une cible native ou une expérience 3D plus ambitieuse justifie son coût. Développer deux remplacements complets en parallèle doublerait les tâches de parité et de maintenance avant même d'avoir choisi un moteur. Le laboratoire n'engage pas un numéro de version ; une éventuelle v6 serait décidée après preuve et qualification.

Sources du complément : [compatibilité Web Unity 6.0](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-browsercompatibility.html), [limites techniques Web](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-technical-overview.html), [plateformes Cesium for Unity](https://cesium.com/learn/cesium-unity/ref-doc/supported-platforms.html). Les licences Unity et celles des données/services sont à intégrer au chiffrage avant de choisir cette voie ; [les conditions et tarifs Unity](https://unity.com/products/pricing-updates) sont distincts de la licence libre de CesiumJS.

## Sources externes consultées

- [CesiumJS Quickstart](https://cesium.com/learn/cesiumjs-learn/cesiumjs-quickstart/) et [configuration Vite/webpack](https://cesium.com/blog/2024/02/13/configuring-vite-or-webpack-for-cesiumjs/).
- [Guide officiel hors ligne](https://github.com/CesiumGS/cesium/blob/main/Documentation/OfflineGuide/README.md) et [licence CesiumJS](https://github.com/CesiumGS/cesium/blob/main/LICENSE.md).
- API [ImageryProvider](https://cesium.com/learn/cesiumjs/ref-doc/ImageryProvider.html), [UrlTemplateImageryProvider](https://cesium.com/learn/cesiumjs/ref-doc/UrlTemplateImageryProvider.html), [TerrainProvider](https://cesium.com/learn/cesiumjs/ref-doc/CesiumTerrainProvider.html) et [HeightmapTerrainData](https://cesium.com/learn/cesiumjs/ref-doc/HeightmapTerrainData.html).
- API [Scene](https://cesium.com/learn/cesiumjs/ref-doc/Scene.html), [Viewer](https://cesium.com/learn/cesiumjs/ref-doc/Viewer.html) et [Globe](https://cesium.com/learn/cesiumjs/ref-doc/Globe.html) (ombres, LOD, cache).
