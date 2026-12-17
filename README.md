# SunTrail 3D

> Statut : actif — Dernière revue : 2026-12-17.

**Version source 5.92.2 · Android 920 · MIT avec Commons Clause**

SunTrail est une application de randonnée mobile-first qui combine cartographie 2D/3D, relief,
lumière solaire, préparation d'itinéraires, guidage et suivi GPS. Android est la plateforme terrain
principale ; la version Web permet aussi d'explorer, préparer et analyser un parcours.

> Ce fichier présente le produit et l'installation. L'état vérifié, les règles de travail et le
> protocole de release sont dans [AGENTS.md](AGENTS.md) ; la chronologie des versions est dans
> [CHANGELOG.md](CHANGELOG.md) ; les priorités ouvertes dans [TODO.md](TODO.md) et [ROADMAP.md](ROADMAP.md).

## Ce que fait l'application

Le parcours produit : **explorer → préparer → sauvegarder → vérifier → suivre → enregistrer**.

- **Explorer le terrain** : carte 2D ou relief 3D, gestes tactiles, recherche de lieux et de
  sommets, points d'intérêt, sentiers, pentes, bâtiments, végétation et hydrologie selon les
  données disponibles.
- **Comprendre la lumière** : ombres solaires sur le relief, timeline sur 24 h, sonde solaire,
  profil d'altitude et analyse de l'exposition d'un parcours.
- **Préparer une sortie** : points numérotés, calcul ORS avec repli OSRM, distance, dénivelé,
  durée, effort, difficulté et sauvegarde locale de l'itinéraire.
- **Retrouver ses parcours** : Bibliothèque unique pour les itinéraires à suivre et les activités
  enregistrées. Imports GPX et REC archivés localement avec leur géométrie complète.
- **Suivre une route** : progression, prochaine indication, distance restante, ETA, écart à la
  trace, alertes hors trace et arrivée. Sur Android, un service natif maintient le guidage avec
  notification lorsque l'écran est éteint ou l'interface fermée.
- **Enregistrer un REC** : GPS Android dans un processus séparé, modes REC seul, guidage seul ou
  combiné, pause/reprise avec durée active, récupération après interruption et récapitulatif.
- **Vérifier avant de partir** : rapport readiness en cinq sections, zones hors ligne manuelles,
  corridors de route et packs pays PMTiles.
- **Conditions et sécurité** : météo Open-Meteo avec particules pluie/neige, alertes, SOS.

L'inventaire exhaustif des fonctions actives est dans [docs/FEATURES.md](docs/FEATURES.md).

## Android et Web

- **Android** (Capacitor 8, minSdk 24, cible SDK 36) : guidage et REC natifs dans le processus
  `:tracking` (Java/Room v2), notification persistante, reprise après destruction de la WebView,
  export GPX dans Téléchargements.
- **Web** (PWA Workbox) : mêmes calculs essentiels de carte, préparation et analyse ; guidage
  TypeScript tant que la page reste active ; pas de suivi en arrière-plan ni de notification native.
- Aucune instruction vocale ni aucun recalcul automatique de route pendant le guidage.
- Aucun compte obligatoire. Le compte et la synchronisation PC–Android sont différés.

## Free et Pro

- **Free** : carte jusqu'au LOD 14, solaire du jour courant, préparation jusqu'à 25 km, REC et
  guidage essentiels, archives locales illimitées, une zone manuelle, un corridor de 1 km, une
  trace affichée à la fois.
- **Pro** (RevenueCat) : LOD 18, calendrier solaire, préparation jusqu'à 500 km, export fichier
  GPX, multi-affichage jusqu'à 10 calques, zones et corridors multiples (0,5/1/2 km), satellite,
  météo détaillée et inclinomètre.
- Un downgrade ne supprime ni ne simplifie aucune archive. Détail : [docs/MONETIZATION.md](docs/MONETIZATION.md).

## Cartographie et couverture

- Sources par pays : swisstopo (CH), IGN (FR), basemap.at (AT), BKG (DE), IGN España (ES),
  Kartverket (NO), avec OpenTopoMap/MapTiler/OSM en repli ; l'Italie utilise le repli mondial.
- Packs pays hors ligne (PMTiles dans OPFS) : Suisse v6 (592 Mo), Alpes françaises v2 (515 Mo),
  Autriche (980 Mo). Le catalogue public R2 fait foi au moment du téléchargement.
- La précision, le niveau de détail et la disponibilité des bâtiments, sentiers ou données
  satellite varient selon le pays, la source, la connexion et les données téléchargées.
- « Hors ligne » signifie que les ressources ont été téléchargées et relues avec succès ; une bbox
  ou un pack listé ne prouve pas la couverture.

## Architecture

- Three.js 0.184 et WebGL pour le rendu cartographique
- TypeScript 6 en mode strict, Vite 8 et PWA Workbox
- Capacitor 8 et service Android Java/Room pour REC et guidage natifs
- IndexedDB pour les itinéraires, traces et manifestes de corridors
- CacheStorage et OPFS/PMTiles pour les données cartographiques locales
- RevenueCat pour les droits Pro
- Vitest et Playwright pour les tests

Le dépôt est multi-page : `index.html` est la vitrine, `app.html` l'application, et les pages de
connexion/achat restent présentes comme infrastructure désactivée tant que le compte et la liaison
Web ne sont pas remis en service.

## Installation locale

Prérequis : Node.js compatible avec les dépendances verrouillées dans `package-lock.json`.

```bash
npm ci
Copy-Item .env.example .env
npm run dev
```

`VITE_MAPTILER_KEY` améliore la couverture cartographique. Les clés RevenueCat sont nécessaires
pour tester les achats ; les variables Supabase ne concernent que l'infrastructure de compte
actuellement désactivée.

Commandes principales :

```bash
npm run check            # TypeScript, format, lint et check:docs
npm test                 # tests unitaires et d'intégration
npm run test:e2e:smoke   # parcours Chromium essentiels
npm run build            # build Web
npm run cap:sync         # build Capacitor, contrôle des assets et sync Android
```

`npm run deploy` prépare et synchronise les assets Android ; cette commande ne publie rien sur
Google Play. Le workflow de version et de publication est décrit dans
[docs/RELEASE.md](docs/RELEASE.md).

## Documentation

L'index des documents actifs, des rapports et des archives est dans [docs/README.md](docs/README.md).
Pour contribuer, commencer par [AGENTS.md](AGENTS.md), qui contient l'état vérifié, les règles de
travail et la carte des documents. `CLAUDE.md` et `GEMINI.md` y renvoient.

## Licence

Le code est distribué sous licence MIT avec Commons Clause : lecture, étude, modification et
distribution non commerciale sont permises ; la vente du logiciel ou d'un service dont la valeur
provient substantiellement de SunTrail ne l'est pas. Voir [LICENSE](LICENSE).
