# RG direct — APK et comparaison préparés, 29 octobre 2026

Un unique nouvel APK candidat « SunTrail Banc » est préparé et signé avec la
clé debug du banc existante. Aucun accès téléphone, installation ou changement
produit dans ce lot. La référence mémoire précédente est réutilisée ; elle est
distincte de l'APK entrant à restaurer.

| Rôle | SHA-256 | Taille |
| --- | --- | ---: |
| Référence mémoire réutilisée | `c31470f0e6bf538420be8f8fa3de0b065230f0c278fbe2f31ede61c0a30892c9` | 7 619 781 octets |
| Nouveau candidat RG direct | `ed777f55909bdbf78de4343ce157ccf8d46d2173c9000c05ce351728d0823245` | 7 619 781 octets |
| Entrant à restaurer | `7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde` | 8 085 860 octets |

Le nouvel APK remplace seulement les assets publics par les bundles de
l'[essai RG direct](NORMALES_RG_DIRECT_LOCAL_2026-10-29.md). DEX, manifeste,
permissions, ressources et assets non publics ont exactement les mêmes contenus
décompressés que la paire précédente. Signature v2, certificat debug inchangé
et alignement vérifiés ; aucune clé de production utilisée ou clé privée archivée.
Aucun build Gradle, projet copié ou pack complet. Les deux APK intermédiaires
créés dans cette seule capsule sont retirés après vérification du fichier signé.

## Plan distinct, gardes conservées

Nouveau scope `banc-five-memory-pairs-direct-rg-v2`, snapshots internes
`banc-direct-rg-paired-memory-snapshot-v2`. L'ancien candidat `ef631e83…`, ses
plans et ses accords ne sont pas acceptés. Empreinte du plan final :
`7c5f9fe185322a8aeab15cfef4ba1e3013d7d53d6ccfbb248f0aa7e406cfe517`.
Deux cent trois sources/preuves, deux outils et les trois rôles APK sont liés au plan.

Même protocole : cinq paires AB/BA/AB/BA/AB, dix passages, quatre états par
passage (chargé, cinq retours chauds, cinq évictions/rechargements, retrait).
Quarante instantanés PSS, contrôles image/cache avant et après, attente fixe
de deux secondes, processus et température contrôlés. Même scène Suisse de
quatre tuiles, mêmes images/hashes et budgets : quinze minutes maximum dont
deux réservées à la restauration, onze installations au plus. Aucun reset,
réglage, trace système ou collecte FPS. Arrêt au premier refus, sans réessai.

Le lecteur mémoire, le coordinateur, les contrôles de scène et l'analyse restent
identiques. Le port garde la signature d'entrée corrigée à trois arguments.
L'APK entrant exact doit être restauré puis vérifié avec son cache, image, UID,
date de première installation et les identités des quatre autres SunTrail.
Une installation d'issue inconnue interdit une mutation aveugle. Un défaut de
fermeture peut laisser un drapeau de restauration à vérifier par les reçus,
comme lors du lot précédent ; aucune correction silencieuse des preuves.

## Vérification locale

Les **39 tests passent**, syntaxe et lint compris. Ils couvrent les quarante
snapshots modélisés, arrêts, changements de processus/scène, restauration,
installation incertaine, plafonds, rôles APK, accords et statistiques. Le vrai
pilote et le transport borné sont aussi exécutés avec Node comme faux téléphone
et un serveur local : les trois rôles, terrain prêt, fermeture, mauvais modèle
et adresse externe. Aucun ADB réel dans ces essais. Le CLI sans accord refuse
avant création de ressources natives.

Les preuves inchangées du RG direct sont réutilisées : 24 réponses worker
identiques octet par octet, 22 images exactes, TypeScript candidat, 384 grilles
dans six tests ciblés, 2 015 tests produit et lint réussis. Les sept défauts de
format historiques restent ouverts ; aucun check global vert revendiqué.

La première collecte des imports a repéré à tort un nom de module dans une
chaîne de test. L'assemblage a été arrêté puis la collecte remplacée par le
lecteur d'imports TypeScript ; les fichiers déjà créés ont été vérifiés avant
reprise. Aucun accès téléphone pendant cette correction locale.

## État et prochaine action

Préparation prête, **aucun gain PSS Android du RG direct mesuré**. Les résultats
partiels de l'ancien candidat restent séparés et conservés. Le lecteur admis
ne nécessite pas un nouveau pilote identique. Pas de changement du moteur
Three.js ou d'adoption produit automatique.

La suite requiert un accord distinct pour cette comparaison sur l'A53 branché,
éveillé et déverrouillé, conformément à CLAUDE.md. Une fois cet accord reçu,
vérifier les empreintes, créer un nouvel identifiant d'essai, lancer une seule
campagne puis auditer les résultats et la restauration. Ne pas réutiliser
les lanceurs déjà consommés des anciens lots.

Capsule locale : `outputs/progressive-terrain/normal-direct-rg-batch-prepared-local-2026-10-29/`.
Preuves versionnées : [manifest](experiments/normal-direct-rg-batch-prepared-local-2026-10-29/manifest.json).
APK, clé privée et réponses natives brutes exclus de l'archive Git. Aucun push.
