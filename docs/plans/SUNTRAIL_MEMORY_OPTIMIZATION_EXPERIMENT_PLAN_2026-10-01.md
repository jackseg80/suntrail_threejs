# Expérimentation des optimisations mémoire et rendu de SunTrail

> Statut : actif — Dernière revue : 2026-12-17. Plan d'expérience en évaluation ; aucun moteur de
> production modifié et aucun engagement de migration ou v6.
>
> Date : 2026-10-01. Sources d’inspiration : CesiumJS 1.145.0 et MapLibre GL JS v6.11.2.
> [Audit et preuves](../research/veille/CESIUM_INSPIRED_MEMORY_AUDIT_2026-10-01.md).

## Objectif et référence

Priorité utilisateur : obtenir rapidement une carte complète et un relief provisoire, puis les raffiner pendant la navigation sans apparition lente par rectangles. Réduire aussi la mémoire et le travail répétitif, sans régression démontrée de fluidité, chargement final, précision ou qualité finale. Chaque changement est évalué indépendamment. Aucun bénéfice MapLibre sur A53/S23 n’a été mesuré.

Référence de départ à figer lors de l’implémentation : SunTrail actuel, source 5.92.2 / HEAD c052a4b2 constaté le 2026-10-01, et mêmes données locales. Les chiffres du laboratoire 5.92.1 restent historiques. L’étude d’optimisation de SunTrail est distincte de la migration Cesium arrêtée.

Créer ou réutiliser un worktree adapté ; conserver un chemin de référence activable. APK diagnostic distinct, caches et données isolés. Préparer les APK avant toute demande d’installation ; l’autorisation des anciennes applications de laboratoire ne vaut pas autorisation d’installer un nouvel APK diagnostic. Pas de publication implicite.

## Étapes et ordre de priorité

| Étape | Travail | Risque / résultat attendu |
|---|---|---|
| 1 — Référence et attribution | Mesurer allocations, ressources vivantes, copies et propriétaires uniques, séparément interface et carte 2D/3D. | Faible ; rendre l’origine des octets et des pics vérifiable. |
| 1 bis — Affichage progressif prioritaire | Préserver l’image existante, charger les parents couvrants, afficher un relief grossier réel, puis raffiner et remplacer sans trou. | Modéré à élevé ; viser continuité et réponse aux gestes, avec budgets des ancêtres et du double rendu. Mesurer aperçu et détail final séparément. |
| 2 — Dédupliquer le parent | Mutualiser demandes/décodages par pack, génération et XYZ source ; conserver les rasters enfants actuels au premier essai. | Modéré ; viser travail et pics transitoires. Un cache source supplémentaire peut augmenter la rétention. |
| 3 — Buffer CPU et upload communs | Tester une texture de données utilisant le buffer physique conservé, sans bitmap DEM résident redondant. | Modéré ; préserver RGB/alpha exacts, filtrage, orientation, restauration, et mesurer PSS/upload avant de conclure. |
| 4 — Partager les données | Références vers un relief source commun, rendu et sampler compatibles avec l’interpolation actuelle. | Modéré à élevé ; piste principale pour diminuer les copies résidentes. |
| 5 — Samplers préparés | Préparer les transformations enfant→DEM et coefficients réutilisables ; invalider avec la génération terrain. | Modéré ; diminuer le coût des nombreuses sondes. Conserver le même choix de tuile et les mêmes altitudes. |
| 6 — Pool GPU borné | Seulement si les compteurs montrent des allocations coûteuses : réutiliser les textures compatibles et leurs uploads, séparément du cache de contenu. | Modéré à élevé ; viser pics et saccades d’allocation. Un pool peut augmenter la RAM : aucune économie garantie. |
| 7 — Formats et durée de vie | Tester séparément normales réellement RG, budgets en octets et libération des bitmaps sans propriétaire. | Variable ; préserver restauration des textures, précision et support des appareils. |
| 8 — Envois GPU | Si duplication mesurée : regrouper les données inchangées entre passes ou au cours d’une image. | Élevé si modification du pipeline Three.js ; priorité basse, car Three possède déjà des caches d’uniforms. |

Terminer les contrôles numériques et le petit échantillon de chaque étape avant une compilation longue ou des mesures appareil. Tester une modification à la fois avant de combiner les changements retenus.

## Expérience prioritaire — aperçu complet puis raffinement

Vérifier les niveaux réellement disponibles dans le pack avant de choisir les parents. Séparer couverture couleur et disponibilité du relief. Conserver une couche visuelle provisoire issue de la carte existante ; ne pas enregistrer des tuiles 2D comme données physiques 3D.

Afficher quelques parents couvrants avec une grille grossière, puis réserver les constructions détaillées aux zones visibles qui en ont besoin. Garder chaque parent jusqu’au remplacement complet de sa zone ; comparer remplacement groupé et fade court. Budget limité d’ancêtres/générations, concurrence et travail GPU par image ; annuler le travail devenu obsolète, préserver la réactivité et reprendre le détail au repos sans famine.

Exiger convergence vers le preset initial, mêmes données physiques et mêmes fonctions finales. Tester raccords, z-fighting, caméra, trace, alternances rapides 2D/3D, parents/couleurs absents et limites de pack. Les références de textures restent valides pendant l’aperçu ; aucun relief fictif ne devient une altitude connue.

## Instrumentation minimale complémentaire

