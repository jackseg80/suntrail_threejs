# SunTrail — Guide IA (source 5.92.2 / Android 920)

> Point d'entrée obligatoire pour les agents IA. Mis à jour le 2026-09-30 après le contrôle du
> catalogue Suisse et du correctif des normales/élévations parentes sur le S23 diagnostic.

## État vérifié

- Version source : `5.92.2`, Android `versionName 5.92.2`, `versionCode 920`, minSdk 24,
  compile/target SDK 36. Le propriétaire confirme 919 comme maximum Play et autorise commit,
  push, tag `v5.92.2` et release GitHub. L'envoi Play sera réalisé par le propriétaire.
- Release `v5.92.2` publiée depuis `986886f1` : CI qualité/1 979 tests et six smoke Chromium
  verte (run 36771706121), CI Android/signature verte (36772207657). AAB de 28 809 410 octets,
  SHA-256 `7189f9cf2b4d36aedd9395102475c5a679343fc862872dd2dd083dea1a8a7f57`,
  manifeste production 5.92.2/920 et certificat identique à 5.92.1 vérifiés. Aucun pack diagnostic,
  upload Play ou déploiement Pages. Rapport terrain et limites conservés ; lot applicatif clôturé.
- La release GitHub `v5.92.1` fournit l'AAB signé de 28 809 071 octets ; 5.92.1/code 919 est
  installé sur le S23 de production. Cette application n'a pas été remplacée pendant le diagnostic.
- Révision historique `5.91.4` (code 917) : la lecture `CacheStorage` par tuile sort du thread
  principal (résolution dans le worker) avec un repli local borné sur miss couleur, l'hydratation de
  l'UI secondaire est différée après la première tuile, et deux réglages avancés historiques sont
  retirés (debug sans cible, normalmap RG désormais toujours actif). La release GitHub `v5.91.4`
  produit l'AAB signé par la CI ; aucun upload Play n'est revendiqué.
- La release GitHub `v5.92.0` a produit l'AAB signé de 28 808 592 octets le 2026-09-29 ; la CI
  du commit `b588a514` est verte, smoke Chromium compris. Le propriétaire indique que l'application
  est maintenant publiée en tests ouverts.
- Défaut découvert après publication : l'AAB 5.92.0 n'injectait pas `VITE_PACKS_CATALOG_URL` et
  son catalogue embarqué annonçait encore la Suisse v3/664 MB. Le catalogue R2 v5/Suisse v6 est
  correct, mais cette version ne le charge pas. Le correctif local (fallback v6, fetch distant dans
  les builds, migration/rejet des caches plus anciens) a été vérifié sur S23 : l'APK diagnostic
  charge `catalog.json` et affiche 592 MB. Ce correctif est livré dans la release 5.92.1 ; cette application
  diagnostic n'a pas de pack installé, donc sa vue 3D ne prouve pas le v6 hors ligne.
- La source 5.92.0 regroupe le lot post-5.91.4 : transitions
  2D/3D fiabilisées, offsets de shader isolés par tuile, calcul solaire sur l'altitude physique,
  REC actif vert/terminé bleu, chevrons sur toute trace, édition pendant le guidage, points `1…n`,
  packs/GPX renforcés et publication Pages rendue manuelle. Elle sait lire les élévations parentes
  du pack Suisse v6 (`elevationMaxZoom: 12`) sans changer la lecture des packs sans ce champ.
  APK diagnostic validé sur S23. Le catalogue public commun annonce maintenant la Suisse v6 ; les
  anciens clients qui ignorent `elevationMaxZoom` peuvent ne pas afficher le relief v6 hors ligne.
- Les releases GitHub `v5.91.0` (913), `v5.91.1` (914), `v5.91.2` (915) et `v5.91.3` (916) précèdent
  cette révision ; la qualification S23/A53 reste la référence terrain.
- Suivi ouvert : la boussole 3D (`#compass-canvas`) est inerte depuis 5.90 ; décider de restaurer
  l'élément ou de retirer `compass.ts` (voir `ROADMAP.md`).
- 5.86.0/904 est importée dans Play, 5.86.1/905 y est visible et le propriétaire a indiqué un
  envoi de 5.86.2/906 en test. 5.87.0/907 est publiée sur GitHub sans upload Play revendiqué.
