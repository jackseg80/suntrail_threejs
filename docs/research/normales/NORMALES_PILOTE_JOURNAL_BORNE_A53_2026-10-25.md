# Pilote A53 avec journal borné — 25 octobre 2026

L’unique essai autorisé de ce nouveau plan s’arrête après **7,141 secondes**, sans réessai. Le journal et les **17 gardes légères passent** ; le refus concerne cette fois la règle de raccordement des historiques de présentation. Le nettoyage est confirmé. **La fenêtre de référence de 60 secondes n’est pas validée : aucun FPS, gain candidat ou choix de moteur n’en découle.**

## Périmètre et précontrôles

Accord humain : « Oui, lance le test corrigé », pour un essai de référence de 60 secondes, 150 secondes maximum, arrêt au premier refus et nettoyage. Plan `reference-native-joint60-buffered-pilot-v1`, SHA-256 `eaeb99efb336f9b943e72a2419d9cf2c3efb33ba71811c925494aca185d36e54`. Identifiant consommé : `buffered-reference-20261025-one`.

Le lanceur du commit `a796c847` est utilisé sans changement, avec ses dépendances épinglées. L’A53 est reconnu, déverrouillé et sans service de suivi détecté. Banc est mis au premier plan conformément à la demande humaine antérieure. Le précontrôle du pilote retrouve l’APK et le lecteur DEX attendus ; batterie 33 %, température 23,2 °C. Aucune installation, copie téléphone, modification de réglage ou remise à zéro n’est demandée ni effectuée. Référence seulement, aucun candidat comparé.

## Données vérifiées

L’image initiale est conforme. Le contrôle complet de propriété avant la fenêtre dure **1 162,754 ms**, sous deux secondes, et son rejeu brut restitue la même identité.

Les quatre lectures admises coûtent **125,859 ; 132,698 ; 138,148 ; 137,583 ms** dans le collecteur. Les cinq commandes de présentation, y compris celle ensuite refusée sur son contenu historique, répondent sous 250 ms. Leurs octets sont conservés et vérifiés. Deux paquets d’horloges avant la fenêtre sont rejoués ; aucun paquet après ni seconde inspection complète n’est disponible.

Les **17 tentatives de garde sont réussies**, zéro refus, maximum **0,0916 ms**. Le journal est sauvegardé avec **261 événements, 1 420 779 octets et six fragments**, sans erreur d’ajout, et son manifeste est relu avec séquences et empreintes. Sa durée exacte de sauvegarde n’est pas publiée par ce reçu ; la valeur de 14,4981 ms appartient à la simulation locale précédente, pas à cet essai Android.

Le lecteur acquitte son arrêt et l’enfant ADB sort avec code zéro. Le module temporaire est retiré, la session/socket et les canaux possédés sont fermés. La seule redirection créée est retirée après contrôle de possession, son absence et la préservation des redirections préexistantes sont vérifiées. Aucune terminaison distante supplémentaire n’est inférée d’un simple arrêt local.

## Refus reproduit hors ligne

La cinquième réponse déclenche `Settled history overlap lost`. Le comparateur courant ne met à jour son historique de référence que lorsqu’aucune image n’est encore en cours. Il ignore donc les relevés 2, 3 et 4 pour ce raccordement :

| Relevé | Images achevées | Images en cours | Recouvrement exact avec le relevé précédent |
| ------ | --------------: | --------------: | ------------------------------------------: |
| 1      |               3 |               0 |                                           — |
| 2      |              34 |               1 |                                           3 |
| 3      |              73 |               1 |                                          34 |
| 4      |             108 |               1 |                                          73 |
| 5      |             127 |               0 |                                          90 |

Ces recouvrements sont des égalités exactes de suffixe/préfixe des triplets achevés, pas seulement des nombres d’horodatages communs. Le comparateur confronte finalement le relevé 1 au relevé 5 ; leurs images initiales ont quitté le tampon et le recouvrement vaut zéro. Son refus est conforme au critère actuel. La chaîne des réponses adjacentes fournit un cas concret pour préparer une autre méthode ; elle ne suffit pas à qualifier cette méthode ni à garantir un historique physique complet.

Aucun critère n’est supprimé ou assoupli dans cet essai, aucun résultat refusé n’est transformé en succès. L’observation ne signale pas, à elle seule, un ralentissement du moteur. Les admissions physiques, de calibration, d’indépendance et de performance restent fausses.

## Conservation et suite

Les quatre tests de l’audit local passent : rejeu partiel, octets altérés, nonce/réponse manquante et fermeture non confirmée. Les 40 tests de l’outil sont réutilisés par identité. L’audit distingue `auditPassed: true` de `experimentPassed: false` ; il rejoue aussi la cinquième réponse refusée et les quatre recouvrements.

Les journaux bruts privés restent dans `outputs/progressive-terrain/normal-buffered-measurement-local-2026-10-25/runs/buffered-reference-20261025-one`. Les reçus dérivés sont dans `outputs/progressive-terrain/normal-buffered-pilot-a53-2026-10-25`, avec empreintes des sources privées. L’archive Git dérivée est `docs/research/experiments/buffered-pilot-a53-2026-10-25`, sans journaux système bruts, APK ou pack.

La prochaine préparation est **locale** : formaliser puis tester le raccordement des parties déjà achevées des relevés intermédiaires, en conservant l’exclusion des images en cours, les cas de perte réelle, l’ordre, les doublons et les budgets. Le collecteur Node et l’analyse Python devront appliquer le même contrat. Aucune nouvelle règle n’est qualifiée ici et aucun nouvel essai téléphone n’est lancé. L’A53 peut être débranché pour cette préparation.

Les anciens refus restent préservés. Les cinq espaces de travail et les travaux étrangers sont conservés ; les sources produit sont inchangées depuis `246576253c74b5b60306a1b41424551107e232d4`. Les 2 015 tests/172 fichiers et contrôles antérieurs sont réutilisés par identité, avec sept défauts historiques de formatage toujours ouverts. Commit local uniquement, aucun push.
