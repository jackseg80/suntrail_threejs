# Sonde solaire M — préparation locale des séries répétées

Le 30 octobre 2026, le coordinateur qui a réussi la première paire A/M sur
l'A53 est réutilisé pour préparer **trois sessions solaires séparées**, sans
nouvel accès téléphone. Cette préparation ne produit aucun résultat natif nouveau.

## Périmètre concret

| Session | Centre longitude / latitude | Paires | Ordres |
| --- | --- | ---: | --- |
| Grindelwald | 8,02655 / 46,64177 | 5 | A/M, M/A, A/M, M/A, A/M |
| Zurich | 8,54169 / 47,37688 | 5 | mêmes ordres |
| Zermatt | 7,7491 / 46,0207 | 5 | mêmes ordres |

Une session exige **dix processus neufs**, cinq étapes de préparation communes,
vingt secondes d'échauffement et soixante secondes de trajet par passage.
Le plafond est **55 minutes par scène**, dont 45 pour les mesures et dix réservées
à la restauration/nettoyage. Il s'agit d'un budget maximal, pas d'une durée mesurée.
Chaque scène nécessite son propre accord ; aucune suivante ne démarre automatiquement.

Lorsqu'une version strictement identique est déjà installée entre deux paires,
son hash et l'identité sont vérifiés et l'installation redondante est évitée.
Le démarrage reste neuf à chaque passage. Au plus six changements d'APK mesurés
sont nécessaires, puis la restauration de l'entrant : sept installations au plus.
Les captures portent toutes un nom de paire/passage distinct et ne sont pas écrasées.

## Validité des données et arrêts

Les rasters physiques, profils et poses doivent correspondre exactement au
sein d'une paire et à la première paire de la scène. Les sorties solaires restent
exactes. Température, identité, absence de guidage/REC et garde de chargement
reprennent le protocole fonctionnel natif vérifié, sans assouplissement.

Tout refus arrête la série, avec conservation des passages obtenus, puis nettoyage
et restitution prévus. Aucune paire exclue n'est remplacée automatiquement.
Une installation d'issue inconnue interdit une autre installation automatique ;
la restauration en attente reste explicite. Une série de moins de cinq paires
ne reçoit jamais une synthèse présentée comme cinq paires.

La synthèse conserve tous les lots solaires, calcule une médiane par phase et
par passage, puis décrit les cinq différences appariées : médiane, minimum,
maximum et nombre de paires positives. Une paire négative n'est pas écartée.
Les trois lots d'une phase et les deux phases d'une paire ne sont pas déclarés
indépendants. Les deux ordres sont présents selon la séquence prévue, trois
paires A/M et deux M/A ; aucune égalité des effectifs d'ordre n'est revendiquée.

## Préservation et coût disque

L'APK entrant et les quinze préférences sont capturés/restitués selon le mécanisme
vérifié sur l'A53, avec deux démarrages de contrôle. Ce périmètre ne constitue
pas une sauvegarde complète des données utilisateur. Veille USB conditionnelle
puis restituée ; aucun effacement, guidage/REC ou autre SunTrail modifié.

Les trois APK complets sont reconstruits une fois sur le PC pour une session,
avec les mêmes recettes et fichiers sources signés. Ils sont retirés après
restauration réussie, ou après un refus précédant toute installation quand le
nettoyage est confirmé. Les recettes, sauvegardes compactes et packs ne sont
pas dupliqués. Les relevés bruts sont enregistrés une fois par passage ; le bilan
final conserve leurs références et hashes plutôt qu'une seconde copie complète.

## Vérifications locales et limites

**30 tests locaux passent**, dont les dix positions d'échec, l'installation
incertaine, les restaurations refusées, les populations différentes, les synthèses
partielles/négatives, les autorisations et les captures non écrasées. Syntaxe et
lint des scripts passent. Les 54 tests antérieurs restent valides sur leurs
sources inchangées ; les sources produit ne changent pas.

Un rejeu hors ligne accepte les formes réelles des relevés de la paire A53 et
vérifie l'appariement M/A et les calculs de synthèse. Il répète synthétiquement
la même paire : **zéro nouvelle paire native**, pas de preuve de reproductibilité.

Ces sessions préparent la **régularité solaire uniquement**. La campagne complète
de qualification demeure ouverte : couverture visible à 95 %, cadence calibrée,
mémoire attribuée, gestes réels, hors ligne, solaire pendant l'usage et S23.
Les indicateurs de boucle/soumission capturés ne deviennent pas des FPS présentés.
Grindelwald dispose du pilote natif ; les cadrages prescrits Zurich et Zermatt
restent à éprouver sur le téléphone. Leur première paire doit passer les contrôles
avant de poursuivre ; un nombre de tuiles ne démontre pas la couverture visible.

M conserve son défaut désactivé. Aucun accord de la paire précédente n'est
réutilisable ; aucun accès téléphone, APK ou pack reconstruit pendant ce lot.
La suite concrète est la session Grindelwald, une fois nouvellement autorisée.

Capsule `outputs/progressive-terrain/solar-repeatability-local-2026-10-30/` :
`run-series.mjs`, trois plans dans `plans/`, hashes dans `plan-index.json`, relais
`REPRISE.md`. Les [sources et contrôles compactés](experiments/solar-repeatability-local-2026-10-30/manifest.json)
excluent les préférences, consentements réels et preuves natives brutes.

## Première exécution native, 31 octobre

La [session Grindelwald autorisée](SONDE_SOLAIRE_M_GRINDELWALD_REPETABILITE_A53_2026-10-31.md)
s'arrête au contrôle d'appariement de la deuxième paire : une paire acceptée,
quatre passages conservés, population finale A 71/M 86. Les valeurs solaires
restent exactes, les compteurs et populations diffèrent. Restauration complète,
aucune relance ou autre scène. Les cinq paires ne sont pas qualifiées ; la suite
utile est une analyse locale de la décision de chargement avant un nouvel essai long.