- Le contrôle long de 30 minutes en faible réseau reste un suivi post-release, pas une fonction
  manquante ni une preuve déjà acquise.

Aucun commit, tag, push, release, upload Play, déploiement ou installation sur appareil n'est
implicite. Chacune de ces actions demande une autorisation explicite distincte. Une validation
locale n'autorise jamais une publication.

## Produit actuel

SunTrail est une application de randonnée mobile-first fondée sur Three.js/WebGL et Capacitor.
Android est la plateforme terrain principale ; le Web sert aussi à explorer, préparer et analyser.
Aucun compte n'est requis dans la version actuelle.

Le parcours produit est : **explorer → préparer → sauvegarder → vérifier → suivre → enregistrer**.

### Fonctions actives

- carte 2D/3D, LOD 5 à 18, sources par pays et replis mondiaux ;
- relief, pentes, hydrologie, végétation, bâtiments, POI et sentiers selon les données disponibles ;
- ombres solaires, timeline, sonde et analyse de l'exposition d'un parcours ;
- météo Open-Meteo et particules pluie/neige ;
- planification ORS avec repli OSRM, waypoints, profil, effort, difficulté et durée ;
- `PreparedRouteV1` et `RouteRepository` pour les itinéraires locaux ;
- `StoredTrackV1` et `TrackRepository` pour les imports/REC pleine fidélité ;
- Bibliothèque unique « Mes parcours » et Sortie contextuelle ;
- guidage TypeScript sur le Web et service natif Java/Room sur Android ;
- REC, guidage ou mode combiné dans le processus Android `:tracking` ;
- readiness en cinq sections, zones hors ligne, corridors de route et packs PMTiles ;
- français, anglais, allemand et italien.

La référence exhaustive est [docs/FEATURES.md](docs/FEATURES.md). Ne pas utiliser
`docs/archives/FEATURES.md`, qui décrit la version 5.53.2.

### Navigation visible

La barre contient cinq destinations : Explorer, Préparer, Sortie, Bibliothèque et Plus.
`data-tab="track"` reste l'adaptateur historique de Sortie ; Bibliothèque ouvre le même
`TrackSheet` avec une vue catalogue. Aucun catalogue n'est rendu dans Sortie.

Préparer possède un brouillon nommé. En mode `state.isRoutePlanningMode`, un appui long de 500 ms
ajoute un point et le toucher court reste consacré à la carte. Le bandeau donne accès à Suivre,
Enregistrer, Points, Profil altimétrique et Configuration ; les points se gèrent dans un panneau
dédié. Remplacer un brouillon modifié demande Sauvegarder, Remplacer ou Annuler.

### Guidage et REC

- `guidanceForeground=true` active le moteur et l'interface essentiels.
- `nativeGuidance=true` est le défaut actuel sur Android : matcher Java, Room v2, notification,
  écran éteint et reprise après destruction de la WebView/processus principal.
- Hors Android, ou si le natif est désactivé, le moteur TypeScript dépend du maintien de la page
  active par le navigateur.
- REC et Guidance sont indépendants mais partagent une seule source GPS native en mode combiné.
- Aucune instruction vocale ni aucun recalcul réseau automatique n'est livré.
- STOP REC archive durablement le lot natif final avant acquittement/nettoyage.

### Stockage

- `localStorage` / Preferences : réglages et petits états ;
- IndexedDB `suntrail-prepared-routes` : itinéraires préparés ;
- IndexedDB `suntrail-tracks` : archives REC/import en chunks atomiques ;
- Room v2 : session native REC/Guidance et points GPS ;
- IndexedDB `suntrail-route-corridors` + CacheStorage : manifestes et ressources de corridor ;
- OPFS/PMTiles : packs pays ;
- Workbox : shell PWA, distinct des cartes et données utilisateur.

L'historique legacy de cinq traces `localStorage` est une source de migration copy-first en lecture
seule ; ce n'est plus la capacité de la Bibliothèque.

### Hors ligne et readiness

Le rapport avant départ conserve cinq sections indépendantes : route, lumière, offline,
conditions et appareil. Il n'existe pas de score global. Une information absente reste `unknown`.

