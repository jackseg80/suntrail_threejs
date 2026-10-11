# Reprise — protection de libération locale, 2026-10-11

Base 6d310d84ea262d1660b8dc4123c97b4189dcd768 ; src inchangé =17ecefcb.
Suite autorisée : correctif isolé de l'erreur GL1282 après restauration,
avant prototype RG8. Pas d'intégration produit/node_modules/APK/A53/push.

patch.mjs : dans WebGLTextures.deleteTexture, entourer uniquement gl.deleteTexture
par gl.isTexture(handle). Conserver nettoyage source/usedTimes et info mémoire.
Vite sert le Three installé transformé en mémoire, une occurrence exacte,
empreintes module original/candidat et servedSHA dans counter-v1/preflight/results.
Pas de copie des gros modules/dépendances, aucune méthode GL interceptée.

counter-v1 unique :20cas/636assertions. Deux encodages × cinq scénarios ×A/C.
Scénarios single, no-reupload, five-restores, clones partageant Source, cache
deux entrées/deux tuiles vivantes. Tous dix A finalerror1282, tous dix C0.
Pixels réels normales5×3 exacts avant/après et fresh reupload, propriétaire
vivant préservé, GPUcurrent/ancien bookkeeping0 dernier release, listeners0,
bitmap ouvert pour réenvoi puis fermé par banc seulement dernier usage.

Décision ISOLATED_DELETE_GUARD_LOCAL_PASS_NO_PROMOTION.
Cause locale verrouillée invalid old handle deletion. Cela ne purge pas les
anciens listeners pendant une texture vivante (1->6 sur cinq restores),
ni matériaux/programmes/RT/geometry. Pas de preuve native/PSS/FPS/énergie.
Référence produit conserve l'erreur connue tant que correctif non intégré.

Rapportdocs/research/NORMALES_RESTAURATION_LIBERATION_LOCALE_2026-10-11.md,
bilanplan misàjour ; archiveexperiments/normal-restore-disposal-2026-10-11.
Suite locale : prototype normalscompact physicalRG8, calculinchangé, R/Gexact,
noncompactfallback RGBA, orientation/filter/oddrows/parenthalo/owners/restore.
Séparer axesformat etprotection. Pas d'A53 requis. Ne relancer aucunancien
CPUcache/continuité/M/APK. Installation/promotions/publication gates distincts.
Commitlotvalidéautorisé ; conserver5Git/septétrangers,indexvide,aucunpush.
Scopedsyntaxformatlint ; checkglobal nonvert septdéfauts historiques inchangés.
