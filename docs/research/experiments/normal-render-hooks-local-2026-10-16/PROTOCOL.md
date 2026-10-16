# Coût local des hooks de rendu — contrat fixé avant mesure

- Base f686317f. Travail local uniquement ; pas de natif, APK, cache/empreinte,
  hausse de budget, GC forcé ou relance d'une campagne close.
- Question : à pose et demande identiques, quel coût CPU de soumission ajoutent
  les gardes caméra/horloge ? Réutiliser les seuls tableaux de vérification
  peut-il réduire ce coût sans changer les contrôles ou les poses exposées ?
- Le candidat conserve le calcul caméra à chaque rendu, les deux validations,
  les propriétaires, tous les champs/matrices, erreurs, compteurs, descripteurs,
  snapshots de pose indépendants et l'horloge inchangée. Les trois scratchs privés
  servent uniquement aux conversions standard Vector3/Quaternion de vérification.
  Les conversions personnalisées gardent leur appel sans argument et leur résultat.
- Six modes : pose seule, pose+horloge, garde actuel, garde actuel+horloge,
  garde candidat, garde candidat+horloge. La pose seule fait le même lookAt et
  updateMatrixWorld ; ce témoin minimal n'est pas l'application de production.
- Deux scénarios : callbacks simulés avec vrais objets Three ; vraie soumission
  WebGL dans Chromium installé, scène synthétique hors écran160×128/16patchs.
  Pas de packs, raster A53, navigation humaine ni GPU Android.
- Cinq répétitions par scénario/mode, chaque fois contexte neuf ; ordre équilibré
  prédéfini, départ alterné. Aucun essai éliminé pour son temps. Premier appel
  mesuré séparément avant les chauffes ; ensuite20soumissions de chauffe et cinq
  lots de10000callbacks ou40rendus. Chauffe de mesure explicite, jamais native.
- Comparer résultats/cadrage/comptages et pixels WebGL exacts hors chronométrage.
  Pas de FPS présenté, temps GPU, RAM/PSS/pic ou autonomie déduits des durées.
- Pour retenir le candidat à une préparation locale ultérieure : contrôles exacts
  et restauration passent ; médiane des cinq deltas appariés composée inférieure
  à zéro dans chaque scénario et au moins4/5deltas composés négatifs dans chacun.
  Une dispersion qui ne satisfait pas cela donne « non retenu / coût non établi ».
  Le premier appel reste descriptif et aucun score natif n'est extrapolé.
- Toute erreur de vérification ou GL invalide le banc, sans relance automatique
  destinée à obtenir des temps favorables. Tous les essais/erreurs restent archivés.
- Même si le candidat est retenu localement, neutralité des contrôles, préparation
  mémoire, trace/horloges, comptage présenté et PSS A53 restent non qualifiés.