Le corridor Free est remplaçable et large de 1 km ; Pro peut conserver plusieurs corridors et
choisir 0,5/1/2 km. Une zone manuelle Free et un corridor Free sont deux objets distincts. Aucun
téléchargement automatique n'est lancé sur réseau mobile. « Installé » ou une bbox ne prouvent pas
la couverture : la lecture locale réelle fait foi.

### Performance 5.88–5.89

La version 5.88 stabilise le suivi caméra 3D lorsque l'altitude manque pendant un remplacement,
allège réellement la 2D, fiabilise cache/transitions/préchargement et corrige STOP REC ainsi que les
animations cachées. Les contrôles A53/S23 et la comparaison S23/Garmin sont consignés dans
`CHANGELOG.md` et les dossiers locaux `outputs/v5.88-*`.

La 5.89 retire le relief du chemin critique 2D au LOD 14, réutilise la texture couleur lors du
passage en 3D et borne cache/préchargement selon le preset. Sur A53 Équilibré avec couleur OPFS, la
médiane de première soumission passe de 1 074,4 à 253,6 ms. Les essais réels A53/S23 rapportés par
le propriétaire sont positifs ; un contrôle court S7/Android 8 rend aussi la 3D sans le plantage
antérieur. Cela attribue le défaut au pipeline de ressources, pas à une limite WebGL démontrée.

Les mesures sont bornées : le p95 du scénario de rebond A53 passe de 109,4 à 23,8 ms et les
transitions S23 contrôlées d'environ 16–17 s à 0,9 s. Cela ne prouve ni un gain GPU universel ni une
autonomie globale. Ne transformer aucune fenêtre courte en promesse produit.

### Démarrage carte (5.91.4)

La lecture `CacheStorage.match` par tuile se faisait sur le thread principal et coûtait jusqu'à
~2,9 s par tuile sur S23 (couverture > 10 s sur A53). Elle est déplacée dans le Web Worker : le
main thread ne lit plus le cache pour chaque tuile. La priorité des sources locales est conservée
(pack OPFS, hors ligne) ; sinon un repli local borné (8 s) rejoue une passe pack CDN/zone hors ligne
sur un miss couleur, puis fusionne les réponses (`tileResponseMerge.ts`). L'hydratation de l'UI
secondaire est différée après la première tuile (plafond 4 s), et la reprise REC attend
`suntrail:secondaryReady`. Mesures S23/A53 : tuile de `load-started` au mesh en ~60 ms (S23) et
~1,4 s (A53), sans long task ni lecture CacheStorage sur le thread principal. Livré en 5.91.4 / 917.

### Correctifs post-5.91.4 validés sur S23

Les matériaux du terrain sont mis en pool. Leurs shaders ne doivent jamais conserver une référence
directe vers `Tile.elevOffset` ou `Tile.colorOffset` : la réutilisation d'un matériau modifierait
alors le quadrant d'une autre tuile, avec trous ou dalles volantes intermittents. Les uniforms
visibles et de profondeur possèdent désormais leurs propres `Vector2`. Au changement de mode, une
tuile 3D est reconstruite à plat en 2D et toute tuile 2D encore en vol est retirée avant le retour 3D.

L'analyse solaire utilise l'altitude physique ; `RELIEF_EXAGGERATION` reste strictement visuel. Le
REC actif est vert fluo, l'archive terminée bleue et le guidage conserve la couleur choisie. Toutes
les traces ont des chevrons de direction, tandis que la double voie reste propre aux allers-retours.
Préparer peut être rouvert pendant le guidage pour appliquer une route modifiée, et les points sont
numérotés `1…n` sur la carte comme dans le panneau.

## Flags et monétisation

Les flags de release et les droits Pro sont séparés.

Expérimentation solaire M intégrée localement le 30 octobre 2026 :
`VITE_SOLAR_TERRAIN_ENVELOPE=1` active uniquement l'enveloppe de la sonde solaire
ponctuelle synchrone. Absence ou `0` conserve A ; aucune activation par URL ou
préférence persistée. Les deux modes passent 2 033 tests locaux, sans nouvelle
qualification appareil ou activation générale. Voir
[intégration opt-in](docs/research/SONDE_SOLAIRE_M_INTEGRATION_OPTIN_2026-10-30.md).

Valeurs de build dans `releaseFlags.ts` :

