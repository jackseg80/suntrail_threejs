# Sortie de trace créée par le service : correction locale — 26 octobre 2026

Le conducteur utilise maintenant un fichier à nom unique directement sous
`/data/misc/perfetto-traces/`, créé par le service de trace. La commande shell
de création de sous-dossier est retirée. **Correction testée localement et
raccordée au pilote complet ; aucun accès à l’A53 dans ce lot.**

## Création et propriété

La configuration demande `write_into_file` et `output_path`, sans option client
`--out`. Ce mode prévoit une création exclusive, qui refuse une sortie existante.
Le code Perfetto v49 l’implémente avec une ouverture exclusive du fichier.
La compatibilité exacte du binaire Samsung reste à vérifier.
[Configuration v49](https://raw.githubusercontent.com/google/perfetto/v49.0/protos/perfetto/config/trace_config.proto),
[implémentation du service](https://raw.githubusercontent.com/google/perfetto/v49.0/src/tracing/service/tracing_service_impl.cc).

Le contrôle préalable refuse un chemin visible déjà présent, y compris un lien.
Sa réponse négative est nommée `NOT_OBSERVED`, pas une preuve d’absence absolue.
La protection contre la course entre contrôle et création repose sur la création
exclusive du service. Les tests utilisent réellement une ouverture exclusive de
fichier sur le PC pour vérifier qu’une collision ne détruit pas son contenu.

Le propriétaire du fichier est déterminé par le processus `traced` observé : PID,
UID, démarrage, boot et commande, vérifiés avant et après le lancement puis autour
du transfert. Le client reste identifié séparément, avec son propre PID et UID.
L’UID du fichier n’est plus forcé à 2000. Les identités de fichier, permissions,
nombre de liens, taille et empreinte doivent rester cohérents ; fichier remplacé,
propriétaire divergent ou service redémarré entraînent un refus.

## Budgets conservés

Durée de trace 70 s, tampon de 8 Mio en mode DISCARD et fichier limité à 16 Mio.
La période d’écriture demandée est de 72 s, au-delà de la durée nominale, pour
éviter de demander des écritures périodiques pendant la fenêtre de rendu. La fin
effective, le contenu et la couverture doivent toujours être vérifiés.
Le paramètre de taille peut arrêter une trace plus tôt ; une telle trace ne
sera pas acceptée si elle ne couvre pas le rendu.
[Paramètres de sortie](https://raw.githubusercontent.com/google/perfetto/v49.0/protos/perfetto/config/trace_config.proto).

Le pilote conserve la minute de rendu, l’attente de Banc prêt, les contrôles
d’image et tous les seuils de lecture et d’horloge. Budget global 150 s, réserve
5 s, démarrage 2 s, preuve de préparation 5 s, callback 62 s et transfert complet
10 s. Aucune suppression ou commande de signal distante ; fichiers conservés.
Une fin distante incertaine reste explicitement non confirmée.

## Validation et limites

**58 tests passent : 33 de transport et 25 régressions du conducteur.** Ils
couvrent la chaîne complète, deux UID de service différents, le fichier existant,
une collision réelle de création exclusive, les refus d’accès, changements de
processus, incohérences d’UID, de liens ou de mode, substitution d’inode, empreinte
incorrecte, transfert tronqué et arrêt non confirmé. Les scénarios synthétiques
de rendu conservent les contrôles d’image, d’horloges, de perte et de couche.

Les commandes passent par de vrais processus Node ; seules la création exclusive
et les opérations de fichiers locales sont réelles. Les réponses Android,
métadonnées Linux, sessions Perfetto, horloges et présentations restent simulées.
Aucune trace Android ni mesure de performances n’est produite. Les preuves
antérieures de l’attente et de l’image sur l’A53 sont conservées, sans nouveau
rendu Chromium ou essai de 60 s inutile. Le premier test de shell local a été
bloqué par les droits de lancement MSYS ; son journal est conservé, puis le même
contrôle passe avec les permissions d’exécution locales adaptées.

Le nouveau plan composite `reference-banc-service-output-trace60-pilot-v3` est
scellé sans autorisation native. Il doit être essayé une fois sur l’A53 après
accord : ouverture automatique de Banc, attente de disponibilité, fichier créé
par le service, rendu et analyse. Le refus de création de dossier et tous les
journaux privés précédents sont conservés à l’identique. La capacité de lecture
de l’identité de `traced`, sa création de fichier et la couverture de la trace
restent à qualifier réellement.

Produit et cinq espaces préservés ; aucun APK, réglage, moteur ou dépendance
produit modifié. Tests produit antérieurs réutilisés par identité, sept défauts
historiques de formatage conservés. Commit local sans push ; archive légère,
sans pack, APK ou donnée native brute.
[Manifeste](experiments/service-output-local-2026-10-26/manifest.json).
