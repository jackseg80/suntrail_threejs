# Compatibilité Perfetto A53 : observations partielles — 26 octobre 2026

L’A53 répond et annonce **Perfetto v49.0 (N/A)**, SDK 36. L’aide contient `--background-wait`, `--query-raw` et `--txt`. La compatibilité complète n’est **pas encore établie** : l’état binaire reçu n’est pas décodable avec le transport direct employé. Aucune trace enregistrée, application ouverte/arrêtée, installation, copie ou écriture téléphone, ni réglage modifié.

## Contrôles effectués

Le passage préparé `readonly-a53-20261026-one` s’arrête après quatre commandes, en **464,2852 ms**. Modèle, SDK et version répondent avec code zéro. L’aide répond avec **code 1**, 3 804 octets sur stderr et une aide complète. Le lanceur exigeait code zéro pour toutes les commandes ; son résultat original reste refusé. Les octets et les quatre commandes sont rejoués hors ligne. L’exception locale ne concerne que la commande exacte `perfetto --help`, avec en-tête et options attendus ; elle ne transforme pas un code non nul générique en succès.

Ce comportement est cohérent avec le [client Perfetto de référence](https://android.googlesource.com/platform/external/perfetto/+/c49a1ee75ef07a9d5d3031014d0a8f16fbc84fb6/src/perfetto_cmd/perfetto_cmd.cc), qui affiche l’usage puis retourne 1 pour cette voie. L’observation du Samsung est conservée séparément ; aucun fichier de l’ancien lanceur n’est modifié.

Un passage distinct `readonly-service-a53-20261026-one` achève uniquement la cinquième lecture non encore exécutée. Aucune des quatre commandes précédentes n’est répétée. `perfetto --query-raw` termine avec code zéro en **147,9057 ms**, sans stderr. Il fournit **105 066 octets**, mais le lecteur refuse `Unsupported wire type`. Ce second résultat reste lui aussi refusé.

Les octets commencent par `0d0a140801…` et contiennent 5 797 paires CRLF. Le transport direct est suspecté d’altérer les octets binaires ; cela reste une hypothèse jusqu’à une lecture protégée. Aucune suppression de retours de ligne, réparation ou extraction de sessions n’est tentée. Il aurait fallu réutiliser le transport encodé déjà employé pour les autres réponses binaires Android.

## Correction locale préparée

Une unique lecture future est préparée : `set -o pipefail && perfetto --query-raw | base64`. Elle conserve le code d’échec de la commande source, puis vérifie ASCII, alphabet base64, quartet, encodage canonique et limites avant décodage. Plafonds : 360 448 octets encodés et 262 144 octets décodés ; la commande reste limitée à trois secondes. Les retours de ligne de l’enveloppe textuelle sont admis, sans modification des octets décodés. Le flux binaire direct refusé reste intact et n’est pas réinterprété comme du base64.

**13 tests locaux** passent : audit du préfixe réel, octets altérés, exception d’aide limitée, aide incomplète, faux succès, conservation des 256 valeurs d’octet, service synthétique, alphabet/quartets/canonicalité, tailles, protobuf invalide, ancien flux refusé et commande encodée fixe. Les 35 tests de contrat précédents restent réutilisables par identité ; ils n’établissent pas la compatibilité de cet appareil.

Le nouveau `query-encoded.mjs` est préparé mais **non exécuté**. Aucun réessai de la lecture directe n’est lancé. La prochaine action est cette seule lecture encodée sur l’A53 accessible, puis audit du résultat. Banc n’a pas besoin d’être affiché. Si le lecteur refuse encore, conserver le refus et s’arrêter. Les capacités de session/sources, la couverture Banc, le démarrage natif et toute performance restent inconnus ou non qualifiés.

## Conservation

Sources du premier passage : `outputs/progressive-terrain/normal-android-trace-contract-local-2026-10-26/runs/readonly-a53-20261026-one`. Sources du complément, audit et correction : `outputs/progressive-terrain/normal-perfetto-compatibility-a53-2026-10-26`. Les fichiers `private-*` restent privés sur PC ; seuls reçus dérivés et empreintes sont archivés dans `docs/research/experiments/perfetto-compatibility-a53-2026-10-26`. Les anciens refus, produit, cinq espaces et travaux étrangers sont préservés. Commit local seulement, sans push.