Réutiliser getTileCacheStats, diagnostics de tuiles, index spatial et compteurs Three.js. Ajouter des identités uniques pour les buffers/bitmaps/textures ; différencier source, enfant, couche et propriétaire. Compter ressources de scène absentes du cache, parents partagés, créations/destructions GPU, uploads et octets transmis, samplers créés/invalidation, demandes simultanées et pics de tâches.

Le poids JS des tableaux est calculable. Les dimensions × format restent une estimation GPU ; les surfaces natives/pilote ne sont pas toutes accessibles. Corréler aux PSS du package et des renderers WebView attribués, sans additionner des comptabilités qui se recouvrent. Borner les journaux et contrôler leur coût.

## Contraintes propres aux nouvelles pistes MapLibre

- Buffer commun : le conserver pour altitude physique et restauration GPU ; vérifier les transferts de propriété worker→main, aucun buffer détaché encore utilisé, filtrage RGB exact et absence de prémultiplication. Une vue typée partageant un buffer ne constitue déjà pas une copie dans SunTrail.
- Pool GPU : clé de compatibilité largeur, hauteur, format/type, espace couleur, mipmaps et usage ; limite totale en octets et par classe, propriétaire explicite, génération et contexte WebGL. Les textures visibles ne peuvent pas être réaffectées.
- Aucun accès aux caches privés Three.js sans justification. Vérifier ce que WebGLTextures/Uniforms réutilisent déjà avant une extension du pipeline.
- Tests du pool : déplacement long, alternance des dimensions, 2D/3D, disparition des couches, changement de pack, perte/restauration du contexte, retour après repos. Vérifier absence de croissance persistante, tuiles noires et pixels d’une autre tuile.
- Sampler : conserver alignement des centres, interpolation des hauteurs décodées, halo, masques/manques, arrondi actuel et exagération purement visuelle. Invalider au remplacement de la tuile et du pack ; les résultats manquants restent inconnus.
- Les FBO partagés du drapage MapLibre ne sont pas prioritaires : SunTrail n’utilise pas ce même drapage par texture intermédiaire.
- Le plafond MapLibre de 50 textures par classe ne devient pas un réglage SunTrail : calibrer un budget mobile total en octets. Les anciennes rétentions du pool de drapage MapLibre sont un cas de régression à reproduire, pas un modèle à copier.

## Validation fonctionnelle

Fixtures déterministes sur plusieurs quadrants/zooms, RGB avec retenues de bits, limites et données manquantes. Comparer avec la référence actuelle : altitudes physiques et inconnues, placement de trace, directions et classifications solaires, pentes/normales, raccords, offsets et UV.

Ne pas importer le sampler du laboratoire 5.92.1 tel quel : ses différences historiques avec la référence sont expliquées, et 5.92.2 a changé le rééchantillonnage. Toute différence doit être expliquée et acceptée avant qualification ; ne pas modifier les tolérances pour faire réussir un changement.

Tests de propriété des ressources : éviction, annulation, upload tardif, réutilisation de matériau, références partagées, restauration et changement de pack.

## Mesures et décision

Comparer référence actuelle et variante sur Matterhorn, Zurich et Grindelwald, avec scènes communes et usage habituel séparés. Même pack complet, détail couleur/relief, qualité, viewport, DPR, cadrage, trace, ombres, luminosité et conditions thermiques.

Cinq répétitions alternées par scénario, trajectoires de 60 s ; distinguer chargement froid, chaud, première couverture et décodage. Utiliser une horloge de lancement commune, corriger la différence historique des horloges du laboratoire avant de comparer le démarrage. Conserver chaque résultat et sa dispersion.

Mesurer depuis la commande 3D : premier aperçu texturé, couverture grossière réelle à 95 %, puis couverture à la qualité cible à 95 % séparément. Conserver surface vide dans le temps, durée des trous, cadence des remplacements et délai de convergence après fin du geste, avec vidéo de la transition et captures finales. Une amélioration de continuité ne constitue pas une preuve de chargement brut plus rapide.

Mesurer PSS de pointe/rétention après cinq cycles, p50/p95 des rendus, tâches longues, gestes réels, temps de chargement et retours chauds ; A53 puis S23 après autorisations. Une alerte thermique ou l’instrumentation coûteuse impose exclusion documentée ou résultat partiel. Vérifier captures comparables et redémarrage hors ligne avec zone neuve/manques/parent.

Conserver un changement uniquement si son bénéfice reproductible, y compris une continuité visuelle améliorée mesurée, est attribué et qu’aucune régression des autres critères n’est démontrée. Une baisse du nombre d’allocations ne suffit pas à conclure à une baisse de PSS ou à une meilleure fluidité. Une dispersion trop importante donne un résultat non qualifié ; le seuil de régression +10 % du projet de migration ne constitue pas une permission de ralentir SunTrail.

L’autonomie ne sera qualifiée que par des sessions comparables sans recharge et stabilisées thermiquement si des candidats sont retenus. Aucun gain énergétique ne sera déduit seulement de la RAM ou des uploads.

## Livrables et arrêt

Compteurs et preuves d’attribution, variantes isolées/flags de retour, tests ciblés nécessaires, APK diagnostics, commandes reproductibles, JSON/CSV individuels, captures et bilan par modification puis combinaison.

Rejeter ou revenir au chemin de référence si RAM, fluidité, précision ou hors ligne se dégradent ; arrêter une piste si le coût de portage ne correspond pas au bénéfice mesuré. Aucun moteur de production modifié pendant cet audit et aucun engagement de migration ou v6.
