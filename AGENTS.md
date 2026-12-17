# SunTrail — Guide de développement

> Statut : actif — Dernière revue : 2026-12-17. Version source : `5.92.2` / Android `920`.
>
> Point d'entrée unique pour les agents IA et les contributeurs.

Les autres fichiers d'entrée (`CLAUDE.md`, `GEMINI.md`) importent ce guide. Ce document décrit
l'état présent et les règles ; la chronologie des versions est dans [CHANGELOG.md](CHANGELOG.md).

## État vérifié au 2026-12-17

- **Version source** : `package.json` `5.92.2` ; Android `versionName 5.92.2`, `versionCode 920`,
  minSdk 24, compile/target SDK 36. La ligne d'en-tête est contrôlée par `check:docs` contre
  `package.json` et `android/app/build.gradle`.
- **Release et dépôt** : le tag `v5.92.2` (`986886f1`, 2026-09-30) est la dernière release publiée ;
  `HEAD` le dépasse de commits de recherche et de preuves (sonde solaire) sans changement de
  version. Ne pas déduire le contenu du worktree du seul tag : vérifier `git describe --tags
  --always` et `package.json`. Preuves CI/AAB de la release : GitHub Releases et
  [CHANGELOG.md](CHANGELOG.md) ; l'envoi Play reste une action manuelle du propriétaire, hors dépôt.
- **Catalogue des packs** : le catalogue public (`catalog.json` sur R2) annonce la Suisse v6 (592 Mo)
  depuis le 2026-09-29 ; le fallback embarqué et la migration de cache sont alignés depuis 5.92.1.
- **Sonde solaire M** : intégration locale du 2026-10-30 derrière `VITE_SOLAR_TERRAIN_ENVELOPE=1`
  (opt-in de build uniquement, absence ou `0` = mode A). Non activée par défaut, aucune
  qualification appareil. Voir
  [intégration opt-in](docs/research/sonde-solaire/SONDE_SOLAIRE_M_INTEGRATION_OPTIN_2026-10-30.md).
- **Expérimentation CesiumJS** : arrêtée à un palier non concluant, aucune migration ni v6 engagée.
- **Travail ouvert** : [TODO.md](TODO.md) ; cap produit et séquence : [ROADMAP.md](ROADMAP.md).

Aucun commit, tag, push, release, upload Play, déploiement ou installation sur appareil n'est
implicite. Chacune de ces actions demande une autorisation explicite distincte. Une validation
locale n'autorise jamais une publication.

## Produit actuel

SunTrail est une application de randonnée mobile-first fondée sur Three.js/WebGL et Capacitor.
Android est la plateforme terrain principale ; le Web sert aussi à explorer, préparer et analyser.
Aucun compte n'est requis dans la version actuelle.

Parcours produit : **explorer → préparer → sauvegarder → vérifier → suivre → enregistrer**.

### Fonctions actives

- carte 2D/3D, LOD 5 à 18, sources par pays et replis mondiaux ;
- relief, pentes, hydrologie, végétation, bâtiments, POI et sentiers selon les données disponibles ;
- ombres solaires, timeline, sonde et analyse de l'exposition d'un parcours ;
- météo Open-Meteo et particules pluie/neige ;
- planification ORS avec repli OSRM, waypoints, profil, effort, difficulté et durée ;
- `PreparedRouteV1` / `RouteRepository` pour les itinéraires locaux ;
- `StoredTrackV1` / `TrackRepository` pour les imports et REC pleine fidélité ;
- Bibliothèque unique « Mes parcours » et Sortie contextuelle ;
- guidage TypeScript sur le Web et service natif Java/Room sur Android ;
- REC, guidage ou mode combiné dans le processus Android `:tracking` ;
- readiness en cinq sections, zones hors ligne, corridors de route et packs PMTiles ;
- français, anglais, allemand et italien.

