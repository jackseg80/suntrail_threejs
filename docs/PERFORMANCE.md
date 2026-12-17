# SunTrail — Performance, budgets et constantes

> Statut : actif — Dernière revue : 2026-12-17. Source `5.92.2` / Android `920`.
> Décrit les budgets et constantes du code actuel. Les chiffres de mesure sont datés et
> n'autorisent aucune généralisation : méthode et limites dans
> [docs/reports/TERRAIN_MOIRE_DIAGNOSTIC_2026-09-30.md](reports/TERRAIN_MOIRE_DIAGNOSTIC_2026-09-30.md)
> et [docs/research/README.md](research/README.md).

## Repères mesurés (datés, bornés)

| Mesure | Avant | Après | Contexte et limite |
| :--- | ---: | ---: | :--- |
| Médiane de première soumission 2D | 1 074,4 ms | 253,6 ms | A53 Équilibré, 5.89, relief retiré du chemin critique. |
| p95 de soumission, rebond de suivi 3D | 109,4 ms | 23,8 ms | A53, 5.88, scénario immobile sans route/REC/Guidance. |
| Première tuile au démarrage carte | — | ~60 ms S23 / ~1,4 s A53 | 5.91.4, méthode dans le protocole mobile. |
| Couverture visuelle 17→15 avec cache | 16,3–17,0 s | 0,89 s | S23, 5.88, disponibilité visuelle avec cache, pas un gain FPS/GPU. |
| Zoom avant 2D, continuité des fonds | perte du fond sous retard | fond conservé | A53, 5.92.2 local, sous retard contrôlé ; pas de gain FPS revendiqué. |

Ces mesures ne remplacent ni un test terrain long ni une mesure d'autonomie (voir
[TODO.md](../TODO.md) et [PROTOCOL_TEST_PERF_MOBILE.md](PROTOCOL_TEST_PERF_MOBILE.md)). Les
syntheses et limites sont dans [docs/research/](research/README.md) ; les rapports datés dans
[docs/reports/](reports/README.md).

## Budgets et constantes du code

### Rendu, tuiles et terrain

| Élément | Valeur actuelle | Fichier |
| :--- | :--- | :--- |
| Budget de construction de meshes par frame | 10 ms (`BUILD_BUDGET_MS`) | `terrain/tileQueue.ts` |
| Intervalle de tri de la file | 200 ms (`SORT_INTERVAL_MS`) | `terrain/tileQueue.ts` |
| Timeout d'une tâche de chargement tuile | 30 s | `terrain/tileQueue.ts` |
| Timeout du repli local couleur | 8 s (`LOCAL_FALLBACK_TIMEOUT_MS`) | `terrain/Tile.ts` |
| Fondu des tuiles fantômes | 800 ms mobile ≤768 px, 2 000 ms sinon | `terrain/Tile.ts` |
| Zoom maximal Terrain-RGB | 14 (`MAX_RGB_ZOOM`) | `terrain/Tile.ts` |
| Zoom natif maximal des tuiles | 18 | `terrain/Tile.ts` |
| Plafond de détail Free | LOD 14 effectif en rendu (`lod_high` Pro pour 18) | `scene.ts`, `featureFlags.ts` |
| Inclinaison caméra | 0 à LOD ≤10, 0,4 à LOD 18, réduite de moitié au plus selon la hauteur relative au-dessus de 14 | `cameraTilt.ts` |
| Exposition terrain | Ne pas confondre altitude physique et exagération visuelle | `terrain.ts` |

### Cache des tuiles (`tileCache.ts`)

Plafonds d'entrées inactives ; les tuiles visibles et en chargement restent épinglées :

| Preset | Mobile | Desktop |
| :--- | ---: | ---: |
| `eco` | 80 | 80 |
| `balanced` | 120 | 400 |
| `performance` | 120 | 500 |
| `ultra` | 160 | 800 |

Travail de préchargement en arrière-plan sur mobile : 8 (`eco`), 20 (`balanced`), 24
(`performance`), 32 (`ultra`) ; sur desktop le budget suit la capacité du cache. La purge de
`pixelData` conserve les parents du LOD courant et applique les budgets 10+5 (`eco`/`balanced`),
30+15 (`performance`), 50+25 (`ultra`). Les compteurs `getTileCacheStats()` sont diagnostiques ;
un bitmap natif n'est jamais fermé par l'éviction (`tileCache.ts`).

### Caches persistants et réseau

