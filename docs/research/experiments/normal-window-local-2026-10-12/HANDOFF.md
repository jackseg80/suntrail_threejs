# Relais — fenêtres/horloges, 12 octobre 2026

Objectif : préparer présentation Android/PSS avec cadrage, résidence et contenu
comparables, Three.js conservé. Travail local et commits par lots validés autorisés.
Aucun téléphone ni APK installé ; prochaine installation nécessite consentement.

window-runtime.mjs : nonce de document, performance.now début/fin, hook scène
chaîné au précédent, compteurs bornés première/dernière soumission (pas FPS).
Pas de RAF/geste/rendu forcé ; identité propriétaires et horloge protégées,
restauration/annulation, hook externe non écrasé mais fenêtre rejetée.
13 tests Node, dont1k callbacks et1k sous garde cadrage Three réel, renderer simulé.

collector.mjs : createHostClock HRTime BigInt immutable, lecteurs injectés,
avant/après2browser+2boot chacun, latence entière conservée, début/fin bornés.
alignment.py : nanosecondes entières, uptime deux décimales intervalle10ms,
précision navigateur/dérive explicitement contractuelles. 250ms trajet/70s portée,
35s fenêtre/100ms incertitude max. Contrat local n'est pas qualification native.
frame_window.py réutilise helper frames.py antérieur, PID/UID/couche/tokens/SF,
intérieur/extérieur, preuve BOOTTIME et pas suspension/pertes, pas gainFPS.
20tests Python. Ancien clock-window.mjs du9oct non modifié/campagne non relancée.

replay-result.json : anciennes278lignes SHA exact,242..243présentations,
incertitude25,657259ms, ancres/marqueurs SYNTHETIQUES. Pas mouvement reconstruit,
pas A/B, nativeAlignmentQualified=false. SourceCSV/trace existantes non dupliquées.
assembly.mjs étend plugin contenu ; bridge clock seulement mode=test.
typecheck-reference/candidate zéro diagnostic4/11fichiers virtuels, produit inchangé.

Suite locale : assembler deuxAPK portant les3contrôles, préparer pilote admission
A53 des coûts/horloges ; aucune installation nouvelle autorisée par ce lot.
Garder fingerprint et sa stabilisation hors fenêtre. Calibrer modèle précision/
dérive et trace-clock/suspension, ne pas considérer des ancres cohérentes comme
borne physique prouvée. PSS/présentations répétées et adoption restent ouvertes.
16,06Gio libres D, aucun pack/APK/worktree dupliqué dans ce tour.
