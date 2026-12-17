# A53 — nouvelle restitution réussie, plans solaires liés à sa preuve

**Zurich réussit ensuite ses cinq paires**, avec gain favorable à M dans chaque
paire et restitution complète. Voir le [bilan Zurich](SONDE_SOLAIRE_M_ZURICH_REFROIDI_A53_2026-10-31.md).
Deux scènes solaires A53 sont complètes (Grindelwald et Zurich). La tentative
Zermatt du 1 novembre s'arrête pendant la préparation de la référence A,
sans paire mesurée ni installation M, avec restitution complète vérifiée.
Voir le [bilan du refus Zermatt](SONDE_SOLAIRE_M_ZERMATT_REFROIDI_A53_2026-11-01.md).
Cet essai est clos sans réessai ; les bilans précédents restent intacts.
La [capture détaillée du refus est ensuite préparée localement](SONDE_SOLAIRE_M_CAPTURE_REFUS_POPULATION_LOCAL_2026-11-01.md),
sans nouvelle opération appareil ni changement du contrôle de stabilité.
Sa tentative autorisée s'arrête encore à la référence A : le relevé trouve deux
tuiles chargées sans raster. Les détails et limites figurent dans le [bilan de
la capture Zermatt](SONDE_SOLAIRE_M_ZERMATT_CAPTURE_A53_2026-11-01.md).

**Exécution ultérieure de Grindelwald réussie :** cinq paires solaires exactes,
gain favorable à M dans chaque paire, restitution complète et connexions fermées.
Voir le [bilan de la série refroidie](SONDE_SOLAIRE_M_GRINDELWALD_REFROIDI_A53_2026-10-31.md).
Zurich et Zermatt ne sont pas exécutés avec cet accord ; les plans restent séparés.

Le 31 octobre 2026, l'unique pilote autorisé réussit en environ **76 secondes**,
sous le plafond de cinq minutes. Les quinze réglages actuels sont lus deux fois,
sauvegardés durablement sur PC, puis ces mêmes valeurs sont réécrites une fois
sous pause du programme. Deux démarrages neufs retrouvent exactement ces valeurs,
chacun sur deux lectures stables. Diagnostic et les connexions sont fermés.

## Ce qui est prouvé

- Pause explicite effectivement observée, commande de programmation acquittée,
  frame active et origine exactes avant l'écriture ; attente de dix secondes,
  arrêt du processus avant déconnexion.
- Un seul snapshot des valeurs **actuelles**, conservé avant écriture ; aucun
  ancien snapshot imposé à des réglages éventuellement changés par l'utilisateur.
- Trois processus natifs distincts : lecture initiale, puis deux preuves.
  Quinze chaînes brutes ou valeurs nulles exactes, sans écriture après les preuves.
- APK entrant `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`
  et identités des cinq installations SunTrail inchangés avant/après.
- 186 commandes sans échec ; enfants locaux fermés, trois redirections possédées
  retirées, inventaire initial de connexions retrouvé.

Aucune installation, suppression, modification du réglage USB ou mesure de
vitesse. Les sauvegardes habituelles de l'application ont pu s'exécuter lors
des démarrages normaux. Aucun gel du cycle de vie ni écriture par l'agent
DOMStorage : ces variantes exploratoires locales ne sont pas retenues.
La procédure qualifiée est `preferences-v2.mjs`, liée par empreinte au rapport.

La restitution de ces quinze clés n'est plus en attente. Ce contrôle n'est pas
une sauvegarde ou comparaison intégrale des données utilisateur. Il ne prouve
aucun gain de mémoire, fluidité ou énergie. Les anciens refus, la série solaire
partielle et sa restitution historique restent conservés sans réécriture.

## Plans prêts pour un accord distinct

De nouveaux plans de Grindelwald, Zurich et Zermatt sont liés à cette preuve
native pour le même appareil, le même APK entrant et le même code d'écriture.
Les anciens plans bloqués restent immuables. Le nouveau lanceur ne diffère que
par ses chemins de sources ; les contrôles, le protocole de mesure et les
budgets restent inchangés.

Chaque scène prévoit cinq paires alternées, dix trajets de 60 secondes sur des
processus neufs, caches conservés, et une pause fixe de 60 secondes avant chaque
sélection. État thermique normal exigé avant/après la pause et aux gardes de
mesure existantes. Aucune boucle pour attendre la disparition d'une alerte,
aucun passage remplacé automatiquement. Les pauses restent dans les 45 minutes
de mesure ; plafond total de 55 minutes avec dix minutes de restitution.

Les APK existants sont utilisés en lecture seule sur PC, sans nouvelle copie
complète ni suppression de ces entrées. La réinstallation de l'APK entrant,
la restitution des quinze préférences et du maintien éveillé USB temporaire,
et la fermeture des connexions restent prévues en fin de tentative.

**Prochaine scène proposée : Grindelwald uniquement**, sous nouvel accord
explicite pour les installations et mesures. Les autorisations de ce pilote
et des anciennes séries sont consommées. Zurich et Zermatt ne seront pas lancés
avec cet accord. Aucun nouvel essai sur téléphone n'est exécuté pendant la
préparation de ces plans.

Cette future série est distincte de la précédente : les quatre paires acceptées
ne sont pas mélangées avec elle, et la paire thermique refusée n'est pas remplacée
pour faire artificiellement cinq paires. Le refroidissement prévu reste une
mesure de protocole dont l'efficacité native n'est pas encore démontrée.

## Vérification locale et limites

Huit tests vérifient la liaison à la preuve, l'équivalence du lanceur, les trois
scènes, les sources figées et l'impossibilité de réutiliser l'accord du pilote.
Les 94 tests du lot préparatoire et les 2 033 tests produit restent valides :
leurs sources et dépendances sont inchangées. Le défaut de formatage global
sur sept fichiers préexistants demeure hors lot. Les cinq espaces de travail
et les modifications étrangères sont préservés. Aucun push ou publication.

La décision M reste inchangée : désactivé par défaut, gain solaire descriptif
sur les quatre paires antérieures, qualification générale encore ouverte.

Preuves privées du pilote :
`outputs/progressive-terrain/solar-cooled-restoration-local-2026-10-31/runs/restore-pilot-a53-20261031-one`.
Rapport et preuve qualifiée :
`outputs/progressive-terrain/solar-cooled-pilot-a53-2026-10-31`.
Plans : `outputs/progressive-terrain/solar-cooled-qualified-local-2026-10-31`.
Archive compacte : `docs/research/experiments/solar-cooled-pilot-a53-2026-10-31`.
Snapshots personnels, consentements réels et traces brutes du téléphone exclus
de Git ; aucun APK ou pack dupliqué dans cette archive.