L'inventaire exhaustif est [docs/FEATURES.md](docs/FEATURES.md). Ne pas confondre avec
`docs/archives/` (documents figés, par exemple l'ancien `FEATURES.md` de la 5.53.2).

### Navigation visible

Cinq destinations : Explorer, Préparer, Sortie, Bibliothèque et Plus. `data-tab="track"` reste
l'adaptateur historique de Sortie ; Bibliothèque ouvre le même `TrackSheet` en vue catalogue.
Préparer possède un brouillon nommé et des points numérotés `1…n`. Détails et contrats d'interface :
[docs/NAVIGATION_UX.md](docs/NAVIGATION_UX.md).

### Guidage et REC

- `guidanceForeground=true` active le moteur et l'interface essentiels.
- `nativeGuidance=true` est le défaut Android : matcher Java, Room v2, notification, écran éteint et
  reprise après destruction de la WebView ou du processus principal.
- Hors Android, le moteur TypeScript dépend du maintien de la page active par le navigateur.
- REC et Guidance sont indépendants mais partagent une seule source GPS native en mode combiné.
- Aucune instruction vocale ni aucun recalcul réseau automatique n'est livré.

### Stockage

| Donnée | Support |
| :--- | :--- |
| Réglages et petits états | `localStorage` / Capacitor Preferences |
| Itinéraires préparés | IndexedDB `suntrail-prepared-routes` |
| Traces REC/import | IndexedDB `suntrail-tracks` (chunks atomiques) |
| Session terrain Android | Room v2 dans `:tracking` |
| Corridors | IndexedDB `suntrail-route-corridors` + CacheStorage |
| Packs pays | OPFS / PMTiles |
| Shell PWA | Service Worker Workbox (distinct des cartes et données utilisateur) |

L'historique legacy de cinq traces `localStorage` est une source de migration copy-first en lecture
seule ; ce n'est plus la capacité de la Bibliothèque.

### Hors ligne et readiness

Le rapport avant départ conserve cinq sections indépendantes (route, lumière, offline, conditions,
appareil), sans score global ; une information absente reste `unknown`. Le corridor Free est
remplaçable et large de 1 km ; Pro peut en conserver plusieurs et choisir 0,5/1/2 km. Une zone
manuelle Free et un corridor Free sont deux objets distincts. Aucun téléchargement automatique n'est
lancé sur réseau mobile. « Installé » ou une bbox ne prouvent pas la couverture : la lecture locale
réelle fait foi.

### Flags et monétisation

Les flags de release (`src/modules/releaseFlags.ts`) sont séparés des droits Pro (`featureFlags.ts`,
`isProActive()`).

| Flag | Défaut |
| :--- | :---: |
| `preparedRoutes` | activé |
| `guidanceForeground` | activé |
| `routeReadiness` | activé |
| `routeCorridor` | activé |
| `nativeGuidance` | activé |
| `accountSync` | désactivé |
| `expertWorkbench` | désactivé |

Contrat Free/Pro actuel :

- LOD 14 Free, LOD 18 Pro ;
- solaire du jour courant Free, calendrier Pro ;
- REC, nom, résumé, archives locales et guidage essentiel Free ;
- export fichier GPX et multi-affichage jusqu'à 10 calques Pro ;
- une zone manuelle et un corridor 1 km Free ; zones/corridors multiples Pro ;
- satellite, météo détaillée et inclinomètre Pro ;
- aucune suppression ni simplification d'archive au downgrade.

Voir [docs/MONETIZATION.md](docs/MONETIZATION.md). Le compte et la synchronisation restent différés
et hors du produit courant.

### Sources et packs

`src/modules/tileSources.ts` configure swisstopo (CH), IGN (FR), basemap.at (AT), BKG (DE),
IGN España (ES) et Kartverket (NO), avec OpenTopoMap/MapTiler/OSM en repli. L'Italie utilise le
repli mondial.

`src/modules/packCatalog.ts` embarque trois packs, tous en LOD 8–14 :

- `switzerland`, v6, 592 Mo ;
- `france_alps`, v2, 515 Mo ;
- `austria`, 980 Mo.

Les builds de publication chargent aussi
`https://pub-80e58a345eb447ce9b918f2ad4348458.r2.dev/catalog.json` (`VITE_PACKS_CATALOG_URL`).
Le catalogue distant est comparé au fallback embarqué et un cache plus ancien ne peut pas le faire
reculer. Toujours lire les métadonnées runtime avant de présenter un pack comme disponible.

Construire un pack :

1. modifier `PACKS` dans `scripts/build-country-pack.ts` ;
2. contrôler le plan avec `npm run build-pack -- --pack <id> --plan` ;
3. lancer `npm run build-pack -- --pack <id> --maptiler-key <key>` ;
4. contrôler l'archive avec `npm run validate:pack -- --archive <pack> --cache-dir <cache>` ;
5. conserver l'élévation Terrain-RGB strictement sans perte ;
6. ne jamais confondre pack construit/validé et pack publié dans le catalogue ;
7. demander une autorisation distincte avant tout upload R2 ;
8. mettre à jour catalogue et quatre locales seulement après validation.

Les archives de diagnostic locales sous `public/diagnostic/` ne doivent jamais entrer dans un build
de production ; `check:capacitor-assets` le refuse par défaut. Voir le rapport
[docs/reports/SWITZERLAND_PACK_REDUCTION.md](docs/reports/SWITZERLAND_PACK_REDUCTION.md) et
[docs/reports/TERRAIN_MOIRE_DIAGNOSTIC_2026-09-30.md](docs/reports/TERRAIN_MOIRE_DIAGNOSTIC_2026-09-30.md).

### Performance (repères)

Mesures bornées, à ne pas transformer en promesses universelles : la médiane de première soumission
2D A53 passe de 1 074,4 à 253,6 ms en 5.89 ; le p95 du scénario de rebond A53 passe de 109,4 à
23,8 ms ; le démarrage carte 5.91.4 ramène la première tuile à ~60 ms sur S23 et ~1,4 s sur A53.
Constantes, budgets et méthode : [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

## Carte des documents

| Sujet | Document |
| :--- | :--- |
| Index de toute la documentation | [docs/README.md](docs/README.md) |
| Fonctionnalités actuelles | [docs/FEATURES.md](docs/FEATURES.md) |
| Architecture, services, événements, état | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Navigation et contrats d'interface | [docs/NAVIGATION_UX.md](docs/NAVIGATION_UX.md) |
| Style UI, accessibilité, responsive | [docs/UI_STYLE_GUIDE.md](docs/UI_STYLE_GUIDE.md) |
| Rendu, budgets, cache et mesures | [docs/PERFORMANCE.md](docs/PERFORMANCE.md) |
| Débogage et diagnostic | [docs/DEBUGGING.md](docs/DEBUGGING.md) |
| Monétisation Free/Pro | [docs/MONETIZATION.md](docs/MONETIZATION.md) |
| Traces et stockage | [docs/TRACK_STORAGE.md](docs/TRACK_STORAGE.md) |
| Guidage Android natif | [docs/GUIDANCE_ANDROID.md](docs/GUIDANCE_ANDROID.md) |
| Guidage Web / repli | [docs/GUIDANCE_FOREGROUND.md](docs/GUIDANCE_FOREGROUND.md) |
| Readiness et hors ligne | [docs/READINESS_OFFLINE.md](docs/READINESS_OFFLINE.md) |
| Android (edge-to-edge, R8) | [docs/ANDROID_LINT.md](docs/ANDROID_LINT.md) |
| Publication et versions | [docs/RELEASE.md](docs/RELEASE.md) |
| Fiche Store | [docs/STORE_LISTING.md](docs/STORE_LISTING.md) |
| Protocoles de test | [docs/protocols/PROTOCOL_TEST_RAPIDE.md](docs/protocols/PROTOCOL_TEST_RAPIDE.md), [docs/protocols/PROTOCOL_TEST_COMPLET.md](docs/protocols/PROTOCOL_TEST_COMPLET.md), [docs/PROTOCOL_TEST_PERF_MOBILE.md](docs/PROTOCOL_TEST_PERF_MOBILE.md) |
| Rapports datés (figés) | [docs/reports/](docs/reports/) |
| Expériences et veille (figées) | [docs/research/README.md](docs/research/README.md) |
| Archives historiques (figées) | [docs/archives/](docs/archives/) |

`docs/archives/`, `docs/reports/` et `docs/research/` sont **figés** : ils ne décrivent pas l'état
courant et ne doivent pas être utilisés comme consigne. Un plan terminé est déplacé dans
`docs/archives/plans/` ; `docs/plans/` ne contient que les plans en cours.

## Routage par tâche

| Si tu touches… | À lire avant | Contrôles spécifiques |
| :--- | :--- | :--- |
| texte visible, écrans, UI | [NAVIGATION_UX.md](docs/NAVIGATION_UX.md), [UI_STYLE_GUIDE.md](docs/UI_STYLE_GUIDE.md) | quatre locales + `npm run audit:i18n` |
| carte, rendu, tuiles, cache | [PERFORMANCE.md](docs/PERFORMANCE.md), [ARCHITECTURE.md](docs/ARCHITECTURE.md) | `npm test`, budget bundle ; ne pas généraliser une mesure |
| stockage, traces, itinéraires | [TRACK_STORAGE.md](docs/TRACK_STORAGE.md), [READINESS_OFFLINE.md](docs/READINESS_OFFLINE.md) | préserver les données existantes |
| guidage Android, REC natif | [GUIDANCE_ANDROID.md](docs/GUIDANCE_ANDROID.md), [ANDROID_LINT.md](docs/ANDROID_LINT.md) | `npm run cap:sync`, contrôles Gradle |
| readiness, hors ligne, corridors | [READINESS_OFFLINE.md](docs/READINESS_OFFLINE.md) | tests ciblés, lecture locale réelle |
| monétisation, flags | [MONETIZATION.md](docs/MONETIZATION.md), `releaseFlags.ts` | distinguer flag de release et droit Pro |
| packs, catalogue | [READINESS_OFFLINE.md](docs/READINESS_OFFLINE.md), section « Sources et packs » | `build-pack` / `validate:pack`, accord distinct pour R2 |
| documentation | [docs/README.md](docs/README.md) | `npm run check:docs` |
| release, publication | [RELEASE.md](docs/RELEASE.md) | protocole complet, autorisations distinctes |

## Commandes utiles

| Besoin | Commande |
| :--- | :--- |
| Vérification complète (TS, Prettier, ESLint, docs) | `npm run check` |
| Suite unitaire complète | `npm test` |
| Un seul fichier de test | `npx vitest run <fichier>` |
| Build web puis budget bundle | `npm run build && npm run check:bundle` |
| Audit i18n | `npm run audit:i18n` |
| Sync Android et contrôle des assets | `npm run cap:sync` |
| E2E smoke Chromium | `npm run test:e2e:smoke` |

`npm run check` inclut `npm run check:docs`. Un test dépendant du timing (ex.
`recordingService.test.ts`) peut expirer sous charge : relancer le fichier isolé avant de conclure à
une régression. Aucune commande ci-dessus n'autorise une installation, un upload ou une publication.

## Règles de travail

1. Inspecter `git status` et préserver toutes les modifications qui ne concernent pas la tâche.
2. Ne jamais supprimer une donnée utilisateur, un cache terrain ou une session native pour
   simplifier un test sans autorisation explicite.
3. Séparer preuve automatisée, mesure appareil, témoignage utilisateur et hypothèse.
4. Sur Windows, écrire en UTF-8 sans BOM et laisser les fins de ligne LF dans `src/`
   (`.gitattributes` les impose ; Prettier échoue sur CRLF) ; éviter les commandes PowerShell qui
   réencodent les fichiers Android.
5. Après un changement de code : `npm run check`, `npm test`, puis les contrôles ciblés adaptés.
6. Après un changement de texte visible : modifier les quatre locales (`src/i18n/locales/`) et
   lancer `npm run audit:i18n`.
7. Pour Android, `npm run cap:sync` reconstruit d'abord avec une base relative et contrôle les
   assets. Une synchronisation ou un build n'autorise aucune installation ni publication.
8. Toute modification documentaire suit la règle de cycle de vie de
   [docs/README.md](docs/README.md) et passe `npm run check:docs`.
9. Ne jamais committer, afficher ni téléverser `.env`, keystores, `keystore.properties` ou secrets ;
   ils sont ignorés par git.

## Protocole de release

Le détail opérationnel est dans [docs/RELEASE.md](docs/RELEASE.md). En résumé :

1. vérifier le worktree, les versions npm/Android et le maximum Play réellement consommé ;
2. exécuter `npm run check`, `npm test`, le build, le budget bundle, l'audit i18n, les E2E adaptés,
   `cap:sync` et les contrôles Gradle requis ;
3. mettre à jour `CHANGELOG.md`, `TODO.md`, `ROADMAP.md` si nécessaire, ce guide, `README.md` et
   `docs/FEATURES.md` si la promesse change, ainsi que les versions npm/Android ;
4. faire valider sur appareil selon le risque et consigner précisément ce qui est prouvé ;
5. s'arrêter avant chaque effet externe : commit, tag, push, release GitHub, upload Play et
   déploiement nécessitent chacun leur autorisation explicite.

## Calculs et précision

- distance : Haversine ;
- D+/D− : hystérésis 5 m ;
- lissage : moyenne mobile 5 points ;
- épaisseur GPX : adaptation exponentielle au zoom ;
- deep sleep : cadence très réduite après inactivité, avec réveil sur interaction ou session.

## Compte rendu

Terminer chaque tâche par : fichiers modifiés, commandes exécutées et leurs résultats, éléments non
vérifiés (notamment sur appareil) et actions externes non effectuées. Ne jamais présenter une
validation locale comme une publication.
