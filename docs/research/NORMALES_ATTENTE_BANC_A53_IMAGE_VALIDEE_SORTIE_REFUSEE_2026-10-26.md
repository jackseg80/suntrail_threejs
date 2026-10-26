# A53 : disponibilité et image validées, sortie de trace refusée — 26 octobre 2026

La nouvelle tentative autorisée passe le contrôle Android, l’identité de Banc,
**la disponibilité du terrain et l’image initiale native de référence**. Elle
s’arrête ensuite sur la création du sous-dossier prévu pour la trace : Android
renvoie `Permission denied`. Le corps du pilote dure 4,94 secondes. Aucun
enregistrement, fenêtre de rendu mesurée, ancre ou résultat de performance.

## Étape désormais vérifiée sur téléphone

L’APK correspond à la référence attendue. La sonde liée au document retourne
`rendered`, variante `reference` et profil exact. Banc est déjà prêt : une seule
lecture de disponibilité, en 6,07 ms ; ce passage ne mesure pas un démarrage lent
de l’A53. Le contrôle d’image suivant passe avec l’empreinte native attendue
`fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427`.
Le chemin de préparation corrigé est donc franchi sur l’appareil, sans modifier
sa garde de snapshot. Le cas de chargement retardé reste démontré localement.

## Refus suivant et nettoyage

La lecture encodée du service Perfetto réussit en 265,11 ms et les sources
requises sont reconnues. La commande de création de
`/data/misc/perfetto-traces/suntrail-ft-<nonce>` échoue en 106,54 ms, code 1.
Le pilote s’arrête immédiatement, avant toute commande de démarrage de trace.

Le champ d’écriture reste **inconnu (`null`)** : aucune création de répertoire
n’est confirmée et aucune vérification supplémentaire du chemin n’est lancée
après ce refus. La cause précise Unix/SELinux n’a pas été relevée sur le Samsung.
L’échec de la commande n’est pas transformé en preuve de modification nulle.

Module retiré, session et socket fermés, processus locaux de contrôle et de
transport fermés, port possédé retiré après contrôle de propriété ; liste finale
de redirections vide comme à l’entrée. Journal complet, originaux privés conservés.
Aucun APK ni réglage modifié par le conducteur. L’accord unique est consommé.

## Correction à préparer localement

Les politiques AOSP distinguent les droits de lecture/retrait du shell et ceux
de création de fichiers du domaine Perfetto dans ce répertoire. Elles ne
justifient pas l’hypothèse d’un sous-dossier privé créable par une commande shell.
[Politique shell Android 16](https://android.googlesource.com/platform/system/sepolicy/+/android16-release/private/shell.te),
[politique Perfetto](https://android.googlesource.com/platform/system/sepolicy/+/android16-release/private/perfetto.te).

La voie à préparer est un fichier à nom unique créé directement par le service,
avec `write_into_file` et `output_path`. Le code amont Perfetto v49 ouvre cette
sortie exclusivement et refuse un fichier déjà présent, puis fixe ses permissions
de lecture. Cela implique un nouveau contrat de propriété du fichier et de son
créateur, distinct de celui du client shell.
[Création de sortie dans Perfetto v49](https://raw.githubusercontent.com/google/perfetto/v49.0/src/tracing/service/tracing_service_impl.cc).

Ce protocole n’est pas implémenté ni qualifié sur Samsung par le présent lot.
Il faut revoir démarrage, UID du créateur, stabilité inode/empreinte, fin et
transfert, puis tester et sceller le plan avant un nouvel accord téléphone.
Les sources amont éclairent la conception ; leur équivalence au binaire Samsung
n’est pas établie. Aucun changement de chemin improvisé ni réessai sur l’A53.

Les 66 tests locaux et les 185 sources scellées restent inchangés. Produit et
cinq espaces de travail préservés, aucun gain candidat conclu. L’A53 n’est pas
nécessaire à cette correction locale. Preuves :
[manifeste](experiments/banc-readiness-a53-output-refusal-2026-10-26/manifest.json).
