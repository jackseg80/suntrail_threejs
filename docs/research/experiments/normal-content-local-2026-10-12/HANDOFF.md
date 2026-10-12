# Relais — contenu résident, 12 octobre 2026

Objectif : comparer les mêmes entrées physiques/résidentes avant PSS/frames,
Three.js conservé. Travail local et commits par lots validés autorisés. Aucun
nouveau test téléphone ou APK installé ; prochaine installation reste distincte.

content.mjs : empreintes SHA pixels élévation/couleur/overlay et hauteurs CPU
présentes, exactes vues de bytes, alias images/buffers et paramètres de texture.
Normales exclues des pixels, contrôlées structurellement par la préparation
précédente. Pas de réhydratation des hauteurs purgées, de LRU touché, de réseau
ou de fermeture des bitmaps d'origine. 160 entrées /4Mio par ressource /384Mio
cumulés /30s, tous les dépassements refusés. Quiescence et propriétaires revérifiés
après chaque digest. Canvas réduit et références temporaires retirées en finally.
Copies/GC Chromium non mesurés : préparation hors fenêtre, PSS non admise.

assembly.mjs étend le plugin résident : fonction __residencyContent du cache et
fingerprint() seulement dans le bridge mode=test. Source produit/anciens APK
inchangés ; typecheck-reference/candidate zéro diagnostic (4/11 fichiers virtuels).

18 tests helper passent dans deux configurations, tests-reference/candidate.json.
Deux bancs navigateur limités cache réel + Three réel, vrais ImageBitmap 2×2 ;
11 contrôles chacun, browser-pair.json contentMatched=true pour les rasters de
base et hauteurs, memoryComparisonAdmitted/performanceAdmitted/nativeQualified=false.
Etat/mobile simulés, scène/workers non chargés ; pas preuve pack/A53/rendu complet.
probe-bundled.mjs est la version admise ; ancien probe.mjs et attempt-v1/v2 sont
les essais Vite non admis. Timeout avant assertions et fermeture bornée conservés.
Premiers résultats unitaires v1 ont un mauvais motif attendu ; corrections et
résultats v2/v3 conservés, final tests*.json est la version à utiliser.

Fichiers : content.mjs, assembly.mjs, prepare.mjs, content.test.mjs,
fixture.mjs, probe-bundled.mjs et rapports browser-_/typecheck-_.
Suite locale : fenêtres/horloges et contrôles aux bornes, assemblage des APK puis
coût A53 après autorisation distincte. Stabiliser la mémoire de préparation avant
PSS ; ne pas transformer les petits temps de fixture en gain produit.
16,07Gio libres sur D ce tour, aucune duplication de gros binaire ou worktree.
