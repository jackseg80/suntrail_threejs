# Grindelwald A53 — série avec garde de navigation, arrêt thermique

**Mise à jour distincte :** la restitution des quinze préférences est désormais
vérifiée sur deux processus neufs de l'APK entrant, après rétablissement de la
connexion USB. Voir le [bilan](VERIFICATION_RESTITUTION_PREFERENCES_A53_REUSSIE_2026-10-31.md).
La série historique reste incomplète et son échec de restitution initial reste
conservé ; les mentions d'attente ci-dessous décrivent son état à la clôture.

Le 31 octobre 2026, la tentative autorisée est close : **quatre paires sur cinq
sont acceptées**, puis le passage A de la cinquième paire est refusé pour état
thermique 1, au lieu de l'état normal 0 exigé. Aucun remplacement ni réessai.
L'APK entrant est réinstallé et son empreinte vérifiée. **La restitution des
quinze préférences reste à vérifier**, malgré une première écriture attestée.

## Résultats conservés

Les huit passages retenus utilisent des processus neufs, les caches conservés
et le même trajet prescrit de 60 secondes. Les quatorze contrôles passent ; les
données physiques, poses, profils, valeurs solaires et compteurs correspondent
exactement, dans chaque paire et entre les quatre paires. Terrain : 80 tuiles
avant, 86 après. Le contrôle de navigation reste actif à chaque pas ; aucun
événement synthétique ni observateur polaire n'est injecté dans cet essai.

Les durées détaillées et les empreintes sont dans le rapport archivé. Les
réductions par phase sont descriptives : les cinq paires prévues ne sont pas
terminées, aucun agrégat de qualification n'est calculé. Les deux phases d'une
paire ne constituent pas deux observations indépendantes. Les anciens essais
ne sont pas ajoutés à cette série ; l'ancienne paire A71/M86 reste exclue.

Médianes des trois lots de sondes par phase, en millisecondes :

| Paire | Ordre | A avant / après | M avant / après | Réduction avant / après |
| --- | --- | ---: | ---: | ---: |
| 1 | A/M | 75,1 / 78,7 | 10,0 / 8,7 | 86,7 % / 88,9 % |
| 2 | M/A | 82,8 / 91,1 | 9,1 / 9,3 | 89,0 % / 89,8 % |
| 3 | A/M | 74,8 / 80,8 | 14,1 / 9,2 | 81,1 % / 88,6 % |
| 4 | M/A | 81,4 / 85,8 | 9,5 / 10,7 | 88,3 % / 87,5 % |

Ces mesures portent sur des sondes de calcul solaire hors mouvement. Elles
n'établissent pas un gain de fluidité générale, de FPS, de mémoire ou d'énergie.
M demeure désactivé par défaut ; aucune adoption générale ni autre scène.

## Restitution et point ouvert prioritaire

La réinstallation de l'APK entrant est vérifiée :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
La première écriture des quinze valeurs sauvegardées réussit avec pause du
programme et origine attestées, puis dix secondes d'attente. Une écriture
ultérieure, dans la preuve de redémarrage, échoue : `Explicit debugger pause
witness missing`. Les deux preuves de redémarrage ne sont donc pas acquises.
Cela ne démontre ni une perte des valeurs, ni leur restitution complète.

Le réglage USB revient à sa valeur initiale 0. Les connexions possédées et les
enfants locaux sont fermés ; aucune fin de processus distant supplémentaire
n'est prétendue. 876 commandes instrumentées sans échec de commande ; fenêtre
observée de 31 min 23 s, sous le plafond de 55 minutes. L'échec de restitution
est distinct du refus thermique. Les trois APK PC complets sont conservés
provisoirement avec la sauvegarde privée ; ne pas les supprimer avant clôture
de la restitution. Aucune préférence brute ou clé personnelle n'est versionnée.

## Prochaine action

Préparer localement une vérification de restitution uniquement, puis demander
un accord borné : contrôler l'APK entrant, lire les quinze valeurs sauvegardées
sur deux démarrages neufs, sans installation ni écriture explicite de réglage.
Si elles diffèrent, conserver le refus et préparer une réparation distincte.
Ne pas relancer la cinquième paire ni une autre scène. Les témoins initiaux et
le refus restent immuables, même si une récupération ultérieure réussit.

Preuves : dossier privé
`outputs/progressive-terrain/solar-active-demand-guard-local-2026-10-31/runs/series-a53-grindelwald-20261031-active-one`,
rapport et archive compacte dans
`docs/research/experiments/solar-guarded-grindelwald-a53-2026-10-31`.
