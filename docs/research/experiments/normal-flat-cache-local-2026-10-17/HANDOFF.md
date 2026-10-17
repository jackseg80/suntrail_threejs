# Reprise — 17 octobre 2026

Objectif du lot : vérifier si une capture cache aplatie réduit le coût initial.
Décision : résultat négatif, variante non retenue, pas de raccordement ni APK.
Three.js conservé ; seuil 5 ms intact et campagne A53 à 5,6 ms toujours fermée.

État vérifié : neuf tests Node/500 populations ; 120 contextes Chromium, cinq
paires alternées par cas. Égalité canonique complète du cache. JSON −35 à −46 %
sur formes historiques, mais premier appel +20 à +40 % et répétitions plus
lentes dans les six cas principaux. Les stress/maxima défavorables sont gardés.
Pas de gain sur téléphone, snapshot complet ou PSS mesuré.

Fichiers : CONTRACT.md, flat.mjs, decode.mjs, fixture.mjs, flat.test.mjs,
browser-entry.mjs, browser.mjs, browser.json et review.json. Rapport public :
docs/research/NORMALES_CACHE_APLATI_LOCAL_2026-10-17.md. Archive légère sous
docs/research/experiments/normal-flat-cache-local-2026-10-17.

Ne pas continuer à ajuster ce banc jusqu'à obtenir un passage favorable. Une
autre piste demanderait une hypothèse distincte et conserverait la capture
complète. Le conducteur local précédent be85dc79 et ses limites restent valides.
Le raccordement natif de référence et l'admission du coût demeurent ouverts.
Pas besoin de téléphone pour cette variante abandonnée.

Commit après validation autorisé, sans push. Voir commit-receipt.json pour le
commit final et la conservation des cinq workspaces. Aucun accès appareil,
changement produit ou nouvelle dépendance dans ce lot.