| Élément | Valeur | Fichier |
| :--- | :--- | :--- |
| Cache navigation | `suntrail-tiles-v30` (`CACHE_NAME`) | `tileLoader.ts` |
| Cache hors ligne | `suntrail-offline-zones` (`OFFLINE_CACHE_NAME`) | `tileLoader.ts` |
| Timeout requête tuile | 10 s | `tileLoader.ts` |
| Timeout météo | 10 s | `weather.ts` |
| Intervalle minimal météo | 15 s (`MIN_FETCH_INTERVAL`) | `weather.ts` |
| Particules météo | 15 000 points (`MAX_PARTICLES`, boîte 15 000) | `weather.ts` |
| Recentrage origin shift | seuil 35 km, garde de 5 s | `scene.ts` |
| Deep sleep | 30 s d'inactivité (`idleTime > 30000`) | `scene.ts` |
| Repli tuile non local | couche locale CacheStorage/OPFS/CDN, 8 s d'abort | `terrain/Tile.ts` |

### Presets (`state.ts`)

Valeurs par défaut actuelles (adaptées par l'appareil au démarrage) :

| Paramètre | Éco | Équilibré | Performance | Ultra |
| :--- | ---: | ---: | ---: | ---: |
| `PIXEL_RATIO_LIMIT` | 1,0 | 1,2 | 1,5 | DPR réel |
| `RANGE` | 3 | 5 | 6 | 12 |
| `SHADOW_RES` | 128 | 512 | 1 024 | 4 096 |
| `VEGETATION_DENSITY` | 0 | 1 500 | 5 000 | 8 000 |
| `BUILDING_LIMIT` | 0 | 40 | 80 | 250 |
| `WEATHER_DENSITY` | 0 | 1 000 | 5 000 | 15 000 |
| `LOAD_DELAY_FACTOR` | 2,0 | 1,2 | 0,5 | 0,2 |

Le budget bundle est vérifié par `npm run build && npm run check:bundle` (application
≤ 300 KiB, tiers contraints ≤ 800 KiB, précache PWA ≤ 2,5 MiB).

### GPS, statistiques et interaction

| Élément | Valeur | Fichier |
| :--- | :--- | :--- |
| Hystérésis D+/D− | 5 m par défaut | `geoStats.ts` |
| Lissage d'altitude | moyenne mobile 5 points | `gpsDeduplication.ts` |
| Déduplication GPS | 2,5 m minimum, saut altitude >200 m rejeté, vitesse >600 km/h rejetée | `gpsDeduplication.ts` |
| Appui long carte | 500 ms (`LONG_PRESS_MS`) | `touchControls.ts` |
| Masquage automatique UI | 10 s d'inactivité | `ui/autoHide.ts` |
| Zone hors ligne | 500 tuiles avertissement, 1 000 fort, blocage à 2 000 ; estimation 80 Ko/tuile | `ZoneSelector.ts` |
| Seuils du matcher | Voir [GUIDANCE_ANDROID.md](GUIDANCE_ANDROID.md) et [GUIDANCE_FOREGROUND.md](GUIDANCE_FOREGROUND.md) | `guidance/` |

## Processus de démarrage

- La première tuile terrain construite ferme l'overlay de chargement ; la barre de progression
  reste active jusqu'au lot initial.
- Le SDK RevenueCat Web est isolé dans un chunk dynamique hors préchargement et précache PWA.
- Le nettoyage des anciens caches de tuiles s'exécute en arrière-plan ; l'ouverture des caches
  courants reste sur le chemin critique.
- La résolution des tuiles s'appuie sur le Web Worker (cache puis réseau) ; un échec réseau peut
  rejouer une passe locale bornée (zone, OPFS, CDN).
- Les interfaces secondaires et la récupération REC sont hydratées après la première tuile à
  l'inactivité (plafond 4 s).

## Flux de données (résumé)

- **Couleur** : LOD ≤ 10 → OpenTopoMap ; au-delà, source du pays (`tileSources.ts` : SwissTopo,
  IGN FR, basemap.at, BKG, IGN España, Kartverket), sinon repli OpenTopoMap / MapTiler Outdoor /
  OSM. L'Italie utilise le repli mondial.
- **Élévation** : Terrain-RGB MapTiler, zoom source plafonné à 14, décodage
  `-10000 + ((r×65536 + g×256 + b)×0,1)`. Relief absent → inconnu, jamais assimilé à une altitude
  zéro dans les calculs de suivi.
- **Sentiers** : overlay SwissTopo ou Waymarked Trails selon la source disponible.
- **Packs pays** : PMTiles dans OPFS, LOD 8–14, validés avant installation ; couverture réelle
  mesurée par lecture des blobs (voir [READINESS_OFFLINE.md](READINESS_OFFLINE.md)).
