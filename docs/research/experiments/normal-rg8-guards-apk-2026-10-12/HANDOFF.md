# Diagnostic gardes GPU — relais du 12 octobre 2026

Instruction active : rester en local. Aucun ADB, accès téléphone ou installation.
Objectif atteint : incorporer le patch de fermeture à l'APK candidat et vérifier
la provenance, l'empaquetage et les fichiers minifiés réellement exécutés.

Candidat : candidate/suntrail-normal-guards-candidate-diagnostic.apk,
654 676 369 octets, SHA-256 5bfd06e6edcce1e36274e0866a2eac01e7ef3d843e3ff1b5c7937c658881cc43.
Référence réutilisée sans copie : ../normal-rg8-android-prepared-2026-10-12/reference/
suntrail-normal-reference-diagnostic.apk, SHA-256
679ff1b29ff506de8122dbd547de9fc8069276d4c6326c911b7b86f94a7d6995.
Les deux APK précédents sont conservés ; seul le nouveau candidat inclut les gardes.

Vérifié : 546 charges natives inchangées, 67 fichiers web exacts, pack Suisse v6
canonique, signature Diagnostic et alignement 16 Kio. Worker identique à l'ancien
candidat RG, Three modifié comme prévu. Bridge cleanupGuardRevision=2. TypeScript
complet zéro diagnostic ; 2 015 tests et 1 013 assertions ombres/ownership réutilisés
avec sources inchangées. Cycle renderer/worker minifiés : 71 contrôles, pixels exacts,
restauration, GC du buffer normal, zéro erreur de libération et handles courants libérés.

Fichiers utiles : assembly.mjs, reuse.json, candidate/served.json, candidate/packaging.json,
independent-check.json, built-probe.json, typecheck.json, smoke.json et PROTOCOL.md.
Le probe v1 s'arrête sur une classe de caméra non exportée ; v2 utilise la classe
de la caméra d'ombres du bundle. L'adapter est un banc local, pas un ajout à l'APK.

Limites : les helpers CPU/constantes de la même version Three restent chargés dans
le banc, donc avertissement de deux namespaces attendu ; pas de mesure RAM globale.
Pas de qualification de scènes réelles couvertes, ombres natives, coût de snapshot,
frames présentées, PSS/pics/autonomie. Cube/MSAA/VSM restent ouverts. Pas de nouveau
moteur, intégration produit ou publication. Les préparations locales nécessaires
à l'admission du candidat sont terminées ; ne pas reconstruire si les pins sont valides.

Suite éventuelle : essai natif autorisé avec sauvegarde et restauration exactes du
Diagnostic entrant/réglages. L'instruction locale reste prioritaire jusqu'à un retour
explicite du propriétaire. La preuve de fluidité ou mémoire A53 nécessite cet appareil.
Commit après revue, pas de push.
