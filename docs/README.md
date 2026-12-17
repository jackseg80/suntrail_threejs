# Documentation SunTrail

> Statut : actif — Dernière revue : 2026-12-17. Source `5.92.2` / Android `920`.
> Index de la documentation active. Il sépare les références qui décrivent le produit actuel des
> documents datés ou figés.

## Commencer ici

1. [README du projet](../README.md) : présentation, plateformes, installation et limites.
2. [Guide de développement](../AGENTS.md) : état vérifié, règles de travail, carte des docs.
3. [Fonctionnalités actuelles](FEATURES.md) : inventaire canonique.
4. [Architecture](ARCHITECTURE.md) : services, événements, état et stockages.
5. [Navigation et UX](NAVIGATION_UX.md) : Explorer, Préparer, Sortie, Bibliothèque et Plus.

## Références actives

| Domaine                | Document                                               | Rôle                                                         |
| :--------------------- | :----------------------------------------------------- | :----------------------------------------------------------- |
| Fonctionnalités        | [FEATURES.md](FEATURES.md)                             | Ce qui existe, où, pour qui et avec quelles limites.         |
| Architecture           | [ARCHITECTURE.md](ARCHITECTURE.md)                     | Modules, flux, événements et persistance.                    |
| Rendu/performance      | [PERFORMANCE.md](PERFORMANCE.md)                       | Constantes, budgets, cache, rendu et mesures.                |
| Navigation/UX          | [NAVIGATION_UX.md](NAVIGATION_UX.md)                   | Contrats d'interaction et responsabilités des écrans.        |
| UI                     | [UI_STYLE_GUIDE.md](UI_STYLE_GUIDE.md)                 | Composants, accessibilité et responsive.                     |
| Débogage               | [DEBUGGING.md](DEBUGGING.md)                           | Diagnostic des symptômes et outils de développement.         |
| Monétisation           | [MONETIZATION.md](MONETIZATION.md)                     | Matrice Free/Pro et décisions commerciales.                  |
| Traces                 | [TRACK_STORAGE.md](TRACK_STORAGE.md)                   | Archives REC/import pleine fidélité et migration legacy.     |
| Guidage Android        | [GUIDANCE_ANDROID.md](GUIDANCE_ANDROID.md)             | Service natif, Room, notification et reprise.                |
| Guidage Web / repli    | [GUIDANCE_FOREGROUND.md](GUIDANCE_FOREGROUND.md)       | Moteur TypeScript hors Android ou si le natif est coupé.     |
| Préparation hors ligne | [READINESS_OFFLINE.md](READINESS_OFFLINE.md)           | Rapport avant départ, corridor et responsabilités de cache.  |
| Android                | [ANDROID_LINT.md](ANDROID_LINT.md)                     | Edge-to-edge, R8 et avertissements connus.                   |
| Publication            | [RELEASE.md](RELEASE.md)                               | Préflight, versions, AAB et actions externes.                |
| Fiche Store            | [STORE_LISTING.md](STORE_LISTING.md)                   | Texte marketing multilingue aligné sur les capacités.        |
| Protocole rapide       | [protocols/PROTOCOL_TEST_RAPIDE.md](protocols/PROTOCOL_TEST_RAPIDE.md) | Contrôle fonctionnel court.               |
| Protocole complet      | [protocols/PROTOCOL_TEST_COMPLET.md](protocols/PROTOCOL_TEST_COMPLET.md) | Contrôle fonctionnel/terrain étendu.      |
| Performance mobile     | [PROTOCOL_TEST_PERF_MOBILE.md](PROTOCOL_TEST_PERF_MOBILE.md) | Mesures A53/S23 reproductibles.                        |

Les priorités ouvertes sont dans [TODO.md](../TODO.md) et la séquence produit dans
[ROADMAP.md](../ROADMAP.md) ; la chronologie des versions dans [CHANGELOG.md](../CHANGELOG.md).

## Plans en cours

[plans/README.md](plans/README.md) recense les deux seuls plans encore conservés hors archives :
l'évaluation CesiumJS (arrêtée) et l'expérimentation d'optimisation mémoire (en évaluation). Ils
ne remplacent ni [TODO.md](../TODO.md) ni [ROADMAP.md](../ROADMAP.md).

## Documents datés ou figés

Ces dossiers ne décrivent **pas** l'état courant et ne servent jamais de consigne :

- **[reports/](reports/)** — rapports datés conservés comme preuves : réduction du pack Suisse,
  diagnostic du moiré terrain 3D, audit des dépendances (2026-08-03), plongée technique historique.
- **[research/](research/README.md)** — synthèses d'expériences et de veille, indexées par thème.
  Les preuves volumineuses sont hors dépôt (historique git uniquement).
- **[archives/](archives/)** — documents volontairement figés : anciennes fonctionnalités, plans et
  prompts terminés, historique des `versionCode`, anciennes roadmaps et TODO.

## Règle de cycle de vie

- Un document **actif** décrit uniquement l'état présent : pas de récit de lot ni d'historique de
  session. Le détail daté va dans `reports/`, le récit chronologique dans `CHANGELOG.md`.
- Chaque document actif porte un en-tête `> Statut : actif — Dernière revue : AAAA-MM-JJ`.
- Lorsqu'une fonction change : mettre à jour `FEATURES.md`, le document du domaine concerné, les
  quatre locales si le texte est visible, et `README.md` si la promesse utilisateur change.
- Une release ne modifie que `CHANGELOG.md`, l'en-tête de version d'`AGENTS.md`, le document du
  domaine touché et les versions npm/Android (`TODO.md`, `ROADMAP.md`, `README.md` seulement si
  nécessaire).
- Un plan terminé est déplacé dans `archives/plans/` ; `plans/` ne contient que les plans en cours.
- `npm run check:docs` vérifie les liens, la couverture de cet index, l'absence de preuves et de
  fichiers datés hors `reports/`/`archives/`, les budgets de taille, la cohérence de version
  d'`AGENTS.md` avec `package.json`/`build.gradle` et l'import `@AGENTS.md` des pointeurs.
