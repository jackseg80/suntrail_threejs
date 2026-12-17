# SunTrail — Roadmap produit

> Statut : actif — Dernière revue : 2026-12-17 (source `5.92.2` / Android `920`).
> Ce document ne décrit que le cap et le
> travail **non livré**. L'historique des versions 5.82 à 5.94 et des décisions passées est figé
> dans [docs/archives/roadmap-history.md](docs/archives/roadmap-history.md) ; la chronologie fait
> foi dans [CHANGELOG.md](CHANGELOG.md).

## Cap produit

**SunTrail — La randonnée au bon moment.**

Permettre, sans compte obligatoire : **préparer → sauvegarder → évaluer → suivre → enregistrer**.
Android est le produit terrain principal ; le Web est un atelier de préparation facultatif. Le
différenciateur reste le croisement relief 3D, soleil réel, heure de passage et conditions.

## État réel au 2026-12-17

- **Version publiée : `5.92.2` / Android `920`** — release GitHub avec AAB signé (28 809 410
  octets) ; CI verte. L'envoi Play de 920 reste manuel par le propriétaire (voir [TODO.md](TODO.md)).
- **Base livrée** : carte 2D/3D et LOD 5–18, préparation ORS/OSRM, `PreparedRouteV1` /
  `RouteRepository`, `StoredTrackV1` / `TrackRepository`, Bibliothèque « Mes parcours », guidage
  natif Android et repli TypeScript, REC en processus séparé, readiness, zones et corridors hors
  ligne, packs PMTiles (Suisse v6, Alpes françaises v2, Autriche).
- **Catalogue Suisse** : v6 (592 Mo) actif dans le catalogue public depuis le 2026-09-29, aligné
  dans le fallback embarqué et la migration de cache depuis 5.92.1.
- **Sonde solaire M** : intégration opt-in locale (`VITE_SOLAR_TERRAIN_ENVELOPE=1`), non activée
  par défaut, sans qualification appareil.
- **Expérimentation CesiumJS** : arrêtée à un palier non concluant ; aucune migration ni v6
  engagée. Un éventuel retour exigerait un prototype amélioré, une horloge commune de chargement
  et les qualifications manquantes (autres scènes, S23, qualité/précision/gestes, autonomie).
  Voir [docs/plans/CESIUMJS_LAB_PLAN_2026-09-30.md](docs/plans/CESIUMJS_LAB_PLAN_2026-09-30.md).
- **Expérience mémoire** : plan d'optimisation en cours d'évaluation dans
  [docs/plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md](docs/plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md).
- Le compte et la synchronisation PC–Android restent **différés** : dernier lot planifié, sans
  date ni numéro engagé.

## Séquence ouverte

Aucune version suivante n'est engagée. Ordre indicatif, à réviser lors de chaque décision :

| Sujet | Nature | Statut |
| :--- | :--- | :--- |
| Envoi Play 5.92.2 / 920 | Action manuelle propriétaire | Ouvert |
| Suites terrain 3D (raccords parents, appareils modestes, bâtiments) | Tickets séparés | Ouvert |
| Mode hors ligne manuel persistant + `.crswap` | Correctif ou décision | Ouvert |
| Boussole 3D | Décision : restaurer ou retirer | À trancher |
| Pente du chemin en suivi | Discussion fonctionnelle dédiée | À ouvrir |
| Sonde solaire M (opt-in) | Qualification appareil puis activation ou abandon | Opt-in |
| Optimisation mémoire | Plan d'expérience en cours | En évaluation |
| CesiumJS | Expérimentation arrêtée | Sans suite en l'état |
| Compte et synchronisation | Lot différé | Dernier |

### Lots différés (périmètres conservés, sans numéro)

- **Lot expert** : variantes et comparaison de routes, couches et presets, organisation locale,
  exports et finition power-user.
- **Lot lumière** : soleil, ombre, azimuts et lecture des conditions pour choisir le moment.
- **Compte / synchronisation** : compte optionnel, OAuth PKCE, Supabase/RLS, synchronisation et
  conflits — sans être un prérequis des lots experts ou lumière.

## Règles d'arbitrage

- Une version livrée est clôturée par ses preuves (tests, CI, validation appareil) ; un gate rouge
  interdit de la déclarer terminée.
- Une future version majeure (ex. 6.0) exige un saut d'expérience démontré, avec ou sans WebGPU.
- Ne lancer qu'un seul chantier majeur à la fois ; séparer toute action externe (commit, tag, push,
  release, upload Play, déploiement, upload R2) par une autorisation explicite.
