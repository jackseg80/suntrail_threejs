# Aller-retour d'archive en mémoire sur l'A53 — 18 octobre 2026

**Le pilote en lecture seule passe sur l'A53.** Les 21 515 octets envoyés
reviennent exactement, avec six octets d'UID en préfixe : stdout 21 521 octets.
L'archive synthétique de 20 480 octets et son inventaire sont conformes. Onze
lectures de métadonnées et un échange terminent en environ 1,8 s sur 45 s.
Aucun fichier utilisateur lu ou modifié, aucune extraction ou installation.

## Résultat vérifié

Une racine d'exécution distincte et un nonce neuf utilisent les quatorze sources
exactes du [lot local à 101 tests](NORMALES_ENTREE_BINAIRE_ARCHIVES_LOCAL_2026-10-18.md).
Les deux dépendances du parseur sont également vérifiées. Les tests restent
valides et ne sont pas relancés pour un changement de plan et d'observations.
Les anciens essais consommés ne sont pas rejoués.

La commande fixe `run-as` Diagnostic exécute `id -u && cat`. Sans argument de
fichier, `cat` renvoie le contenu de son entrée ; aucun outil TAR n'est lancé
sur le téléphone. Le préfixe contenant toutes les valeurs d'octet et l'archive
sont envoyés en six paquets d'entrée de 4 Kio maximum, puis l'entrée est fermée.
L'envoi est terminé avant admission ; aucun émetteur ni autre travail en attente.

SHA-256 d'entrée :
`cfaee58e70623e213333b780be51d108d96d85fb909c556ff3f354c351d7edd1`.
SHA-256 de stdout, UID inclus :
`a1076b227f0b6df4797ac9df4b28a5535a4bc0aece651733f07a243a0c232500`.
L'accusé LF lié au nonce, à la commande et au SHA d'entrée est exact :
110 octets. Quatre paquets reçus, code distant zéro, EOF réel, fermeture locale
et journalisation terminées. Échange d'environ 238 ms, aucune erreur.

L'archive conserve quatre fichiers et sept dossiers, dont un dossier vide,
avec 73 octets de contenu de fichiers. Les chemins, types, tailles, propriétaires,
groupes, modes, dates, labels SELinux et hashes correspondent au contrat strict.
Les octets complets correspondent également, sans normalisation LF/CRLF.
Le contrôleur n'expose son préfixe UID de six octets qu'après cette validation
du contenu reçu complet.

Les préconditions de modèle, déverrouillage, température, absence de REC/guidage
dans les trois applications surveillées et capacité `shell_v2` passent.
L'identité de démarrage est identique avant/après. Aucun candidat Diagnostic
direct ; les mêmes trois candidats isolés apparaissent dans les deux listes,
sans changement de leur identité filtrée. Leur propriétaire, état et instant
de création restent non qualifiés.

Les dix-sept fichiers natifs sont copiés et vérifiés à l'identique. Une seule
tentative, sans réessai, arrêt d'application, modification de réglage ou écriture
de fichier téléphone. Code produit, dépendances applicatives, deux APK et cinq
espaces de travail préservés ; commit local sans push.

## Portée et suite

`nativeKnownArchiveEchoQualified=true` qualifie seulement cet aller-retour connu
sur cet A53. Les indicateurs de transport d'archives général et de restauration
restent à `false` ; le client générique ne décide pas seul de la qualification
native. Les gardes finales et la preuve persistée précèdent l'admission du pilote.

Ce test ne crée ni n'extrait une archive Android. Il ne prouve donc pas les
métadonnées d'un système de fichiers après restauration, une sauvegarde de
données utilisateur, la garde globale des écritures ou l'annulation distante.
Aucun gain de rendu, mémoire ou autonomie n'est déduit ; Three.js et le seuil
historique de 5 ms sont conservés.

La suite revient en local : raccorder le transfert vérifié au contrôleur
d'archives et à ses gardes, puis préparer la qualification distincte de
création/extraction. Aucune sauvegarde/restauration réelle ni reprise d'une
ancienne campagne consommée n'est autorisée par extrapolation de ce résultat.

Preuves : [manifeste](experiments/android-duplex-archive-a53-2026-10-18/manifest.json).
Répertoire : `outputs/progressive-terrain/normal-android-duplex-archive-a53-2026-10-18/`.
