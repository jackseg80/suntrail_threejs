# Reprise — prototype CPU parent partagé, 2026-10-11

Étape4 du plan mémoire, autorisation utilisateur « ok » après audit a4e31eca.
Prototype local isolé, source produit unchanged, aucun worker/GPU/app/device
intégré. Référence a4e31ecabf60534caae50959b759ee387fbb6977 ; src = 17ecefcb.

parent-store.mjs : source privée, budget octets résident+réservations,
coalescence, propriétaires active/cache/request, enfants virtuels sans raster,
invalidations/annulations/retours tardifs. Copie source défensive unique à
l’admission, pas de SharedArrayBuffer ni transfert du tampon commun.

16 tests passent, 423descripteurs, 134244analyse et autant végétation exacts,
45grilles128² =737280Int16 exacts,8289texels,12600halos,252normales exactes.
Dimensions synthétiques256/512/1024, exagération0/1/2.5/5,z12/13/14/15/18/22.
Fonctions réelles extraites AST, analyse avec hint forcé : sélection de tuile et
intégration/protocole réels non qualifiés. SourcesSHA figées.

16enfants512² ->1ArrayBuffer store1Mio, dernier propriétaire ->0.
Différence arithmétique15Mio de tableaux CPU seulement ; loader/référence/Maps/
objets temporaires/grilles/bitmaps/GPU/PSS exclus. Pas de gain heap ou téléphone.
13scénarios de propriété dont5cycleslogiques, pas de campagneA53.

v1 rejeté : littéral flottant du banc différent du décodeur réel,14/16pass.
v2 exact16/16 mais microbanc20kqueries×5paires : C14.585ms/A0.928ms≈15.72×.
Finalv3 contrôle propriétaire par interpolation source au lieu de chaqueoctet :
16/16pass, C3.268ms/A1.032ms≈3.17×. Toutes5paires Cpluslent ; Node chaud,
pas de navigation/WebView/FPS. Garder isolé, aucune promotion.

Rapport : docs/research/PARTAGE_DEM_PARENT_PROTOTYPE_CPU_2026-10-11.md.
Archive : docs/research/experiments/resident-parent-prototype-2026-10-11/.
results.json, benchmark.json, tests.tap, test-receipt.json, dossiersattempt-v1/v2,
qualification-final.json, inputs et manifests, commit-receipt.json dansoutputs.
Ne pas écraser les résultats consommés. Pas de copie application/pack/APK.

Suite locale : politique de lectures préparées ou cache de sondes strictement
borné ; mesurer coût et économie avec références identiques puis décider de
garder ou clore cette varianteCPU. Pas de saut vers GPU/APK/appareil sans résoudre
le surcoût ; vrais événements/disponibilité/cache/worker/Tile/restauration/pack
restent à qualifier si la politique vaut la peine. Pas d’A53 nécessaire ; ne pas
combiner F/K/I/J/M. Commit après validation autorisé ; pas de push/release.
Préserver les sept travaux étrangers et cinqcheckouts, indexvide.
