# Zermatt — tentative avec capture, restitution complète

La tentative autorisée reprend au premier passage de référence A. Le même
contrôle de stabilité refuse la population des tuiles après 45 secondes. La
capture limitée obtient le snapshot avant fermeture de la page, puis la série
s'arrête sans installer M ni lancer de deuxième passage.

Constat capturé : 92 tuiles actives marquées chargées, file de traitement
inactive ; deux tuiles présentent un mesh mais aucun raster dans le snapshot :
`swisstopo_8552_5831_14` et `swisstopo_8553_5831_14` (zoom 14). Il s'agit d'une
absence observée des données raster accessibles à la garde, pas d'une preuve de
la cause de leur absence ou du comportement de toute la carte. La garde exige
une tuile avec raster et mesh. Aucun gain A/M n'est mesuré à Zermatt.

La tentative dure environ 5 min 13 s, restauration comprise. 360 commandes
instrumentées, zéro échec de commande, une pause fixe de 60 010,6813 ms, huit
statuts thermiques tous normaux. A est installé puis l'APK entrant restauré.
Les quinze préférences sont restaurées et vérifiées après deux processus neufs,
avec deux lectures exactes stables par processus. Le réglage USB passe de 0 à
une valeur temporaire puis revient à 0. Les autres applications SunTrail sont
préservées ; enfants locaux et connexions sont fermés ; aucun rétablissement ne
reste en attente. La terminaison distante des sous-commandes shell n'est pas
attestée séparément.

Le résultat reste zéro paire Zermatt. Les dix paires Grindelwald/Zurich restent
valides et séparées ; M demeure désactivé par défaut. Les essais cadence/FPS,
mémoire, couverture visible, gestes, hors ligne, solaire en mouvement et S23
restent ouverts. Un éventuel suivi doit d'abord expliquer l'absence raster à
partir du contrat de chargement existant, sans assouplir la garde pour produire
une paire.

Audit : `outputs/progressive-terrain/solar-population-capture-zermatt-a53-2026-11-01`.
Run privé : `outputs/progressive-terrain/solar-population-capture-local-2026-11-01/runs/cooled-a53-zermatt-20261101-capture-one`.
Plan SHA-256 `96c8af7166ad52bb784ad90b9603f7b371e4aab9aa7b76e808fc5267e8e2f576`.
Les fichiers bruts et les réglages personnels ne sont pas dans Git.