| Flag                 |  Défaut   |
| :------------------- | :-------: |
| `preparedRoutes`     |  activé   |
| `guidanceForeground` |  activé   |
| `routeReadiness`     |  activé   |
| `routeCorridor`      |  activé   |
| `nativeGuidance`     |  activé   |
| `accountSync`        | désactivé |
| `expertWorkbench`    | désactivé |

Contrat Free/Pro actuel :

- LOD 14 Free, LOD 18 Pro ;
- solaire du jour courant Free, calendrier Pro ;
- REC, nom, résumé, archives locales et guidage essentiel Free ;
- export fichier GPX et multi-affichage jusqu'à 10 calques Pro ;
- une zone manuelle et un corridor 1 km Free ; zones/corridors multiples Pro ;
- satellite, météo détaillée et inclinomètre Pro ;
- aucune suppression/simplification d'archive au downgrade.

Voir [docs/MONETIZATION.md](docs/MONETIZATION.md). Le compte/sync reste différé et hors du produit
courant, même si des pages ou dépendances de préparation existent. La replanification du
2026-09-08 n'engage plus de numéro pour ce lot.

## Sources et packs

`tileSources.ts` configure swisstopo (CH), IGN (FR), basemap.at (AT), BKG (DE), IGN España (ES)
et Kartverket (NO), avec OpenTopoMap/MapTiler/OSM en repli. L'Italie utilise le repli mondial.

Le catalogue embarqué `packCatalog.ts` de la source contient trois packs :

- `switzerland`, v6, 592 MB, LOD 8–14 ;
- `france_alps`, 515 MB, LOD 8–14 ;
- `austria`, 980 MB, LOD 8–14.

Les builds de publication chargent également `https://pub-80e58a345eb447ce9b918f2ad4348458.r2.dev/catalog.json`.
Le catalogue distant est comparé au fallback embarqué et un cache plus ancien ne peut pas le faire
reculer. La release 5.92.0 déjà distribuée ne contient pas encore cette configuration et reste à
vérifier/remplacer par une version corrigée. Toujours lire les métadonnées runtime avant de présenter
un pack comme disponible.

Pour construire un pack :

1. modifier `PACKS` dans `scripts/build-country-pack.ts` ;
2. contrôler le plan avec `npm run build-pack -- --pack <id> --plan` ;
3. lancer `npm run build-pack -- --pack <id> --maptiler-key <key>` ;
4. contrôler l'archive avec `npm run validate:pack -- --archive <pack> --cache-dir <cache>` ;
5. conserver l'élévation Terrain-RGB strictement sans perte ;
6. ne jamais confondre un pack construit/validé avec un pack publié dans le catalogue ;
7. demander une autorisation distincte avant tout upload R2 ;
8. mettre à jour le catalogue et les quatre locales seulement après validation.

Diagnostic Suisse : le v4 local à élévation WebP avec pertes produisait les pics 3D. Le v5 lossless
de 1,99 Go sert de référence ; le v6 réduit pèse 620 200 343 octets et son objet R2 a été vérifié
octet pour octet. Après publication de 5.92.0 en tests ouverts, le catalogue commun a été basculé
vers le v6 le 2026-09-29 ; le v3 reste à son ancienne URL. Le test UI d'un téléchargement CDN complet
reste à faire. Les archives de diagnostic locales sous `public/diagnostic/` ne doivent jamais entrer
dans un build de production ;
`check:capacitor-assets` le refuse par défaut. Voir `docs/SWITZERLAND_PACK_REDUCTION.md`.

### Correctif terrain 3D 5.92.2 — qualification du 30 septembre 2026

Le quadrillage du v6 et les taches sans pack sont analysés séparément. Deux défauts numériques
ont été reproduits : expansion d'altitude au plus proche avant différentiation, et quantification
de la verticale dans les normales compactes. Correctifs en worktree isolé, suite complète
1 979/1 979 et contrôle GLSL verts. L'APK diagnostic configuré a été installé sans effacer de
données ; La Beuchille/La Metz est contrôlé aux LOD17/18, midi/soir sans ombres et relief ×1/×2.
Le propriétaire confirme un rendu satisfaisant. Yverdon/Davos LOD14 lit l'élévation du petit pack
en mode hors connexion interne ; les bords hors échantillon restent incomplets.
Le format PMTiles et les hauteurs natives sont conservés. Aucun nouveau pack Suisse ni upload R2
n'est requis. Publication GitHub autorisée ; état de l'AAB à vérifier dans la CI. Voir
[le rapport avec preuves et risques](docs/TERRAIN_MOIRE_DIAGNOSTIC_2026-09-30.md).

