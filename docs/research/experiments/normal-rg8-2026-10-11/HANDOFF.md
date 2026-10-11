# Reprise — normales RG8 local, 2026-10-11

Base fc96bc26a24b3860303cb6b528b1f279a223b74e ; src inchangé =17ecefcb.
Étape7 : stockage normalcompactRG8, calcul terrainNormalPixels inchangé.
Worker dédié génère RGBA transitoire puis packRG copie R/G dans Uint8Array,
transfert/detachement confirmé ; DataTexture RGUnsignedByte align1 linear
minmag clamp flipfalse noMipmaps réutilise le même buffer transféré.
Noncompact garde worker bitmap et Texture du bloc exact Tile.ts.

rg-v1 unique, 2axes × 18paires =36comparaisons/820assertions.
Fixtures9 (plat/rampe/steep/rugged odd,256²,512²,parent12->13edge/14inner/
14invalid) × compact/noncompact. Vraies normals+resample+halounquantized+shader.
CPU RG exact, raworientation/oddrows exact, fragment+vertex realdecoder
linear sampling native/+2/13×11 :5335576pixels comparés sansdiff.
GPUstorage RG8 confirmé pourcompact, RGBA8 fallback ;512² :1Mio->512Kio texels
nominaux +buffer CPU RG512Kio résident. Pas de padding/PSS/FPS/énergie preuve.
RGBA1Mio transitoire +RG512Kio pendantpacking, pasdecalculdirectRG ni pic prouvé.

5restores/axe même RGbuffer,1upload/texture/restore ; liveowner/cache preserved,
lastrelease GPU freed, buffer kept for fresh upload then dispose. Sans guard
error1282 A etC ; guardfc96bc surlesdeuxformats error0/0. Axes séparés,
ne pasattribuer la restauration auformatRG. Aucunrenderer/app/dep changé.

Décision COMPACT_RG8_LOCAL_FORMAT_PASS_NO_PROMOTION.
Rapportdocs/research/NORMALES_RG8_PROTOTYPE_LOCAL_2026-10-11.md,
bilanplan actualisé, archiveexperiments/normal-rg8-2026-10-11.
Suite locale : raccordement isolé vrais contrats TileWorker/Tile (réponses
mixtes, cancellation/fallback, owners/reuploads), coûtpacking/transitoires.
Pasd'A53 requis avant APK/campagnedistincte autorisée ; pasdepromotion/push.
Ne relancer aucunanciencacheCPU/continuité/I/J/K/M pour contourner résultats.
Commitlotvalidéautorisé ; préserver5Git/septétrangers,indexvide.
Scopedsyntaxformatlint ; globalproduit nonvert septdéfauts historiques.
