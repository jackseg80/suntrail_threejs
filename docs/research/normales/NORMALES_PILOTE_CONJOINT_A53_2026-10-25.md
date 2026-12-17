# Pilote conjoint de référence sur l’A53 — 25 octobre 2026

L’unique essai autorisé s’est **arrêté sur refus après 6,906 secondes**. Le contrôle léger du document sur le PC a dépassé son plafond de 5 ms ; aucun réessai n’a été lancé. La fermeture des ressources possédées est confirmée. **La fenêtre de référence de 60 secondes n’est pas validée, aucun FPS ni gain candidat n’est calculé.**

## Accord et état initial

Réponse humaine : « Oui, lance le test de référence », à la question du nouveau pilote de 60 secondes, 150 secondes maximum, arrêt au premier refus sans réessai, puis nettoyage. Plan inchangé : `outputs/progressive-terrain/normal-native-joint-launcher-local-2026-10-25/plan.json`, SHA-256 `17253a1813459b0cade88b8bdde66b9daa8bc4bc8af4ae391d53b47bb0803412`. Essai consommé : `reference-20261025-one`.

L’A53 SM-A536B/Android 36 est reconnu et déverrouillé. Banc a été mis au premier plan conformément à la demande humaine antérieure de l’ouvrir nous-mêmes. Le précontrôle du pilote vérifie à nouveau l’appareil, l’éveil, le verrouillage, l’absence de service de guidage/enregistrement et l’identité de l’APK. Au précontrôle : batterie 29 %, température 22,3 °C. L’APK de référence et le lecteur DEX préexistant correspondent aux empreintes attendues ; aucune installation ni copie sur le téléphone n’est demandée ou effectuée.

Le pilote utilise le lanceur commité sans changement, avec ses limites préparées. Aucune simulation n’est substituée aux commandes natives. Les accords précédents ne sont pas réutilisés ; ce nouvel accord est désormais consommé.

## Résultats partiels vérifiés

- Le contrôle d’image initial retrouve l’empreinte de référence attendue.
- L’inspection complète avant fenêtre dure **1 098,353 ms**, sous son plafond de deux secondes. Le rejeu des huit réponses brutes restitue exactement l’identité du processus et de la couche déclarée.
- **Quatre lectures natives de présentation** se terminent : **120,075 ; 127,297 ; 136,540 ; 125,267 ms**, coût collecté compris. Les quatre restent sous 250 ms. Le décodage des réponses et les empreintes correspondent exactement aux octets du collecteur.
- **Deux paquets natifs d’horloges avant fenêtre** sont reçus et rejoués avec l’identité/nonce/boot attendus. Il n’y a aucun paquet après fenêtre, ni seconde inspection complète.
- Au début de la cinquième lecture, une garde légère du document dépasse 5 ms. Cette lecture n’émet pas de nouvelle commande de présentation. Le collecteur invalide la fenêtre et annule l’opération de rendu documentaire.

Ces quatre lectures montrent seulement que le transport natif a respecté son plafond sur ces quatre appels. Elles ne prouvent ni sa stabilité pendant 60 secondes, ni l’alignement physique des horloges, ni une amélioration du rendu. Les deux refus locaux précédents restent conservés séparément.

## Cause du refus et limites du diagnostic

`DocumentGuard.snapshot()` inclut dans son coût la copie de son état et l’appel synchrone au journal. Dans le lanceur, chaque événement est écrit immédiatement dans un fichier du PC. Le plafond refusé porte donc sur cette garde côté PC, et non sur une lecture Android trop lente. La cause racine du retard — écriture, ordonnancement, autre activité locale — n’est pas établie.

Le code met à jour ses statistiques **après** le test de durée. Son maximum enregistré de **0,5824 ms** porte seulement sur les 15 gardes réussies et ne contient pas celle qui a échoué. La durée exacte du contrôle fautif n’a pas été conservée ; le refus établit uniquement qu’elle dépasse 5 ms. Ce maximum ne doit donc jamais servir à déclarer l’ensemble des gardes conforme.

Les paquets bruts du lecteur natif se terminent par CRLF, format accepté par le lecteur en direct. Le rejeu hors ligne complet préparé exige actuellement LF seul. Il faut corriger cette compatibilité sans modifier les octets archivés ni accepter de JSON ambigu. L’assemblage hors ligne devra également inclure les reçus du canal de contrôle exigés par le vérificateur, en plus des événements documentaires. Ces points sont ouverts pour la prochaine préparation locale ; aucun ancien reçu n’est réécrit et aucun plan autorisé n’est modifié dans ce lot.

## Fermeture et conservation

Le lecteur distant répond à l’arrêt et son enfant ADB sort avec code zéro. Le module temporaire est retiré, la session/socket sont fermés, les commandes ponctuelles n’ont plus d’enfant en cours et le canal de contrôle est fermé. La seule redirection créée est retirée après contrôle de possession ; son absence et la préservation des redirections préexistantes sont vérifiées. Aucune terminaison distante supplémentaire n’est déduite d’un simple arrêt de processus local.

Les **quatre tests locaux de l’audit partiel** passent, notamment le refus d’octets altérés, d’un nonce différent, d’une réponse manquante ou d’une fermeture non confirmée. Ils ne sont pas des réessais téléphone. Les 27 tests du montage précédent sont réutilisés par identité des sources. `partial-audit.json` distingue explicitement `auditPassed: true` de `experimentPassed: false`.

Reçus locaux : `outputs/progressive-terrain/normal-native-joint-pilot-a53-2026-10-25`. Les 257 journaux bruts du pilote restent dans `outputs/progressive-terrain/normal-native-joint-launcher-local-2026-10-25/runs/reference-20261025-one`. Les journaux système bruts du téléphone sont conservés sur le PC et exclus de l’archive Git ; leurs chemins et empreintes sont épinglés. L’archive dérivée est `docs/research/experiments/native-joint-pilot-a53-2026-10-25`.

## Suite

La prochaine action est locale : rendre observables les coûts des gardes refusées, traiter le coût du journal sans relâcher le plafond, et corriger le rejeu/emballage des reçus natifs. Aucun nouvel essai A53 n’est lancé dans ce lot ; il faudra une nouvelle préparation vérifiée et un accord si le plan ou l’essai change. Le téléphone peut être débranché pour cette préparation.

Toutes les admissions physiques, de calibration, d’indépendance et de performance restent fausses. Les sources produit sont inchangées depuis `246576253c74b5b60306a1b41424551107e232d4` ; 2 015 tests/172 fichiers et les contrôles précédents restent réutilisés par identité. Sept défauts historiques de formatage subsistent, sans revendication de contrôle produit global vert. Les cinq espaces de travail et les travaux étrangers sont préservés ; commit local uniquement, aucun push.