## Architecture et documentation

Jalon clôturé localement : [v5.89 — évaluation cartographique](docs/plans/V5_89_MAP_ARCHITECTURE_EVALUATION.md).
La décision est de conserver Three.js/WebGL et de poursuivre les fonctions en 5.90+. La
publication d'un pack Suisse réduit reste séparée. Une future 6.0 correspondra à un saut d'expérience
démontré, avec ou sans WebGPU.

Ordre de lecture conseillé :

1. [docs/README.md](docs/README.md) ;
2. [docs/FEATURES.md](docs/FEATURES.md) ;
3. [docs/AI_ARCHITECTURE.md](docs/AI_ARCHITECTURE.md) ;
4. le document du domaine modifié ;
5. [TODO.md](TODO.md), [ROADMAP.md](ROADMAP.md) et [CHANGELOG.md](CHANGELOG.md) si la version ou
   la planification sont concernées.

Documents techniques principaux :

- rendu et batterie : [docs/AI_PERFORMANCE.md](docs/AI_PERFORMANCE.md) ;
- navigation et UI : [docs/AI_NAVIGATION_UX.md](docs/AI_NAVIGATION_UX.md) et
  [docs/AI_UI_STYLE_GUIDE.md](docs/AI_UI_STYLE_GUIDE.md) ;
- guidage : [docs/GUIDANCE_ANDROID.md](docs/GUIDANCE_ANDROID.md) et
  [docs/GUIDANCE_FOREGROUND.md](docs/GUIDANCE_FOREGROUND.md) ;
- traces : [docs/TRACK_STORAGE.md](docs/TRACK_STORAGE.md) ;
- readiness/offline : [docs/READINESS_OFFLINE.md](docs/READINESS_OFFLINE.md) ;
- Android : [docs/ANDROID_LINT.md](docs/ANDROID_LINT.md) ;
- publication : [docs/RELEASE.md](docs/RELEASE.md) ;
- débogage : [docs/AI_DEBUGGING.md](docs/AI_DEBUGGING.md).

`docs/archives/` est historique. Les plans et prompts versionnés décrivent leur propre lot et ne
doivent pas être généralisés à l'état actuel.

## Règles de travail

1. Inspecter `git status` et préserver toutes les modifications qui ne concernent pas la tâche.
2. Ne jamais supprimer une donnée utilisateur, un cache terrain ou une session native pour
   simplifier un test sans autorisation explicite.
3. Séparer preuve automatisée, mesure appareil, témoignage utilisateur et hypothèse.
4. Sur Windows, écrire en UTF-8 sans BOM ; éviter les commandes PowerShell qui réencodent les
   fichiers Android.
5. Après un changement de code : `npm run check`, `npm test`, puis les contrôles ciblés adaptés.
6. Après un changement de texte visible : modifier les quatre locales et lancer
   `npm run audit:i18n`.
7. Pour Android, `npm run cap:sync` reconstruit d'abord avec une base relative et contrôle les
   assets. Une sync ou un build n'autorise aucune installation/publication.

## Protocole de release

1. Vérifier le worktree, les versions npm/Android et le maximum Play réellement consommé.
2. Exécuter `npm run check`, `npm test`, le build, le budget bundle, l'audit i18n, les E2E adaptés,
   `cap:sync` et les contrôles Gradle requis.
3. Mettre à jour `CHANGELOG.md`, `TODO.md`, `ROADMAP.md` si nécessaire, `CLAUDE.md`, `GEMINI.md`,
   `README.md`/`docs/FEATURES.md` si la promesse change, ainsi que les versions npm/Android.
4. Faire valider sur appareil selon le risque et consigner précisément ce qui est prouvé.
5. S'arrêter avant chaque effet externe : commit, tag, push, release GitHub, upload Play et
   déploiement nécessitent chacun leur autorisation explicite.

## Calculs et précision

- distance : Haversine ;
- D+/D- : hystérésis 5 m ;
- lissage : moyenne mobile 5 points ;
- épaisseur GPX : adaptation exponentielle au zoom ;
- deep sleep : cadence très réduite après inactivité, avec réveil sur interaction/session.
