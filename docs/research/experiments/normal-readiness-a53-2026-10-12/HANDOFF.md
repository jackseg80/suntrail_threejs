# Relais — pilote d'attente A53, 12 octobre 2026

Pilote autorisé depuis `67158b3a`. Référence installée ; 16 lectures légères,
max1,8 ms, trois dernières calmes0,1/0,1/0,2 ms sur1124,5 ms,45 tuiles actives.
Premier manifeste complet rejeté en 2D :5,9 ms >5 ms, cache3,5 ms, actives1 ms,
fading0,2/files0,4/workers0,2/prefetch0,2/metadata0,4. Coûts de cet appel seul,
pas une moyenne ou cause interne. Taille complète du cache non retournée.

Aucun candidat installé,3D, fenêtre30 s, trace fraîche, couverture/fingerprint
complets ou performance qualifiée. `fullObservations=0` compte les retours
admis, l'appel échoué existe dans l'erreur. Pilote consommé : ne pas relancer,
augmenter le seuil, purger ou réchauffer pour remplacer l'échec.

Restauration vérifiée à2026-10-12T21:08:20Z : six contrôles vrais, Diagnostic
arrêté, production/Progressive et cinq espaces Git exacts. Backups privés frais
dans `normal-readiness-apks-prepared-2026-10-12/pilot/run-1`, hors Git ; récupération
entrante réutilisée parSHA, aucun APK/pack supplémentaire copié. Ne pas revendiquer
restauration de cookies/caches hors sauvegarde. Sources produit inchangées.

Suite locale : analyser et réduire le coût de construction du manifeste cache
et des descriptions de tuiles, sans perdre clés/LRU/partages/contenus/budgets.
Préparer et tester un nouveau contrat avant un autre APK/essai autorisé. A53
inutile pour cette analyse. Three.js reste le moteur ; candidat RG/gardes isolé.
Rapport `docs/research/NORMALES_ATTENTE_PILOTE_A53_2026-10-12.md`.
