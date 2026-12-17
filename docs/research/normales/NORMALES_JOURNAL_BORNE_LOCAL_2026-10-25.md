# Journal borné et garde observable — validation locale du 25 octobre 2026

La journalisation pendant la mesure passe en mémoire bornée. Le coût des gardes refusées est désormais conservé ; le rejeu natif accepte les terminaisons CRLF et inclut les reçus du canal de contrôle. **40 tests locaux et une nouvelle fenêtre réelle locale de 60 secondes réussissent.** Aucun essai A53 n’a été relancé et aucun gain de rendu sur téléphone n’est revendiqué.

## Correction

Le pilote A53 précédent avait refusé la cinquième lecture sur la garde PC de 5 ms. Son journal écrivait un fichier à chaque événement et ses statistiques ne conservaient que les gardes réussies. Ce refus reste intact ; sa durée fautive exacte et la cause racine du retard ne sont pas reconstruits rétrospectivement.

`BufferedJournal.append()` sérialise immédiatement une copie de chaque événement et ne touche pas au système de fichiers. La sérialisation et l’ajout restent dans le coût mesuré de la garde : le plafond de **5 ms est conservé**. Le journal est limité à **16 Mio sérialisés, 8 192 événements et 4 Mio par événement**. Ces limites portent sur les données sérialisées, pas sur une mesure du tas JavaScript. Un débordement ou une erreur de sérialisation est terminal ; le préfixe accepté et le refus sont conservés, sans admettre un résultat incomplet.

Après la collecte et la fermeture des ressources, les événements sont enregistrés en fragments JSONL, normalement proches de 256 Kio ; un événement plus gros reste indivisible et borné à 4 Mio. Le manifeste conserve séquences, tailles, empreintes et état du journal. Une sauvegarde partielle, tardive ou marquée en échec est refusée au chargement. Le plan réserve cinq secondes à cette sauvegarde dans les 150 secondes globales ; les réserves natives restent distinctes. Une erreur ne déclenche aucun nouvel essai appareil.

La garde conserve à présent le nombre de tentatives, les refus, les coûts cumulés et maximaux de toutes les tentatives mesurables, ainsi que le coût et la cause du dernier refus. Les anciens champs de succès sont conservés avec leur sens initial. Si l’horloge elle-même devient illisible, une durée indisponible reste explicitement inconnue. Le dépassement de 5 ms reste un arrêt, avec retrait des écouteurs et nettoyage.

Le rejeu accepte uniquement un JSON canonique ASCII, sans champ dupliqué, terminé par une seule ligne LF ou CRLF. Les octets natifs sauvegardés ne sont jamais réécrits. L’emballage inclut les événements de présentation/horloges **et** les réponses du canal de contrôle et vérifications du DEX. Il accepte le nouveau journal vérifié et les anciens fichiers numérotés ; un dossier mélangeant un manifeste de journal et des fichiers numérotés est refusé. Une capture refusée reste refusée, même si son emballage et ses octets sont corrects.

## Vérifications

Les **34 tests Node et six tests Python** passent. Ils couvrent le montage complet avec temps virtuel, les limites de la garde, son coût fautif exact, l’invalidation du document, le journal sans écriture pendant l’ajout, la copie immédiate des valeurs, les plafonds mémoire/nombre/taille, les sauvegardes échouées ou tardives, les altérations d’empreinte, les terminaisons CRLF, les JSON ambigus, l’inclusion des reçus de contrôle et les fermetures. Les quatre paquets CRLF du véritable essai A53 antérieur sont relus sans changer leurs octets. Des fixtures au format natif testent le contrat ; elles ne constituent pas une nouvelle observation Android.

Une nouvelle fenêtre avec **Chromium, WebSocket, JVM et de vrais processus Node** a terminé :

| Élément local                     |                                 Résultat |
| --------------------------------- | ---------------------------------------: |
| Fenêtre de dessins                |                              60 secondes |
| Soumissions de dessins            |                                    3 601 |
| Ancrages d’horloge                | 12, dont quatre paquets simulant Android |
| Lectures de présentation simulées |                                      183 |
| Processus de commande locaux      |                  199, dont 16 aux bornes |
| Gardes réussies / tentées         |                                553 / 553 |
| Refus de garde                    |                                        0 |
| Maximum de garde observé          |                                0,1448 ms |
| Événements du journal             |                                    1 712 |
| Données sérialisées               |                         4 638 938 octets |
| Fragments de journal              |                                       19 |
| Sauvegarde après mesure           |                               14,4981 ms |

Lecteur, enfants de commande, socket, contexte et navigateur sont confirmés fermés. Le journal restitue exactement les événements et le résultat original, hors reçu ajouté après sa sauvegarde. Le rejeu des réponses et l’analyse conditionnelle passent. Les identités Android, les valeurs d’horloge et les présentations de cette fenêtre restent simulées ; ces durées locales ne mesurent pas le téléphone.

Cette réussite ne détermine pas rétrospectivement la cause des deux anciennes interruptions locales à 250 ms. Elle ne garantit pas non plus qu’une garde restera sous 5 ms dans toute condition de charge ; un futur refus restera conservé et invalidant.

## État livré et suite

Nouveau lot : `outputs/progressive-terrain/normal-buffered-measurement-local-2026-10-25`. Reçus : `preparation.json`, `quality.json`, `journal-roundtrip.json`, `run-buffered-window`, `reviewed-buffered-window`. Les sources du collecteur et du lanceur exécutées pendant cette fenêtre n’ont pas changé ensuite. Rapport et relais accompagnent l’archive dérivée `docs/research/experiments/buffered-measurement-local-2026-10-25`.

Le lanceur et le plan ont une nouvelle portée : `reference-native-joint60-buffered-pilot-v1`. La porte d’entrée demande `--authorized-buffered-joint-pilot` et un nouvel accord humain lié à l’empreinte exacte du plan. Aucun accord appareil n’est créé dans ce lot. Les limites des présentations (250 ms), des inspections complètes (deux secondes), du lecteur interactif (75 secondes, stdin conservé), de la fenêtre et de la fermeture restent actives. Le plan conserve toute installation, copie téléphone, ouverture d’application, remise à zéro et réessai natif automatique à faux.

La prochaine étape est un nouveau pilote de référence sur l’A53, après accord sur ce plan préparé. Il faudra d’abord obtenir une fenêtre native complète, puis poursuivre les qualifications physiques avant une comparaison de performance. Aucun FPS ni gain candidat n’est calculé ici.

Les refus et journaux privés du pilote A53 antérieur restent sur le PC, avec leurs empreintes vérifiées. Les copies privées utilisées par les tests ne sont pas incluses dans Git. Aucun APK ni pack n’est créé ou dupliqué. Les cinq espaces de travail et les travaux étrangers sont préservés. Produit inchangé depuis `246576253c74b5b60306a1b41424551107e232d4` ; les 2 015 tests/172 fichiers et contrôles antérieurs sont réutilisés par identité. Les sept défauts historiques de formatage restent ouverts, sans revendication de contrôle produit global vert. Commit local uniquement, aucun push.
