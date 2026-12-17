# Contrat Android de propriété de trace et contrôle préparé — 26 octobre 2026

Les vérifications de démarrage, de session et de fichier sont définies et testées en local. Un **contrôle A53 strictement en lecture seule** est prêt ; il n’a pas été exécuté. Aucun enregistrement Android n’est encore autorisé ou prêt à être lancé par ce lot.

## Démarrage et propriété

Le brouillon retient une trace de 70 s, tampon DISCARD de 8 Mio et deux sources : FrameTimeline et statistiques de processus. Un nonce détermine un nom de session unique et un dossier de sortie propre. Les arguments de démarrage sont fixes ; le répertoire doit avoir été créé exclusivement. Ces arguments sont des données du brouillon, pas une commande native exécutée par les tests.

Le code nul de `--background-wait` et un PID unique sont nécessaires, mais ne suffisent pas. Le contrat exige aussi une session active au nom exact, propriété de l’utilisateur shell, avec durée, sources et tampon attendus. Les deux lectures d’identité du client doivent donner les mêmes PID, UID, démarrage et démarrage système, et sa ligne de commande doit viser le fichier exact. Toute erreur consomme l’instance ; aucun réessai automatique. Le retour exposé à l’appelant est une copie, afin de ne pas modifier la propriété conservée.

Le lecteur binaire de `TracingServiceState` est borné à 256 Kio, 64 sessions et 512 sources. Il conserve les identifiants 64 bits sous forme de texte exact. Il refuse les champs critiques dupliqués, types inattendus, messages tronqués, dépassements et encodages invalides. Il exige l’annonce explicite du support d’énumération : absence de cette capacité ne signifie jamais « aucune session ». Le booléen `is_started` est utilisé ; la chaîne descriptive `state` ne le remplace pas. Certaines variantes d’encodage non prises en charge, dont des tailles de tampon compactées, sont refusées plutôt qu’interprétées approximativement.

La [documentation Android](https://developer.android.com/tools/perfetto) et le [client de référence](https://android.googlesource.com/platform/external/perfetto/+/c49a1ee75ef07a9d5d3031014d0a8f16fbc84fb6/src/perfetto_cmd/perfetto_cmd.cc) décrivent l’attente de démarrage et son statut. Le [schéma officiel du service](https://raw.githubusercontent.com/google/perfetto/main/protos/perfetto/common/tracing_service_state.proto) distingue les identifiants, noms uniques et états des sessions. Le [schéma de configuration](https://perfetto.dev/docs/reference/trace-config-proto) documente l’unicité du nom de session. Sources consultées le 26 octobre ; ce n’est pas une identification du code Samsung installé.

## Fin et transfert

La stratégie proposée conserve une durée finie sans signal d’arrêt, suppression ni session détachée. Avant d’accepter le transfert, la session doit avoir disparu, l’absence du client doit être déclarée et l’identité du fichier doit être stable avant/après : chemin, propriétaire, fichier régulier, périphérique, inode, taille et empreinte. Les octets locaux doivent correspondre. Limite proposée : 16 Mio. Une disparition de session ne prouve pas à elle seule le succès : le contenu de trace devra encore passer l’analyse FrameTimeline, les contrôles de pertes, d’horloges et de bornes.

Ces fonctions vérifient **des preuves fournies**, aujourd’hui synthétiques. La création exclusive, l’absence réelle du client et les observations de fichier n’ont pas encore de transport d’écriture Android implémenté/qualifié. Aucun résultat local n’est étiqueté « arrêt distant confirmé ». Les délais devront faire l’objet d’un protocole concret : le client peut attendre jusqu’à 30 s au démarrage, ce qui n’autorise pas à élargir silencieusement l’ancien plafond de 2 s. La fin du client et la finalisation du fichier doivent également être budgétées.

## Vérifications et prochaine action

**35 tests locaux** couvrent le cycle cohérent, identifiants au-delà de la précision entière JavaScript, erreurs de démarrage, session absente/inactive, mauvais utilisateur/durée/sources/tampon, changement de client, ligne de commande différente, session persistante, fichier modifié, lien symbolique, mauvais chemin/utilisateur/octets, erreurs protobuf et capacités absentes. Quatre simulations durables conservent un succès sous preuves déclarées et trois refus. Les octets de leur « trace » sont explicitement factices, sans validation de contenu Perfetto.

Le prochain contrôle est `probe.mjs --readonly-compatibility readonly-<identifiant-neuf>` : cinq commandes fixes pour le modèle, le SDK, la version/aide Perfetto et l’état binaire du service. Dix secondes globales, trois secondes maximum par commande, arrêt au premier refus et dossier local exclusif. Aucun démarrage de trace, copie ou fichier téléphone, installation, réglage, ouverture ou arrêt d’application. Les réponses brutes restent privées sur le PC. Le rapport distingue capacités annoncées et état réellement observé ; il ne déclare jamais le démarrage natif prêt. L’A53 devra être accessible pour cette prochaine étape, sans nécessité d’afficher Banc.

Lot : `outputs/progressive-terrain/normal-android-trace-contract-local-2026-10-26`. Archive dérivée : `docs/research/experiments/android-trace-contract-local-2026-10-26`. Sources précédentes et produit inchangés, cinq espaces et travaux étrangers conservés. Aucun accès téléphone, push ou gain de fluidité revendiqué dans ce lot.
