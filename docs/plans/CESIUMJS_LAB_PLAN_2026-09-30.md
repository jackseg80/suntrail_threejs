# Évaluation CesiumJS — laboratoire indépendant

> Statut : actif — Dernière revue : 2026-12-17. Plan conservé comme référence d'une expérimentation
> arrêtée ; aucune migration ni v6 n'est engagée.
>
> Date : 2026-09-30. Référence SunTrail 5.92.1 : `dfd736bc44729616152f3ad170d938b890360075`.

## Décision et isolation

Le laboratoire est créé dans `D:\Python\suntrail_cesium_lab`. La référence est le worktree géré `C:\Users\jacks\.codex\worktrees\cesium-baseline\suntrail_threejs`.
Identifiants distincts : `com.suntrail.cesiumlab` et `com.suntrail.threejs.cesiumbaseline`.
Aucune v6 ni migration engagée. L'installation demande l'autorisation explicite prévue par
[AGENTS.md](../../AGENTS.md).

## Paliers et livrables

1. Carte 2D, source XYZ PMTiles, OPFS atomique, télémétrie : implémentés.
2. TerrainProvider HeightmapTerrainData, relief parent z12, offsets, RGB sans perte, altitude physique indépendante : implémentés.
3. Trace 2 500 points / trois waypoints, heure solaire et ombres séparées du calcul métier : implémentés.
4. Deux builds APK, fixtures SHA-256, collecteur Android et protocole : préparés. Deux APK installés et mis à jour sur A53 après autorisation. Le lot court masqué reste exclu ; la session du soir mesure les performances, avec cinq répétitions par moteur en 2D et cinq en 3D à caméra fixe, empreintes installées, PSS du renderer et refroidissement. Observations Zurich : PSS médiane −37 % en 3D, intervalles p95 +82 % en 3D et +56 % en 2D, qualification thermique partielle. Hors ligne et cinq cycles contrôlés ; écart altimétrique expliqué par le rééchantillonnage, compatibilité à harmoniser. Expérimentation arrêtée à ce palier ; aucune migration ni v6 engagée. Qualification globale S23/A53, autres scènes, gestes, physique sur terrains réels et autonomie restent ouvertes. Voir le bilan du soir dans le laboratoire.

Commandes, captures, résultats fonctionnels bruts, kit de reproduction de la référence et rapport sont dans le laboratoire :
[README](../../../suntrail_cesium_lab/README.md), [rapport](../../../suntrail_cesium_lab/docs/DECISION_REPORT_2026-09-30.md).

## Comparaison obligatoire

Scènes Matterhorn, Zurich, Grindelwald ; même viewport, luminosité, cadrage, couleur z14, relief z12, grille 65×65, DPR ≤1,2 et profil Équilibré.
Qualifier les captures avant d'interpréter les chiffres. Cinq répétitions alternées ; trajectoires 60 s et cinq allers-retours ; PSS avec attribution du renderer ; couverture, premier fond, décodage et rendu distingués.
Hors ligne : redémarrage, zone neuve, retour chaud, manques, archive invalide, parent. Enregistrer toute tentative externe.
Autonomie : trois sessions de 45 min par application et appareil, sans recharge, conditions thermiques contrôlées. Une mesure imprécise reste non concluante.
Altitudes et soleil : fixtures numériques déterministes ; un horizon incomplet est inconnu, les ombres visibles ne prouvent pas l'exposition.

## Gate de décision

Exiger ≥25 % de gain reproductible sur A53 pour la couverture locale ou la fluidité, sans régression >10 % sur les autres critères fiables, avec qualité visuelle, couverture hors ligne et précision équivalentes.
Conserver chaque répétition et la dispersion ; un gain seulement sur S23 ou sur la carte minimale est partiel.
Verdicts : gain démontré ; gain limité à certains usages ; absence de gain significatif ; comparaison non concluante.
Suspendre l'expérimentation si un blocage ou les mesures rendent le bénéfice recherché improbable.

## Effort et risque

Estimation initiale : 8–15 jours ouvrés pour construire et qualifier l'expérience ; ce n'est pas une estimation de migration complète.
Risque pour l'application existante faible grâce aux projets, identifiants et données séparés. Risque de conclusion biaisée élevé tant que cadrage, LOD, mémoire WebView et autonomie ne sont pas qualifiés.
Le portage ultérieur de l'interface, du guidage natif, REC, achats, comptes, météo, bâtiments et végétation n'est pas chiffrable sérieusement avant ce bilan.
Une éventuelle v6 et son plan complet seront proposés après un gain démontré.


## Suite distincte — optimisations de SunTrail inspirées de Cesium et MapLibre

La migration Cesium reste arrêtée au palier A53. L’audit comparatif des sources ajoute des pistes de partage du relief, samplers préparés et réutilisation GPU bornée, sans gain appareil MapLibre revendiqué. Le [plan d’optimisation du 2026-10-01](SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md) définit les essais indépendants, risques et critères sans régression ; son objectif est d’améliorer SunTrail actuel sans engagement de v6.
