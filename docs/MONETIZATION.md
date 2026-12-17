# SunTrail — Stratégie de monétisation

> Statut : actif — Dernière revue : 2026-12-17. Source `5.92.2` / Android `920`.
> Objectif : offrir une valeur terrain gratuite indispensable tout en réservant à Pro les
> fonctions d'analyse, d'export et de confort. [FEATURES.md](FEATURES.md) fait foi pour la présence
> d'une fonction ; ce document fait foi pour son droit Free/Pro.

---

## 1. Modèle Freemium (v5.57.0 — Hybride)

SunTrail utilise un modèle **Freemium avec abonnement ou achat à vie**. La sécurité essentielle
reste offerte à tous ; Pro ajoute l'analyse et le confort.

Les essais éventuels sont configurés dans le Store/RevenueCat. Aucun trial local ne doit être
inventé ni documenté comme actif sans vérification de l'offering courant.

### 📊 Comparaison Free / Pro (Gate Logic)

| Domaine | Version GRATUITE (Randonneur) | Version PRO (Alpiniste+) | Gate Technique |
|---------|------------------------------|--------------------------|----------------|
| **Rendu Terrain** | Données LOD 14 (1:50k), agrandies au-delà avec indicateur HD Pro | **Données jusqu'au LOD 18 (1:5k)** | `scene.ts`, `TopStatusBar.ts` |
| **Enregistrement GPS**| **Illimité, nom personnalisé, stats et résumé essentiels** | **Identique + export fichier GPX** | `recordingService.ts` |
| **Parcours actifs sur la carte** | 1 parcours de Bibliothèque affiché à la fois | **« Ajouter à la carte », jusqu'à 10 calques** | `TrackSheet.ts` |
| **Bibliothèque locale préparée** | **Illimitée selon stockage appareil** | **Illimitée** | `RouteRepository` (v5.83) |
| **Archives REC/import locales** | **Toutes accessibles, pleine fidélité, une à la fois** | **Identique + multi-affichage/export** | `TrackRepository` (v5.87) |
| **Export fichier GPX** | Bloqué avant Blob et écriture | **Documents / téléchargement** | `recordingService.ts` |
| **Guidage essentiel** | Indication, distance, écart, restant, ETA et alertes sécurité | **Identique** | `GuidanceForegroundService`, service Android |
| **Solaire** | Jour actuel (24h) | **Calendrier complet** | `TimelineComponent.ts` |
| **Cartographie** | SwissTopo / IGN / basemap.at / BKG / IGN España / Kartverket / OSM | **Satellite HD** | `terrain.ts` |
| **Mode Hors-ligne** | 1 zone gratuite (Sélection visuelle) | **Zones illimitées** | `ZoneSelector.ts` |
| **Corridor de la route active** | **1 corridor remplaçable, largeur 1 km** | **Corridors multiples, 0,5/1/2 km** | `RouteCorridorInstallService` |
| **Inclinomètre** | — | **Numérique (° / %)** | `InclinometerWidget.ts`|
| **Alertes Sécurité** | **Toutes (Avalanche, etc.)** | **Toutes** | (FREE) |
| **Analyse Trail** | REC : durée réelle, distance, allure, D+, altitude, D−, GPS | **Analyses avancées lorsqu'elles existent** | `outingDashboard.ts` |

> v5.83.0 ne modifie aucun prix. Sauvegarder, rouvrir, dupliquer, mettre en favori et supprimer
> une route locale reste disponible en Free comme en Pro. Dans l'interface grand public, les plafonds
> techniques sont présentés comme des niveaux de détail cartographique ; les valeurs LOD
> restent documentées ici et dans le Laboratoire développeur. Le mode Planifier, l'inversion,
> l'effacement et le parcours débutant restent gratuits.

---

## 2. Produits RevenueCat

- abonnement mensuel ;
- abonnement annuel ;
- achat unique à vie.

Les prix, devises, périodes d'essai et disponibilités sont lus depuis l'offering RevenueCat/Store.
Ils peuvent varier par pays et dans le temps ; ne pas recopier une ancienne valeur de ce document
dans l'interface ou la fiche Play sans vérification live.

### Implémentation (`iapService.ts`)
- **Entitlement** : `SunTrail 3D Pro`
- **SDK** : `@revenuecat/purchases-capacitor`
- **Sync** : Le statut `state.isPro` est synchronisé au démarrage et via les listeners en temps réel.

---

## 3. Décisions Stratégiques Actées

- **D1 — REC Libre** : Sécurité d'abord. On ne coupe jamais une trace GPS. Le nom personnalisé,
  les statistiques essentielles en direct et le résumé simple de fin restent Free ; l'export GPX
  fichier est le levier Pro et doit être refusé avant toute écriture.
