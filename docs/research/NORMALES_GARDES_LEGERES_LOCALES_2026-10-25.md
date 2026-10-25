# Gardes légères et propriété aux bornes — validation locale du 25 octobre 2026

Le nouveau contrat sépare les inspections natives complètes des lectures effectuées pendant le rendu. Le conducteur local passe une fenêtre Chromium/JVM réelle de 60 secondes, avec 32 tests réussis. Les propriétaires natifs, les présentations et les valeurs d’horloge Android sont simulés. Aucun ADB, téléphone, APK ou réglage n’a été utilisé/modifié dans ce lot. Three.js reste retenu ; aucun gain de fluidité n’est admis.

## Résultat local vérifié

- 24 tests Node et 8 Python : changements d’identité valides ou malformés aux bornes, perte/remplacement du document, annulation, délai, fermeture, encodage et fraîcheur des témoins.
- Chromium, WebSocket et pipes JVM réels : 60 000 ms, 3 601 appels de rendu, 12 ancres et 230 relevés de présentation simulés.
- Exactement deux inspections complètes simulées, avec attente de 335 ms chacune. Ce délai simule un coût : il ne représente pas une inspection native complète de processus/fenêtre/buffer.
- Garde documentaire locale maximale observée : 0,1689 ms, sous sa limite de 5 ms. Cette mesure concerne cet essai sur le PC, pas l’A53.
- Couverture d’historique conditionnelle progressive ; bornes calculées de 7 197 à 7 202 instants simulés. Le générateur utilise une relation d’horloge modélisée ; ce comptage ne constitue aucune preuve d’indépendance physique ou de FPS.
- Lecteur arrêté avec acquittement et sortie du processus local ; module retiré, observateurs propres supprimés, CDP détaché, navigateur/contexte possédés fermés.

Le collecteur de présentations et le calcul d’horloges précédents restent inchangés. Les contrôles de séquence, d’octets, de chevauchement suffixe/préfixe et de fin fraîche continuent de s’appliquer. L’analyse hors ligne est renforcée après l’essai sur les mêmes reçus : l’ancien résultat est conservé, le nouveau résultat est identique, et les huit tests Python vérifient les refus de fraîcheur. Le runtime du conducteur n’a pas changé après la fenêtre réelle ; seuls les tests supplémentaires et l’analyse hors ligne ont évolué.

## Nouveau contrat de fraîcheur

| Phase                                  | Preuve et portée                                                                                                   |          Limite |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------: |
| Avant le lecteur d’horloges            | Inspection complète processus/fenêtre/buffer, liée à l’attachement et au document                                  |             2 s |
| Avant/après chaque lecture de latence  | État local du document surveillé par événements CDP ; identité native seulement référencée à l’inspection initiale |  5 ms par garde |
| Lecture de latence                     | Une commande encodée avec pipefail, décodage, gardes et persistance                                                | 250 ms au total |
| Après la fenêtre et l’arrêt du lecteur | Nouvelle inspection complète ; identité native devant correspondre à la première                                   |             2 s |

Les inspections complètes restent hors de la fenêtre et hors de la durée de vie utile du lecteur d’horloges : la première précède sa création, la dernière suit sa fermeture. Le conducteur conserve 110 secondes globales, dont 3 de nettoyage, et refuse de commencer les dessins s’il ne reste pas 95 secondes pour les phases réservées. Le lecteur conserve sa durée de vie de 75 secondes ; les réserves vérifiées passent à 69,75 secondes après sa création puis 68 secondes avant les dessins.

Les déclarations d’identité présentes dans les reçus du collecteur sont des références à la première inspection. Chaque reçu indique `nativeOwnerRefreshedForThisRead:false`, la source `before-boundary-reference` et le profil `native-ownership-at-boundaries-live-document-events-v1`. Elles ne deviennent jamais des mesures natives fraîches par simple copie. L’analyse vérifie aussi que les témoins documentaires sont horodatés dans le relevé correspondant, liés à son contexte et à son époque, et que les deux inspections encadrent toute la collecte.

Les événements observés sont ceux disponibles dans le canal CDP existant : création/destruction de contexte, effacement des contextes et détachement. Un remplacement du contexte par défaut du cadre lié invalide immédiatement le lot ; un événement d’un autre document ne rafraîchit aucune propriété native. Le profil ne prétend pas observer continuellement tous les événements possibles de cadre/loader, ni tout changement natif qui surviendrait puis disparaîtrait entre les inspections. `continuousNativeIdentityQualified` reste faux.

## Transport et limites

La commande de latence est une lecture unique `SurfaceFlinger --latency` de la couche exactement liée, en mode `shell -n -T`, transportée en base64 avec pipefail. Aucun reset d’historique, dessin supplémentaire ou découverte implicite. Plafonds : 24 Kio encodés / 16 Kio décodés par réponse ; 8 Mio de transfert encodé et 8 Mio décodés cumulés ; 512 relevés au maximum. Un code non nul, stderr, sortie non canonique, commande non terminée ou dépassement invalide le lot. La fermeture refuse une confirmation si une fonction possédée reste en cours ; aucune terminaison distante n’est déduite d’un arrêt de client local.

La garde est locale : elle n’effectue aucune requête CDP additionnelle ni lecture native de propriété pendant les dessins. Les hypothèses FIFO, stabilité/unicité de l’historique, domaine d’horloge, précision/dérive, lien au contenu WebGL et indépendance physique restent à qualifier. Les admissions native, calibration et performance restent fermées.

## Conservation et suite

Sources/reçus : `outputs/progressive-terrain/normal-boundary-guards-local-2026-10-25`. Archive : `docs/research/experiments/boundary-guards-local-2026-10-25`. Pas de copie d’APK/pack ni de push ; cinq espaces Git et travaux étrangers contrôlés à la clôture.

Les sources produit restent identiques à `246576253c74b5b60306a1b41424551107e232d4` : réutilisation des 2 015 tests / 172 fichiers antérieurs. Sept défauts historiques de formatage restent ouverts ; pas de contrôle produit globalement vert revendiqué.

Prochaine action locale : raccorder les captures natives complètes aux deux bornes et la lecture native de latence à ce conducteur, avec un nouveau manifeste. Le callback complet à 2 secondes et la cadence de lecture ne sont pas qualifiés sur l’A53 par cet essai. Les anciens contrats et accords natifs restent clos et inchangés. Ne pas appliquer `-n` au futur lecteur d’horloges interactif qui reçoit ses commandes sur stdin. Aucun besoin immédiat de l’A53.
