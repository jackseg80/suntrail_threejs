# Reprise — référence et compteurs, 17 octobre 2026

Objectif : identifier le véritable lecteur de référence et raccorder les
compteurs d'échec avant toute autre étude de coût.

Décision : cacheManifest reste normal-capture-local-2026-10-13/capture.mjs.
Le lecteur Map.get optimisé était un témoin optionnel du banc aplati, pas le
défaut natif ; résultat négatif limité à ce témoin, sans relecture favorable.
Seul l'import du snapshot change vers normal-cache-capture-local-2026-10-13/snapshot.mjs,
pour les compteurs en cas de dépassement. Aucun changement du succès, seuil
5 ms, huit horloges, sept phases, ni adoption d'un lecteur plus rapide.

État vérifié : trois tests Node ; neuf tests de vrais modules par variante ;
TypeScript complet valide pour les deux assemblages ; deux Web minifiés de
55 fichiers/environ 2,30 Mo ; smoke réel compilé sans erreur de page avec
horloge simulée 7 ms, compteurs et restauration. Cache vide dans ce smoke,
cache de trois entrées dans le test module. Aucun coût natif acquis.

Fichiers : assembly.mjs, assembly.test.mjs, prepare.mjs, build.mjs, smoke.mjs,
audit.mjs, capture-path-audit.json, typecheck-*.json et tests-*.json. Rapport :
docs/research/NORMALES_REFERENCE_CAPTURE_RACCORDEE_2026-10-17.md.

Suite : étude distincte du coût complet depuis la vraie référence, ou
raccordement natif de référence avec ses gardes encore ouvertes. Ne pas
relancer un ancien pilote, relever 5 ms ou déduire une performance téléphone
du smoke simulé. Pas de raison d'installer un APK pour ces compteurs seuls.

Commits après validation autorisés ; aucun push, A53, APK ou pack dans ce lot.
Les cinq workspaces et modifications étrangères sont contrôlés ; voir le reçu
de commit pour le résultat final. Le premier précontrôle TypeScript arrêté
sur une ancienne empreinte du bilan est conservé puis corrigé avec la revue
actuelle. Les 2 015 tests produit sont réutilisés car les sources sont intactes.
