# Reprise — audit normales, 2026-10-11

Base 9ccf3af5, source produit inchangée depuis 17ecefcb. Étapes 1/7 audit local
avec Three.js 0.184.0, Chromium SwiftShader. Pas d'APK/A53/network externe.
Bloc de création normale extrait exactement de Tile.ts ; normal generation,
décodeur shader et cache réels, propriétaires/données synthétiques.

RGBA8 confirmé un niveau 4 octets/texel, compact/noncompact 5×3/256²/512².
Pas de duplication lors de repeat init/same Texture shared by cache+live owners.
CPU normals transitoires RGBA -> canvas -> transferred ImageBitmap ; native
bitmap bytes/padding/PSS inconnus. Économie RG8 théorique seulement, aucun RG
candidat implémenté. Ne pas fermer les bitmaps produit sur simple dispose.

v5 57/58 : erreur GL1282 au dispose après perte/restauration. v6 indépendant
sans interception GL confirme erreur avant0/aprèsrestore0/aprèsdispose1282,
dispose listeners1->2, compteur textures1->0. Trace delete ancien et nouveau
texture. Three onContextRestore recrée WebGLTextures, ancien écouteur conserve
anciennes propriétés. Causalité à verrouiller par contre-test/correctif isolé.
Pixels restaurés exacts, un upload ; cinq cycles ordinaires sans accumulation
d'objets GPU. Pas de preuve native ni de qualification globale verte.

v1 interrompue attente nonbornée, scriptinitial noncopié (ne pas reconstruire
en preuve). v2 erreur finale, v3 perte attendue distinguée, v4 attribution,
v5 cyclesavantrestore, v6 contrôleindépendant négatif confirmé. Tous conservés.
Rapport docs/research/NORMALES_TEXTURES_FORMAT_PROPRIETAIRES_2026-10-11.md,
bilan plan misàjour, archiveexperiments/normal-texture-audit-2026-10-11.

Décision REFERENCE_NORMAL_RGBA8_CONFIRMED_RESTORE_DISPOSAL_OPEN.
Suite : contretest local borné de libération/restauration avant candidat RG8.
Pas de retry campagnes CPUcache oucontinuité closes, ni combinaison avec M.
PasdepoolGPU/regroupementuploads justifié par ce banc. A53 inutile pour suite
locale ; nouvelleinstallation requiert autorisation distincte si candidat retenu.
Commitlotvalidé autorisé ; aucunpush/publication. CinqespacesGit/sept travaux
étrangers préservés. Checkglobal nonvert septdéfauts historiques ; srcinchangé.
