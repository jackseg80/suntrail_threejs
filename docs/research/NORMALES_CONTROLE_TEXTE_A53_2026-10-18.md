# Contrôle texte corrigé sur l'A53 — 18 octobre 2026

**Le contrôle en lecture seule passe sur l'A53.** Les onze lectures de
métadonnées et l'unique lecture UID supervisée se terminent en environ 1,8 s,
dans le budget de 45 s. Aucun APK installé, aucune écriture de fichier,
application arrêtée ou modification des réglages.

## Résultat vérifié

Le nouveau lot utilise les neuf sources exactes de la
[préparation validée par 55 tests](NORMALES_CONTROLE_TEXTE_LF_CRLF_LOCAL_2026-10-18.md),
une réservation distincte et un nonce neuf. Les tests locaux restent valides ;
ils ne sont pas relancés pour ce changement de données seulement.

Les préconditions du contrôleur passent : modèle SM-A536B, déverrouillage,
température normale, absence de service REC/guidage dans les trois applications
surveillées et disponibilité du protocole `shell_v2`. L'identité de démarrage
est identique avant/après.

L'UID `10469` arrive en CRLF : 7 octets. L'accusé lié au nonce et à la commande
arrive aussi en CRLF : 112 octets. Tailles et SHA-256 bruts correspondent à la
paire exacte reconstruite et acceptée par l'inspecteur corrigé. Code hôte zéro,
deux fins de flux, entrée terminée et processus hôte récolté ; aucun dépassement,
erreur, lancement ou transfert en attente. La commande supervisée dure environ
143 ms. Les résultats et l'accusé sont journalisés.

Les listes avant/après présentent les quatre mêmes candidats isolés et aucun
candidat Diagnostic direct. Leur identité filtrée reste stable, sans ajout,
retrait ou changement observé. Cela n'établit ni leur propriétaire, ni leur
instant de création, ni une absence globale d'écritures. Les noms restent hachés.

Les dix-sept fichiers natifs sont copiés et vérifiés octet pour octet. Les
sources et les échecs des essais précédents restent inchangés. Une seule
tentative, aucun réessai ni reprise d'une réservation consommée.

## Portée et suite

Ce résultat valide la compatibilité du **contrôle texte limité à cette lecture
d'identité** avec les retours observés sur cet A53. Il ne qualifie pas le
transport d'archives binaires, l'annulation distante, la garde globale des
écritures ou une sauvegarde/restauration des données utilisateur.

La suite revient en local : préparer une vérification distincte du transport
binaire, avec comparaison exacte des octets et aucune normalisation globale
LF/CRLF. Aucun essai d'écriture ni restauration réelle n'est lancé dans ce lot.
Les anciens essais synthétiques consommés ne doivent pas être rejoués.

Three.js reste retenu. Aucun nouveau gain de mémoire, de fluidité ou d'autonomie
n'est déduit de ce contrôle. Le seuil historique de 5 ms reste inchangé.

Produit, dépendances, deux APK canoniques, cinq espaces de travail et
modifications étrangères sont préservés. Commit local seulement, sans push.

Preuves : [manifeste](experiments/android-control-text-a53-2026-10-18/manifest.json).
Répertoire local :
`outputs/progressive-terrain/normal-android-control-text-a53-2026-10-18/`.
