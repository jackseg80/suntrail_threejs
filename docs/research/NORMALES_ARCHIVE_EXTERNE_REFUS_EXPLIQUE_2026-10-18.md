# Archive externe conservée : refus expliqué par le profil de métadonnées

Le 18 octobre 2026, sur la base `73dfbe5000abc369c3147b8f4f4b1a462a649c26`,
un outil distinct lit uniquement le dossier synthétique conservé par le dernier
essai. Aucune création de fichier sur l'A53, installation, suppression, arrêt
d'application, modification de réglage ou nouvelle tentative de restauration.
La continuation utilisateur couvre cette inspection en lecture seule ; aucun
nouvel accord d'écriture téléphone n'est revendiqué.

La collecte enregistre et synchronise le flux brut sur le PC avant l'inventaire.
Son nom et son dossier de sortie sont fixes, son ouverture exclusive, son plafond
256 Kio ; les liens de répertoire sont refusés. Si cette écriture échoue,
l'inventaire ne démarre pas. Le parseur strict et sa dépendance restent identiques.
Un second lecteur, uniquement descriptif, examine les chemins synthétiques connus,
les types réguliers et les petits contenus sans extraction sur disque. Il ne
qualifie jamais une restauration et ne remplace pas l'admission stricte.

Douze tests locaux passent avant toute lecture native. Les sources préparées
sont empreintées, puis six lectures vérifient modèle A53, déverrouillage, état
thermique et absence de guidage/REC dans les services des trois applications.
Une seule commande `tar --selinux -cf` lit ensuite le dossier externe existant.
Sept commandes natives au total, aucun réessai, environ une seconde et demie.
Les deux conducteurs de retour précédents et le dernier conducteur externe
consommé ne sont ni modifiés ni relancés.

Le flux récupéré fait 19 968 octets et son SHA-256 est
`d7e142e1a8b99bc53b6413545aa8cbf7a69249c720bc92910780b552dbf9fd74`,
identique à celui de l'archive refusée précédemment. Cette identité permet donc
d'expliquer ce refus antérieur avec les octets désormais conservés. Les 11 entrées
attendues sont présentes ; les quatre fichiers ont exactement le contenu
synthétique A préparé. Aucun contenu de données utilisateur n'est identifié.

Les étiquettes SELinux ne sont pas absentes : les 11 entrées portent
`u:object_r:media_rw_data_file:s0:c213,c257,c512,c768`, alors que la politique
externe exigeait `u:object_r:media_rw_data_file:s0`, observé auparavant à la racine
de stockage. Cette politique uniforme ne représente donc pas les entrées de ce
dossier d'essai. D'autres écarts apparaissent également :

| Métadonnée        | Supposée par le profil externe | Observée dans l'archive synthétique              |
| ----------------- | ------------------------------ | ------------------------------------------------ |
| UID               | 10469                          | 10469 partout                                    |
| GID               | 1078 partout                   | 1078 pour `.`, 10469 pour les dix autres entrées |
| Mode des dossiers | 2770                           | 0770                                             |
| Mode des fichiers | 0660                           | 0660                                             |
| Dates et contenus | Référence synthétique A        | Identiques                                       |

La comparaison stricte continue à refuser cette archive. Ce refus ne prouve pas
une corruption des contenus ; il expose une hypothèse de métadonnées trop uniforme
dans notre protocole. Aucune acceptation générale des étiquettes ou des droits
n'est ajoutée. Le futur contrôle devra distinguer le profil de la racine et celui
des entrées effectivement observées, dans un périmètre synthétique précisément
borné, puis vérifier le retour à ces métadonnées exactes.

Deux tests sur l'archive native sont ajoutés aux douze premiers : quatorze passent.
Ils reproduisent le refus strict, vérifient les contenus, les étiquettes, modes et
groupes observés, ainsi que l'identité entre reçu, événement de lecture et ancienne
empreinte refusée. Les sources utilisées pour la lecture native sont inchangées.
La collecte avant validation est raccordée à cet outil de lecture ; son transfert
à un futur conducteur de retour reste à faire. Aucun nouveau test de retour n'est
préparé dans ce lot.

Le flux brut non qualifié reste localement dans
`outputs/progressive-terrain/normal-android-archive-capture-local-2026-10-18/native-read/external-live-unqualified.tar`.
Il est exclu de l'archive Git ; son chemin et son empreinte sont conservés pour le
protéger lors des reprises/nettoyages. Les résultats structurés et journaux sont
archivés, sans noms d'applications étrangères ni sauvegarde de données réelles.
Le produit, les dépendances, les APK et les autres travaux des cinq espaces Git
sont préservés. Contrôles produit antérieurs réutilisés ; les sept défauts de
formatage historiques restent signalés. Commit local uniquement, sans push.

CE et DE restent acquis pour leurs essais synthétiques. L'externe n'a toujours
pas de retour validé. La restauration de données réelles, le verrouillage global
et les mesures CPU/mémoire/fluidité restent ouverts ; aucun gain nouveau.

Preuves : [analyse et écarts par entrée](experiments/android-archive-capture-local-2026-10-18/assessment.json.gz),
[résultat de lecture](experiments/android-archive-capture-local-2026-10-18/native-read/result.json.gz),
[tests](experiments/android-archive-capture-local-2026-10-18/tests-qualified.log.gz),
[revue](experiments/android-archive-capture-local-2026-10-18/review.json.gz).
