# Relais — prototype du manifeste, 12 octobre 2026

Objectif : réduire allocations du contrôle cache/actives, sans modifier preuve,
seuil5ms ou délai60s. Source produit inchangée, aucun téléphone/APK/worktree.
Three.js conservé, candidat RG/gardes isolé. Pilotes A53 précédents consommés.

`manifest.mjs` : indices triés, pas de wrappers key/data, alias construit seulement
si utile, mêmes getter/outputs/partages/LRU et limites, aucune mémoire entre appels.
`snapshot.mjs` : helpers statiques plutôt que closures, même forme/7 phases/budget.
`assembly.mjs` : raccordement isolé aux quatre modules dans les deux variantes.

13 tests Node (500 corpus), 5 contrôles modules par variante, TypeScript sans
erreur. Bancs Node/Chromium : 5 paires alternées par taille65/105/160 et périmètre
cache/snapshot, premiers appels et100 chauds séparés, sorties parSHA égales.
Chromium : vrais Bitmap/Texture, contextes frais mais processus partagé, scène
synthétique sans renderer, réseau externe bloqué. Horloge souvent au pas0,1ms.

Résultat mixte, pas de gain régulier établi. À160 le premier snapshot Node régresse
légèrement ; à105 le cache premier appel Chromium régresse. Medians améliorées
sur d'autres cas ne garantissent ni le contrôle5ms A53 ni une fluidité produit.
Prototype NON RETENU pour nouveaux APK à cette étape ; archiver toutes les valeurs.

Suite locale : définir une capture brute complète bornée, tri et canonisation
sur le PC, identité/cohérence/partages et compatibilité des fingerprints testés.
Ne pas réduire les critères de population/contenu, réchauffer arbitrairement un
contrôle échoué, relancer une paire close ou réclamer un nouvel essai du seul
prototype sans preuve supplémentaire. Le téléphone n'est pas nécessaire ici.
Rapport `NORMALES_MANIFESTE_ALLOCATIONS_LOCAL_2026-10-12.md`.
