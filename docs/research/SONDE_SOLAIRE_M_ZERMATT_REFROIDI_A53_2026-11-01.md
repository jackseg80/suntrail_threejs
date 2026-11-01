# Zermatt A53 — préparation refusée, restitution complète

Le 1 novembre 2026, l'unique tentative autorisée de cinq paires A/M s'arrête
pendant la préparation du premier passage de référence A. **Aucune paire n'est
mesurée ; M n'est pas installé.** Aucun réessai automatique n'est effectué.

## Refus et limite du diagnostic

Le premier point de préparation annoncé est longitude 7,90290859375,
latitude 46,0207. Le contrôle `waitPopulationStable` refuse ensuite avec
`Population did not stabilize`, phase `pair-1/A/run`.

Le contrôle existant exige pendant trois secondes une population identique,
non vide, sans traitement de tuiles en cours, dont chaque tuile est chargée
avec raster et mesh. Son délai est de 45 secondes. Le refus survient avant
les sondes solaires et le trajet mesuré de 60 secondes. Il établit que la
préparation n'a pas satisfait ce contrat ; il ne permet pas de départager
chargement, tuile manquante, mouvement de population ou autre cause. Les
polls détaillés de cette attente ne sont pas rapatriés par ce lanceur en cas
d'exception. Aucune cause native précise ni régression de M n'est démontrée.

Le contrat, ses tolérances et les sources qualifiées n'ont pas été modifiés.
Une prochaine investigation devra d'abord conserver le détail de ce contrôle
en échec ; allonger le délai ou ignorer une tuile sans preuve ne serait pas
une qualification équivalente. Aucune nouvelle opération appareil n'est
autorisée par cette tentative close.

## Restitution auditée

- APK entrant restauré et vérifié :
  `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
- Quinze préférences initiales restituées par une écriture attestée, attente de
  dix secondes, puis deux processus neufs avec deux lectures exactes et stables
  chacun ; aucune écriture dans les démarrages de preuve.
- Identités des autres SunTrail préservées. Aucun effacement de données.
- Maintien éveillé USB initial `0`, valeur finale `0` ; application Diagnostic
  et connexions utilisées fermées, enfants locaux terminés. Aucune restitution
  en attente. La terminaison distante des sous-commandes shell n'est pas
  attestée séparément (`remoteTerminationProven:false`).
- 360 commandes instrumentées sans échec de commande ; deux installations
  vérifiées (A puis APK entrant), zéro installation M.
- Une pause fixe de 60 007,6815 ms, huit statuts thermiques tous normaux.
  Cela ne démontre pas une température ou fréquence identique aux autres scènes.
- Fenêtre de commandes observée : 319 241,6975 ms, soit environ 5 min 19 s,
  restauration comprise, sous la limite de 55 minutes.
- Aucun nouvel APK complet créé sur le PC ; trois entrées partagées conservées
  intactes en lecture seule. Cinq espaces de travail et leurs modifications
  préexistantes préservés. Aucun push ni publication.

## Décision

Le bilan reste **10 paires complètes sur 15 prévues** : Grindelwald et Zurich
cinq chacune, Zermatt zéro. Les résultats acquis ne sont ni rejoués ni modifiés.
Il n'existe pas d'agrégat Zermatt et les anciens essais partiels restent séparés.

M reste désactivé par défaut. Le gain solaire observé sur les deux autres scènes
reste acquis dans leurs conditions, sans validation générale de la fluidité,
du chargement, de la mémoire, du hors ligne ou du S23.

## Preuves

Plan immuable :
`outputs/progressive-terrain/solar-cooled-qualified-local-2026-10-31/plans/zermatt.json`,
SHA-256 `de3a6829e4cfa29043223be8509c18fe8559a622d162d78a0932016479b6aabb`.

Run privé :
`outputs/progressive-terrain/solar-cooled-qualified-local-2026-10-31/runs/cooled-a53-zermatt-20261101-one`,
résultat `0396-series-private.json`, session 80764 close code 1 conformément au refus.

Audit local : `outputs/progressive-terrain/solar-cooled-zermatt-a53-2026-11-01`.
Les empreintes des fichiers bruts, la restitution, les délais et les anciens
résultats sont contrôlés avant archivage compact. Les préférences personnelles,
le consentement réel et les données brutes du téléphone restent hors Git.
