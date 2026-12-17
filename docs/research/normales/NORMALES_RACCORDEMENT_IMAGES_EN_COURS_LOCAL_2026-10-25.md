# Raccordement conditionnel des images en cours — 25 octobre 2026

Une nouvelle règle conditionnelle raccorde les parties achevées des relevés intermédiaires, en exigeant la confirmation des images encore en cours. **74 tests passent**, JavaScript et Python donnent les mêmes décisions sur 22 cas, et une fenêtre réelle locale de **60 secondes** réussit avec **88 images en cours simulées puis confirmées**. Aucun essai A53 n’est lancé ; le précédent reste refusé.

## Contrat explicite

Le nouveau profil est `resolved-pending-fifo-conditional-v1`. Il remplace, dans cette préparation seulement, la comparaison entre relevés entièrement achevés par un raccordement de chaque relevé adjacent. Les anciennes sources et leurs refus restent intacts.

1. Chaque réponse garde le format strict à 127 emplacements, la période stable, les champs numériques exacts et les limites de taille. Les images achevées doivent avoir des instants de présentation strictement croissants et des clés sans ambiguïté. Les triplets déjà observés doivent rester identiques.
2. Une image en cours n’est exploitable comme promesse que si seul son instant de présentation est indéterminé, avec les deux autres champs connus. Sa clé est la paire « instant demandé, instant prêt ». Sa stabilité et son unicité sont des **hypothèses explicites du nouveau contrat**, pas une propriété physique universelle démontrée. Un instant demandé nul reste permis lorsque l’autre champ identifie la promesse.
3. Les images en cours doivent être en fin d’historique actif. Au relevé suivant, chaque promesse doit persister à l’identique ou apparaître achevée avec cette même paire, dans le même ordre. Disparition, changement, ambiguïté ou retour à l’état en cours d’une clé déjà achevée : refus. Aucun instant indéterminé n’entre dans le comptage.
4. Les parties achevées adjacentes doivent partager un suffixe/préfixe **exact de triplets**, avec au moins un élément commun. La suppression d’un préfixe n’est permise que si le tampon est plein, images en cours comprises. Les nouvelles présentations suivent strictement la dernière précédente ; les clés et instants déjà vus restent stables dans toute la collecte.
5. Pour calculer les bornes conditionnelles de la fenêtre, les contrôles entièrement achevés avant et après restent requis, sans promesse non résolue à la fin. Une chaîne raccordée ne remplace donc pas les contrôles de bornes, d’identité, d’image, d’horloges ou de fermeture.

Le suivi reste borné à 512 réponses, 8 Mio de données brutes, 127 emplacements par réponse et au plus 65 024 enregistrements achevés mémorisés dans chacun des deux index de cohérence. Les autres budgets restent actifs : 250 ms par lecture avec analyse, garde de 5 ms, durée/gap du collecteur et 150 secondes globales. Le journal en mémoire bornée, sa sauvegarde après fermeture et le lecteur interactif ne sont pas assouplis.

La règle établit une cohérence **sous ces hypothèses**. Elle ne prouve ni l’exhaustivité physique de l’historique, ni la précision des horodatages, ni la correspondance avec les dessins WebGL. Les champs d’admission native, de calibration et de performance restent faux ; aucun FPS ni gain candidat n’est calculé.

## Vérifications locales

Les **60 tests Node et 14 tests Python** couvrent le montage complet et la règle. Les 22 cas communs produisent exactement les mêmes transitions et codes de refus dans les deux langages : démarrage avec tampon partiel, roulement plein, promesse persistante puis confirmée, perte ou modification, doublon, réordonnancement, clé inconnue, retour à un état en cours, vraie rupture et période modifiée. Les tests de fenêtre conservent un oracle indépendant de 7 200 instants dans les bornes conditionnelles et refusent un comptage si la borne initiale manque ou si une promesse reste ouverte à la fin. Un historique immobile ne devient pas un FPS.

Les cinq réponses A53 déjà sauvegardées sont relues **sans modifier leurs octets ni leur résultat historique**. La nouvelle règle conditionnelle retrouve les recouvrements `[0, 3, 34, 73, 90]` et confirme les trois promesses. JavaScript et Python concordent. Ce contrôle ne fournit pas les 55 secondes manquantes, les contrôles après ni une mesure native complète : l’ancien essai reste refusé.

Une nouvelle fenêtre avec Chromium, WebSocket, JVM et de vrais processus Node a ensuite terminé :

| Élément local                      |                                 Résultat |
| ---------------------------------- | ---------------------------------------: |
| Fenêtre de dessins                 |                              60 secondes |
| Soumissions de dessins             |                                    3 601 |
| Relevés simulés de présentation    |                                      179 |
| Processus de commande locaux       |                  195, dont 16 aux bornes |
| Relevés entièrement achevés        |                                       91 |
| Images en cours confirmées ensuite |                                       88 |
| Images encore en cours à la fin    |                                        0 |
| Ancrages d’horloge                 | 12, dont quatre paquets simulant Android |
| Gardes / refus                     |                                  541 / 0 |
| Maximum de garde                   |                                0,1316 ms |
| Événements du journal              |                                    1 684 |
| Données du journal                 |                         4 605 259 octets |
| Sauvegarde après mesure            |                               21,3179 ms |

Le collecteur et l’analyse Python retrouvent exactement la même chaîne. Le journal restitue les événements et le résultat, hors reçu ajouté après sa sauvegarde. Les octets des réponses sont vérifiés ; lecteur, enfants de commande, socket, contexte et navigateur sont fermés. Les données Android, horloges et présentations de cette fenêtre restent simulées, et les hypothèses d’alignement ne sont pas qualifiées physiquement.

## État livré

Lot : `outputs/progressive-terrain/normal-pending-bridge-local-2026-10-25`. Fichiers centraux : `chain.mjs`, `chain.py`, `presentation-collector.mjs`, `window.py`, `history-policy.json`, `verify-link.mjs`, `session.mjs` et le nouveau lanceur. Reçus : `quality.json`, `parity-result.json`, `native-prefix-result.json`, `journal-roundtrip.json`, `run-pending-window`, `reviewed-pending-window`. Les sources de collecte utilisées pour cette fenêtre n’ont pas changé ensuite.

Le plan a une nouvelle portée `reference-native-joint60-resolved-pending-pilot-v1`, avec une porte d’entrée `--authorized-resolved-pending-pilot`. Il est épinglé avec le profil et les deux implémentations ; aucun fichier d’autorisation natif n’est créé. Un futur pilote de référence A53 devra faire l’objet d’un accord sur ce contrat préparé. Les autorisations des essais précédents restent consommées et aucun réessai automatique n’est prévu.

L’archive dérivée est `docs/research/experiments/pending-bridge-local-2026-10-25`. Les données natives sources et leurs copies privées de test restent sur le PC, exclues de Git et vérifiées par empreintes ; seuls les diagnostics dérivés sont archivés. Aucun APK ni pack n’est construit ou dupliqué. Les cinq espaces de travail et les modifications étrangères sont préservés.

Les sources produit sont inchangées depuis `246576253c74b5b60306a1b41424551107e232d4` ; les 2 015 tests/172 fichiers et contrôles antérieurs sont réutilisés par identité. Les sept défauts historiques de formatage restent ouverts, sans revendication de contrôle produit global vert. Commit local uniquement, aucun push.
