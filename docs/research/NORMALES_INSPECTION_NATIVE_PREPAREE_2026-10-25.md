# Inspection native préparée — 25 octobre 2026

L’inspecteur de propriété et son pilote en lecture seule sont préparés et validés localement. Le lancement conjoint de 60 secondes reste fermé : les preuves historiques montrent que son contrôle de propriété complet à chaque lecture n’entre pas dans le budget actuel. Aucun téléphone n’a été utilisé et aucun gain candidat n’est admis. Three.js reste retenu.

## Contrainte identifiée

Les reçus natifs A53 du 22 octobre, dont les empreintes des données brutes sont contrôlées, donnent :

| Lecture historique                                |       Durée |
| ------------------------------------------------- | ----------: |
| Fenêtre Android                                   | 146,1196 ms |
| SurfaceFlinger complet                            |  89,0349 ms |
| Une paire de contrôles                            | 235,1545 ms |
| Deux paires avant/après                           |  470,309 ms |
| Budget actuel d’un relevé de présentation complet |      250 ms |

La relecture du protocole avec ces coûts dépasse déjà le budget avant les lectures de processus et de présentation. Il ne s’agit pas d’un nouveau chronométrage, ni d’une borne absolue pour de futures exécutions : les coûts peuvent varier. Les tests locaux avec inspecteur simulé rapide ne prouvaient pas cette faisabilité native. Le budget n’a pas été augmenté et aucun essai complet voué au refus selon ces coûts n’est lancé.

## Ce qui est prêt

`inspect.mjs` relie le PID, les UID, le groupe principal, l’absence de traceur, l’état du processus et ses ticks de démarrage à un boot précis. Il exige la même durée de vie avant/après l’inspection, une fenêtre Banc unique affichée et visible, son UID et son processus de session exacts, puis une couche buffer identifiée par son nom, son numéro et ses propriétaire PID/UID. Les deux occurrences de cette couche dans le dump historique doivent être cohérentes. Les champs contradictoires ou ambigus sont refusés.

Le replay vérifie le format historique : les données du processus y sont volontairement réutilisées aux deux bornes. Il ne prouve aucune nouvelle continuité sur l’appareil et n’invente aucun document WebView synchronisé. Les blocs pertinents Banc et les empreintes sont conservés ; les anciens dumps complets restent dans leur dossier existant.

Le pilote `run.mjs` est distinct du lanceur de rendu. Son manifeste scellé n’autorise que des lectures : précontrôles A53/SDK/utilisateur, écran réveillé et déverrouillé, absence de service guidage/REC, APK référence et activité Banc exacts, inspection de propriété, puis vérification finale. Budget global 60 secondes, 2 secondes par commande, pré/postcontrôles plafonnés à 15 secondes chacun, 40 commandes et 16 Mio de sortie au maximum. Arrêt au premier refus, un seul essai, sans réessai automatique.

Il ne lance ni rendu, ni lecteur d’horloges, ni module en mémoire, ni redirection ; aucun fichier téléphone, APK, réglage ou cache n’est écrit. Il n’ouvre et n’arrête aucune application. Les processus locaux ADB qu’il possède sont fermés et leur fin est vérifiée. Cette fin ne prouve pas la terminaison d’une commande distante : `remoteTerminationProven` reste faux.

L’entrée exige un accord humain portant sur ce nouveau manifeste de lecture seule. Un ancien accord de fenêtre, un changement de SHA, un autre appareil, une portée élargie ou un identifiant d’essai réutilisé sont refusés. Aucun fichier d’autorisation native n’a été créé dans ce lot ; la préparation locale n’a pas consommé un essai A53.

## Validation et conservation

33 tests passent : replay du format natif, mutations de processus/fenêtre/couche, doublons contradictoires, simulation du pilote entier et de ses refus, contrôle d’autorisation et processus enfants Node locaux réels (pipes, limite de sortie, stderr, délai et fermeture). Ces processus ne sont pas ADB. Le refus initial d’un import de test et celui d’une mutation de fixture qui ne traitait pas CRLF sont conservés et corrigés ; les critères de validation sont renforcés, sans relâchement.

Formatage et ESLint passent. Les sources produit restent identiques à `246576253c74b5b60306a1b41424551107e232d4` : réutilisation des 2 015 tests / 172 fichiers précédents, avec sept défauts historiques de formatage toujours ouverts. Pas de contrôle produit globalement vert revendiqué.

Sources et preuves : `outputs/progressive-terrain/normal-native-owner-prepared-local-2026-10-25`. Archive : `docs/research/experiments/native-owner-prepared-local-2026-10-25`. Les cinq espaces Git et les travaux étrangers sont contrôlés avant/après clôture ; pas de copie d’APK/pack et pas de push.

## Suite concrète

Le prochain essai utile sur l’A53 est ce contrôle unique de propriété en lecture seule, avec Banc déjà ouvert, téléphone branché et déverrouillé. Il permettra de vérifier le format actuel et de publier les coûts actuels, sans répéter le rendu de 60 secondes.

Pour rendre ensuite le dispositif conjoint admissible, il faudra définir des contrôles complets aux bornes et des gardes légères pendant les lectures, en documentant exactement la fraîcheur et les limites de chaque preuve. Ce nouveau protocole reste à préparer ; il n’est ni validé ni autorisé par le présent manifeste. Le plan de fenêtre antérieur et ses accords clos restent inchangés. Domaines d’horloge, indépendance physique, couverture complète, contenu WebGL, calibration et performance ne sont toujours pas qualifiés.
