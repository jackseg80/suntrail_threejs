# Chargement 3D actuel : attribution A53 du 10 octobre 2026

Un passage descriptif de 30 secondes est terminé et restauré sur l'A53. **Three.js reste le moteur ; aucune nouvelle optimisation produit n'est intégrée.** La prochaine piste locale concerne la conservation de l'image déjà disponible pendant le remplacement 2D→3D.

## Référence et protocole

Source main `17ecefcb63a95f4e632809bb98451250d58d61a2` : caméra corrigée et continuité du zoom avant 2D. Les 351 sources sont identiques au candidat déjà qualifié, APK Diagnostic SHA-256 `ff7d626785287ccd66cc313c819a7790dc11edf10ad6cc8e295361dc78d71d88`. Aucun nouveau build ni copie de pack.

Grindelwald, balanced, résolution 64/range 5/LOD14/relief 1 ; commande normale 2D→3D, caches conservés, sans purge, prépopulation 3D, geste ajouté, délai artificiel ou sonde solaire. Observation 30,166 s, 113 échantillons, longues tâches du thread principal et trois captures ADB. Coût propre des échantillons : 21,1 ms cumulés, maximum 1,6 ms ; cela ne démontre pas la neutralité du protocole.

## Observations

- 69 demandes 3D après commande ; première admission à 4,643 s, premier mesh à 5,953 s, première soumission de rendu à 6,039 s. Premier échantillon avec tous les meshes de la grille active chargés à 11,553 s. Ce dernier indicateur n'est pas une couverture de l'écran à 95 %.
- 22 meshes 2D chargés sont présents avant la commande. Le remplacement supprime les tuiles 2D ; 20 échantillons entre 0,600 et 5,919 s après commande ne contiennent aucun mesh actif. La capture Android comprise entre 3,094 et 4,320 s montre le fond blanc ; celle comprise entre 8,146 et 10,892 s montre une carte/relief encore partiel. La capture finale montre la carte remplie sur cette vue.
- Six préparations 2D supprimées poursuivent leurs lectures de couleur puis soumettent des tâches périmées. Leurs intervalles garantis d'occupation se recouvrent pendant 4,113 s après suppression (0,530→4,643 s après commande), avant la première admission 3D. Le budget configuré observé vaut quatre, avec plafond de transition de six dans le code actuel. Le timeout de 30 secondes n'interrompt pas ces intervalles.
- Aucun recouvrement avec une longue tâche >=50 ms livrée par Chromium dans ces 4,113 s. Quatre longues tâches sont relevées dans toute l'observation, maximum 114 ms. Les intervalles de lecture incluent stockage, livraison et disponibilité du thread principal : aucun temps de service exclusif ou gain récupérable n'en est déduit.
- Les préparations 3D ont une médiane de 143,9 ms, dont union des intervalles de lecture 140,6 ms ; attente de file médiane 7,493 s. Ces quantiles et phases ne s'additionnent pas.
- 59 tuiles actives à la fin, zéro attente et zéro tuile retenue. La population varie avec la caméra pendant la transition ; l'égalité de cadrage avec les anciens pilotes n'est pas revendiquée.

## Décision et limites

**Préparer une seule piste locale : garder les images 2D déjà chargées comme fond visuel temporaire et borné jusqu'au remplacement par les véritables tuiles 3D.** Ne pas charger de nouveaux parents d'aperçu, augmenter la concurrence ou reprendre le candidat borné rejeté. Le fond provisoire doit rester exclu des altitudes/sondes physiques, préserver la libération et les propriétaires des textures, disparaître à convergence ou changement de contexte, et supporter les retours rapides 2D/3D.

Cette décision vise une meilleure continuité visuelle ; elle ne promet pas de charger le relief plus vite. La faisabilité, la mémoire transitoire, les raccords et le résultat final restent à vérifier avant tout nouvel APK. Aucun nouveau candidat n'est encore qualifié.

Un seul passage ne compare pas les performances à un autre APK. Les tâches CPU courtes, workers, GC, contention GPU et dernières livraisons de l'observateur restent hors de l'attribution exclusive. Les captures interrompent le coordinateur ; leurs bornes temporelles sont conservées. Pas de preuve de FPS réels, mémoire, autonomie ou précision générale. Ne pas répéter ce pilote inchangé ni les campagnes closes I/J, lectures bornées ou solaires.

## Conservation

Les dix contrôles de page et les huit contrôles indépendants du bilan passent. PID stable, aucune erreur de page, thermique normal. L'APK Diagnostic entrant exact est restauré ; les réglages sont écrits exactement et persistent au second redémarrage. Production, Progressive, identités des applications, forwards, mode de luminosité et cinq espaces Git sont préservés ; Diagnostic est arrêté. Le téléphone peut être débranché.

Preuves locales : `outputs/progressive-terrain/loading-3d-current-attribution-local-2026-10-10/native-v1-current-3d/` (`review.json`, `mechanism-attribution.json`, captures natives, `execution.json`, `settings-durability.json`, `cleanup.json`). Préparation et outils : répertoire parent, `qualification-prepared.json`, `review-native.mjs`, `attribute-mechanism.mjs`, `PROTOCOLE_ET_SUITE.md`. Les réglages privés ne doivent pas être publiés. Les anciennes qualifications restent figées.
