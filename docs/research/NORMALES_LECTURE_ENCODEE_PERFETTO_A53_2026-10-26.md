# Lecture encodée Perfetto A53 vérifiée — 26 octobre 2026

**La lecture de l’état Perfetto est exploitable.** L’unique commande encodée sur l’A53 termine avec code zéro en **163,4116 ms**, sans stderr. Les octets sauvegardés sont décodés et vérifiés hors ligne par deux lecteurs indépendants. Le relevé annonce **37 sources distinctes**, dont `android.surfaceflinger.frametimeline` et `linux.process_stats`, et **aucune session visible pour l’utilisateur shell** à cet instant. Ce résultat ne prouve pas l’absence de sessions d’autres utilisateurs ni la couverture de Banc.

## Acquisition et correction locale

La commande préparée utilise `set -o pipefail && perfetto --query-raw | base64`. L’enveloppe de **122 062 octets** est validée comme base64 canonique puis fournit **89 199 octets binaires**, identiques au fichier privé sauvegardé. Aucun octet binaire n’est réparé. Ce relevé est distinct de l’ancienne lecture directe refusée ; l’hypothèse de transformation de celle-ci n’est pas transformée en preuve d’identité entre les deux états.

Le lanceur initial conserve un résultat refusé : son ancien lecteur rejetait les longueurs varint non minimales. Or [ProtoZero documente cet encodage](https://perfetto.dev/docs/design-docs/protozero) : il réserve de la place pour les longueurs des messages imbriqués puis les complète avec une représentation redondante. C’est une forme valide employée par Perfetto, pas une donnée à nettoyer.

Un nouveau lecteur local accepte cette forme pour les longueurs uniquement. Les bornes de taille, nombre de champs, dépassements d’entiers, troncatures, types et doublons critiques restent conservées ; les autres formes hors du sous-ensemble déclaré restent refusées. Les fichiers des anciens lots et leurs refus sont inchangés. Le rejeu utilise exactement les octets déjà capturés : **aucune seconde lecture téléphone n’a été effectuée** après ce refus.

Le runtime Python `google.protobuf` **7.35.0**, déjà installé, sert d’oracle indépendant avec un descripteur limité aux [champs officiels du service](https://raw.githubusercontent.com/google/perfetto/main/protos/perfetto/common/tracing_service_state.proto). Il confirme les noms de sources, les sessions et le support de leur énumération. Les variantes, champs non lus et garanties physiques ne sont pas qualifiés par cette comparaison.

## Validation et limites

**46 tests passent** : 35 régressions de propriété/capacités sont exécutées avec le nouveau lecteur, plus 11 tests du rejeu et du format ProtoZero. Ils couvrent les longueurs redondantes, formats historiques, troncature/dépassement, champs cachés/dupliqués, modifications d’octets, faux résultat initial et comparaison indépendante du relevé réel. Le contrat de propriété et les tests précédents sont repris à l’identique dans le nouveau lot ; seul leur lecteur dépendant change.

La version **Perfetto v49.0 (N/A)** et les options du client proviennent de la lecture antérieure validée ; elles ne sont pas relues dans ce passage. L’état des sources est une observation réelle du 26 octobre à 14:29:59 UTC. Les sources sont annoncées, **pas activées par cet essai**. Aucun enregistrement, création/copie de fichier téléphone, installation, ouverture/arrêt d’application ou changement de réglage. Aucun test de 60 s, gain, calibration, coût de trace ou compatibilité de surface WebView n’est acquis.

## Suite et conservation

Prochaine étape locale : raccorder le transport Android concret de création et de fin de trace au contrat de propriété en utilisant ce nouveau lecteur. Le démarrage, le transfert et la fin restent à implémenter/qualifier et les délais doivent être explicites ; ne pas lancer les anciens brouillons ni redemander les mêmes lectures pour ces octets désormais validés. Une éventuelle capture téléphone devra être préparée puis autorisée séparément. L’A53 peut être débranché pour cette préparation.

Brut privé : `outputs/progressive-terrain/normal-perfetto-compatibility-a53-2026-10-26/runs/readonly-encoded-a53-20261026-one`. Rejeu, lecteur et contrôles : `outputs/progressive-terrain/normal-perfetto-encoded-a53-2026-10-26`. Archive dérivée : `docs/research/experiments/perfetto-encoded-a53-2026-10-26`, sans les octets ou réponses privées. Les empreintes natives sont conservées. Produit, cinq espaces et travaux étrangers préservés ; commit local sans push.
