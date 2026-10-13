# Diagnostic ciblé 2D — APK de référence préparé

1. Autorisation distincte pour l'APK SHA
   76086d202439ee87bb2994364434050b340e75830135cb7c06391ef59d02311e.
   Préparation technique prête, aucun accord d'installation dans ce lot.
2. A53 branché/déverrouillé, thermique 0, aucun guidage/REC. Vérifier l'état actuel.
   Sauvegarder APK entrant, réglages et données présents avant toute installation.
3. Utiliser le lanceur qualifié `normal-cache-diagnostic-pilot-local-2026-10-13/pilot/run.mjs`,
   flag `--authorized-cache-counts-reference-2d`. Sources/revue/snapshot/APK liés
   par `qualification-native.json`. Dossier `pilot/run-1` inexistant.
4. Installer la référence Diagnostic seule, baseline/ouverture habituelles.
   Lectures légères puis trois observations complètes stables sur une seconde.
   Capture brute synchrone 5 ms, délai partagé 60 s, transport 4 Mio ; bornes inchangées.
5. Erreur brute et compteurs de refus interprétés/conservés côté PC. Arrêt sur
   dépassement ; aucune capture partielle admise ni nouvelle tentative favorable.
   Pas de candidat, 3D, contenu, trace ou fenêtre de performance.
6. Nettoyages indépendants puis restauration exacte de l'APK entrant et des
   fichiers sauvegardés. Vérifier packages/identités, réglages, données sauvées,
   redirections, cinq espaces Git et Diagnostic arrêté. Production/Progressive
   préservés ; cookies/caches hors sauvegarde non revendiqués.

Ce diagnostic recueille des informations sur le coût du contrôle du cache.
Il ne constitue pas une comparaison de moteurs ou une qualification RAM/FPS.
