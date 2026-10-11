# Reprise — cache parent CPU clos, 2026-10-11

Suite autorisée « continue », référence b888e66c4b307bdb56d7db20579db063e99c9773,
src inchangé =17ecefcb, aucune app/worker/GPU/A53 intégration.
Cache global direct-mapped physique Float64+tags propriétaire/coordonnée,
16octets/slot. Budgets64Kio/256Kio/1Mio, pas d’exagération mémorisée.

24testsverts : seize tests numériques/lifetime anciens sur CachedChild et
huit tests cachecollisions/hits/exagération/reset/éviction/frères/releases/
budget64descripteurs/getters/échec calcul/réallocation.134244analyse+végétation,
45grilles128²,8289texels,12600halo,252normales exacts. Fonctions réelles extraites
AST mais hintforced, fixtures synthétiques, pas de choix terrain/app réelle.
16enfants512² :store1Mio+cache64Kio=1114112octets de tableaux typés propres,
dernier utilisateur ->0. Autres objets et processus exclus, pas de gainPSS.

Pilote64Kio conservé. Banc final4profils×3budgets×5séries d’ordre tournant,
20klectures/variant. Toutes12médianes >A :2.36–6.63× selonprofil/budget.
Référence/A et sanscache/U comparées dans chaque série ; checksums exacts,
cachearraysbudget strict +retour0 àchaquepassage. Node local etsynthetic only.

Décision : CLOSE_CURRENT_CPU_PARENT_TEXEL_CACHE_NO_PROMOTION.
Ne pas relancer ce cache avec d’autres budgets/répétitions ; ne pas passer à
APK/GPU/appareil pour contourner le surcoût ; aucune conclusion universelle
contre d’autres architectures. Étape4 testée dédiée, gainnatif nonacquis.

Rapportdocs/research/PARTAGE_DEM_PARENT_CACHE_BORNE_2026-10-11.md ;
bilanplan docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md actualisé,
continuité2D→3D locale close aussi. Archive experiments/resident-parent-cache-2026-10-11.
rootresults.json, tests.tap, test-receipt.json, benchmark.json, pilot-64k,
qualification-final.json, receiptsGit ; ne pas écraser résultats consommés.

Suite locale : auditer normales/textures/bitmaps, formats physiques, uploads,
allocations et propriétaires/restauration (étapes1/7), avantprototype distinct.
Étapes6poolGPU et8uploads restentconditionnelles. Pas depack/appcopié,
pas d’A53nécessaire, pas debuildAPK/install/push/publication ni mélangeF/K/I/J/M.
Commit lotvalidé autorisé ; préservercinqespacesGit/sept travauxétrangers.
