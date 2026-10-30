# Sonde solaire M — APK entrant récupéré et vérifié

La récupération unique autorisée sur l'A53 est **réussie le 30 octobre 2026 en
56,40 secondes**. L'ancien A de SunTrail Diagnostic dispose maintenant d'une
sauvegarde compacte exacte sur le PC. Les cinq applications SunTrail conservent
leurs identités et leurs APK ; aucune application n'est ouverte ou mise à jour.
L'essai et son accord sont clos, sans relance automatique.

## Sauvegarde obtenue

| Propriété | Résultat |
| --- | --- |
| APK entrant | Ancienne référence A, `5.92.2-diagnostic` / 920 |
| Taille exacte reconstruite | 655 634 858 octets |
| SHA-256 | `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331` |
| Signature | v2 valide, certificat Diagnostic attendu |
| Reconstruction complète | Identique à l'APK copié, avant retrait du fichier temporaire |
| Segments conservés | 35 434 515 octets, environ 33,79 Mio |
| APK complet nouvellement conservé | Aucun |

Le certificat est
`b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
La recette ne modifie pas les octets signés et ne nécessite aucune nouvelle
signature. Elle réutilise le pack Suisse stocké dans l'ancien M déjà conservé.

Recette :
`outputs/progressive-terrain/solar-incoming-recovery-local-2026-10-30/runs/recovery-a53-20261030-one/compact/incoming-A-recipe.json`.
Les fichiers `prefix.bin` et `suffix.bin` adjacents et le fichier source M sont
indispensables. **Conserver l'ancien M** indiqué par la recette : ce fichier
fournit le segment partagé et son empreinte complète est contrôlée.

Les deux fichiers complets temporaires neufs du lot — capture et reconstruction —
ont été retirés après les contrôles prévus. Le contenu compact a ensuite été
réaudité en calculant l'empreinte complète reconstruite en flux, sans recréer
une troisième copie complète sur disque. Le résultat reste exact.

## Contrôles et portée

Les 134 commandes de lecture et leurs réponses sont contrôlées et relues
localement sans nouvelle commande appareil. Le transfert unique, la vérification
de signature et le compactage se terminent correctement ; les limites de temps
et la fermeture des processus locaux sont vérifiées. Les identités des cinq
applications sont appariées avant et après ; aucun fichier n'est écrit sur le
téléphone et aucun réglage n'est lu ou modifié.

Le [catalogue de restauration](experiments/solar-incoming-recovery-a53-2026-10-30/restoration-catalog.json)
enregistre désormais l'ancien A et sa recette. C'est une preuve de disponibilité
de l'APK entrant à cette date, pas une affirmation permanente sur l'état du
téléphone : son identité devra être recontrôlée avant une mise à jour.

**Cette opération sauvegarde l'APK, pas les données de l'application.** La
restauration durable des réglages doit encore être liée au futur coordinateur
A/M. Aucune installation n'est autorisée par la réussite de cette récupération.
Le plan de quinze paires et ses critères restent ouverts ; M reste désactivé
par défaut. Aucun résultat solaire natif, gain de mémoire, FPS ou autonomie
n'est revendiqué dans ce lot.

## Conservation

Preuves privées, journaux, accord consommé et segments :
`outputs/progressive-terrain/solar-incoming-recovery-local-2026-10-30/runs/recovery-a53-20261030-one/`.
Revue : `outputs/progressive-terrain/solar-incoming-recovery-a53-2026-10-30/`.
Les [preuves compactes](experiments/solar-incoming-recovery-a53-2026-10-30/manifest.json)
ne contiennent aucun APK, pack, segment binaire, relevé privé appareil ou accord
utilisateur réel. Sources produit, artefacts précédents et cinq espaces Git
préservés. Commit local uniquement, sans publication.

Suite locale : le [coordinateur fonctionnel A/M](SONDE_SOLAIRE_M_COORDINATEUR_A53_LOCAL_2026-10-30.md)
prépare le contrôle des APK actuels et la restitution de quinze préférences.
La nouvelle méthode de pause est vérifiée sur navigateur local ; sa qualification
sur A53 et la campagne complète restent distinctes et ouvertes.
