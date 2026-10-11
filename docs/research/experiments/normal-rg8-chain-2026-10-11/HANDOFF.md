# Relais — RG8 chaîne réelle, 11 octobre 2026

Base 5a18d9d6. Étape 7 : vrais worker/gestionnaire/Tile/queue/cache/géométries,
matériaux et shaders, frontières locales explicites ; src/ et node_modules inchangés.

chain-v5 : vingt cycles, 928 assertions, dix paires de vrais rendus identiques.
512², deux normales GPU : 2 Mio RGBA → 1 Mio RG ; cache six textures 6 → 5 Mio,
buffer CPU RG unique 512 Kio et DEM 1 Mio partagés. Une LUT DFG 16² RG16F
reste après les six textures de tuile libérées. Bitmap wrappers encore observés,
mémoire native inconnue. Suppression après restore 1282 sans protection, 0 avec,
pour les deux formats. Collecteurs locaux <= 0,31 ms / journal <= 0,21 ms par cycle.

Rétention RG après restauration : +512 Kio/cycle malgré GPU libéré ; 2,5 Mio
après cinq, protection de suppression sans effet. retainers-v2 (227 + 232
assertions) : pas de rétention RG sans restauration, quinze anciens uniformes
portent cinq buffers après ; nettoyer seulement le pool ne suffit pas, le
teardown renderer les libère. Observer shader.uniforms directement : son
enveloppe shader peut disparaître. Racines internes complètes non cartographiées.

cleanup-v1 : contre-test faible observation des générations, nettoyage des
anciens samplers au release d'un matériau puis release existant. 232 + 232
assertions, cinq images identiques et propriétaires actifs conservés. Buffers
RG après cinq cycles : 2,5 Mio témoin → 0 candidat sans teardown ; coût local
cumulé environ 0,10 ms. Adaptateur de banc seulement, pas de promotion produit.

Essais arrêtés chain-v1/v2 fond transparent de fixture, v3 hypothèse GC immédiat,
v4 query Vite worker non surchargée ; retainers-v1 enveloppe shader insuffisante
et pool seul insuffisant. Conserver tous les reçus et scripts exacts. Les copies
brutes compressées ont empreintes stockées/brutes dans le manifeste. Aucun APK/pack.

Prochaine action : raccorder nettoyage historique au vrai materialPool en
candidat isolé, borner ses générations, vérifier réutilisation/collecte/profondeur
et TypeScript. Ensuite décider de préparer le comparatif Diagnostic ; aucun A53
nécessaire maintenant. Pas de PSS/FPS/énergie acquis ; ne pas relancer les lots clos.
Les cinq espaces et sept fichiers étrangers doivent rester intacts. Commit du
lot validé autorisé, aucun push. Relire rapport NORMALES_RG8_CHAINE_RENDU_LOCALE.
