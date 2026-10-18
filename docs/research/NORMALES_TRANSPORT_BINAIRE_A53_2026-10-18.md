# Séquence binaire connue sur l'A53 — 18 octobre 2026

**Le contrôle binaire en lecture seule passe sur l'A53.** Les 1 035 octets
synthétiques, précédés de l'UID sur six octets, arrivent exactement : stdout
1 041 octets avec SHA-256 attendu. Onze lectures de métadonnées et un échange
binaire terminent en environ 2,0 s sur un budget de 45 s. Aucun fichier
utilisateur lu ou modifié, aucune installation ni modification de réglages.

## Résultat et conservation

La nouvelle réservation utilise un nonce distinct et les onze sources exactes
du [lot validé par 80 tests](NORMALES_TRANSPORT_BINAIRE_LOCAL_2026-10-18.md).
Ces tests sont réutilisés sans relance ; seuls le plan et les observations
changent. Aucun ancien essai consommé n'est rejoué.

La commande fixe `run-as` Diagnostic lit l'UID puis émet en mémoire quatre fois
les 256 valeurs d'octet et une terminaison comportant NUL, CRLF, LF, CR et
octets non UTF-8. Les sorties sont comparées intégralement avant d'exposer le
seul préfixe UID au contrôleur de métadonnées. Les six octets de `uid-read.json`
désignent ce préfixe ; ils ne remplacent pas le contrôle des 1 041 octets.

Le chemin direct ADB shell-v2 reçoit quatre paquets. L'accusé lié au nonce et
à la commande est strictement LF, 110 octets, avec SHA-256 attendu. Code distant
zéro, fermeture de stdin envoyée, fin réelle du canal reçue et fermeture locale
terminée ; aucune erreur ni opération en attente. L'échange dure environ
213 ms. Aucun remplacement global de fins de ligne.

Le résultat du pilote porte `nativeFixedBinaryProbeQualified=true` après la
journalisation et les gardes finales. Le rapport du client générique conserve
son indicateur natif à `false` : son acceptation de contenu ne constitue pas,
à elle seule, une attestation d'exécution sur appareil ou d'admission globale.

Les préconditions de modèle, déverrouillage, température normale, absence de
REC/guidage dans les trois applications surveillées et capacité `shell_v2`
passent. L'identité de démarrage est identique avant/après. Aucun candidat
Diagnostic direct ; les mêmes trois candidats isolés sont présents dans les
deux listes, sans ajout, retrait ou changement d'identité filtrée. Leur
propriétaire, leur état et leur date de création restent non qualifiés.

Les dix-sept fichiers natifs sont copiés et vérifiés octet pour octet. Les
sources, réservations et résultats antérieurs restent inchangés. Une tentative,
aucun réessai, arrêt d'application, écriture de fichier téléphone ou restauration.

## Ce qui reste à établir

Ce résultat prouve la compatibilité de ce chemin et la fidélité de cette seule
séquence de sortie connue sur cet A53. Il ne qualifie ni l'entrée binaire,
ni une archive complète, ses métadonnées, une restauration de données réelles,
la garde globale des écritures ou l'annulation distante. Les plafonds et le
seuil historique de 5 ms ne changent pas.

La suite revient en local : préparer et vérifier les contrats d'entrée binaire
et d'archives, avec contenus connus, conservation des erreurs et contrôle exact
des octets. Pas de sauvegarde/restauration utilisateur, de normalisation globale
ou de reprise d'un ancien essai synthétique à partir de ce seul succès.

L'origine exacte des CRLF du précédent chemin texte reste non isolée. Il n'est
pas nécessaire de réécrire ces observations : le nouveau chemin passe son
propre contrôle strict. Aucun gain de rendu, mémoire ou autonomie n'est déduit
de ce test ; Three.js reste retenu.

Produit, dépendances, deux APK canoniques, cinq espaces de travail et
modifications étrangères préservés. Commit local sans push ni publication.

Preuves : [manifeste](experiments/android-binary-wire-a53-2026-10-18/manifest.json).
Répertoire : `outputs/progressive-terrain/normal-android-binary-wire-a53-2026-10-18/`.