- **D2 — Sécurité Gratuite** : Toutes les alertes vitales (avalanche, météo, nuit) sont gratuites. C'est le contrat de confiance.
- **D3 — Verrou Solaire** : La simulation 24h démontre la puissance. Le calendrier (planification future) convertit.
- **D4 — Upsells Contextuels** : Déclenchés au moment de la friction. Au-delà du détail Free 14,
  le zoom reste libre mais agrandit les données LOD 14 ; un indicateur orange persistant « HD Pro »
  l'explique et ouvre une aide au toucher. Le toast ne s'affiche qu'à l'entrée dans cette zone.
- **D5 — Offline Visuel** : La sélection visuelle de zone facilite l'usage hors-ligne. Limite à 1 zone pour les gratuits (v5.57.0). Le compteur est stocké en `localStorage` (soft limit client-side) et peut être réinitialisé lors d'une mise à jour de l'application ou d'un vidage de cache. L'objectif est l'incitation, pas le hard-gating.
- **D6 — Bibliothèque ≠ multi-affichage** : importer, enregistrer et rouvrir un parcours local est
  gratuit et non limité artificiellement. Free affiche un parcours de Bibliothèque à la fois ; Pro
  expose l'action explicite « Ajouter à la carte » jusqu'à dix calques. Aucun élément sauvegardé
  n'est verrouillé selon sa date, son origine ou sa position dans la liste.
- **D7 — Corridor sécurité séparé** : un utilisateur Free dispose d'un corridor actif de
  1 km, remplaçable après confirmation, en plus de sa zone manuelle. Pro conserve plusieurs
  corridors et choisit la largeur. Aucun téléchargement automatique sur réseau mobile.
- **D8 — Futur compte cloud (v6.2, non actif)** : après passage Pro→Free, aucune route ne devra être
  supprimée. L'utilisateur choisit jusqu'à cinq routes synchronisées en écriture ; les autres
  restent lisibles/téléchargeables et les modifications locales restent locales jusqu'à libération
  d'un slot ou retour Pro.
- **D9 — Future identité RevenueCat (v6.2, non active)** : Android devra appeler `Purchases.logIn` depuis l'identité
  anonyme et vérifier le `CustomerInfo` après fusion. Le projet RevenueCat doit utiliser le
  comportement de transfert adapté aux comptes optionnels. Le web doit disposer d'un flux de
  liaison/restauration testé ; recréer le SDK avec un nouvel ID n'est pas considéré comme une fusion.
- **D10 — Pas d'upsell permanent en activité** : Sortie n'affiche aucune bannière Pro permanente
  pendant REC ou Guidance. Les propositions restent contextuelles et liées à une action réellement
  verrouillée : export fichier, « Ajouter à la carte » ou analyse avancée disponible.
- **D11 — Fidélité locale hors entitlement** : toutes les traces REC/import présentes sur
  l'appareil restent lisibles, renommables, supprimables, refaisables et suivables en Free. Pro
  ajoute le multi-affichage, l'export et les analyses avancées disponibles. Un downgrade ne
  modifie aucune archive ; le quota réel de l'appareil est la seule limite de persistance et aucun
  nettoyage silencieux n'est permis. Voir [TRACK_STORAGE.md](TRACK_STORAGE.md).

### Frontière Sortie / Bibliothèque (v5.86.2)

- **Sortie** ne montre que la route actuellement consultée/suivie, Guidance, REC et le résumé
  temporaire de fin. Elle ne contient ni import, ni catalogue, ni historique.
- **Bibliothèque** présente un seul catalogue « Mes parcours ». Les itinéraires importés ou créés
  portent l'état « À suivre » ; les REC portent « Enregistré ». GPX, création SunTrail et REC sont
  des origines secondaires, jamais des catégories ni des gates.
- Les cinq activités historiques à géométrie simplifiée restent une limite technique commune. Leur
  action « Refaire » crée une route explicitement approximative ; elle ne constitue ni une archive
  pleine fidélité ni un avantage Pro.
- Les routes préparées locales restent illimitées en Free et Pro. `TrackRepository` conserve
  depuis v5.87 les REC/imports complets dans une archive séparée, sans quota commercial.

---

## 4. Éléments futurs hors contrat actuel

Le compte optionnel et la synchronisation PC–Android sont planifiés au plus tôt en v6.2. Les
propositions de cinq routes cloud Free, sync Pro illimitée et règles de downgrade restent des
décisions de conception futures ; elles ne doivent apparaître ni dans la matrice actuelle, ni dans
la fiche Store, ni dans l'interface 5.92.2.

Les comparaisons concurrentielles et tarifaires vieillissent rapidement. Elles doivent être
recherchées et datées au moment d'une décision marketing, à partir des pages officielles, plutôt
que maintenues comme vérité produit dans ce dépôt.
