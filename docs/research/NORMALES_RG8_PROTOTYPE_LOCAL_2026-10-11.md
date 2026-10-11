# Normales compactes RG8 : prototype physique local — 2026-10-11

Base `fc96bc26a24b3860303cb6b528b1f279a223b74e`, Three.js 0.184.0.
Suite locale de l'étape 7 du plan. Aucun changement de SunTrail, des
dépendances sur disque ou des applications installées ; aucun APK ni appareil.

## Résultat et décision

Le stockage physique **RG8 est confirmé** par les appels GPU, avec des rendus
identiques à la référence RGBA8 sur les fixtures testées. Tentative unique
`rg-v1` : deux axes de libération, **36 comparaisons et 820 assertions**.
Le filtrage linéaire et les décodeurs vertex/fragment réels comparent
5 335 576 pixels de sortie au total, sans différence ni tolérance ajoutée.
Les octets R/G de toutes les normales compactes sont conservés exactement.

| Normale compacte | Référence : texels RGBA8 demandés | Candidat : texels RG8 demandés | Buffer RG résident candidat |
| ---------------- | --------------------------------: | -----------------------------: | --------------------------: |
| 256²             |                    262 144 octets |                 131 072 octets |              131 072 octets |
| 512²             |                  1 048 576 octets |                 524 288 octets |              524 288 octets |

La réduction de moitié porte sur **les octets nominaux des texels de normales**,
pas sur la mémoire totale de SunTrail. Le pilote peut avoir du padding, et la
mémoire native du bitmap de référence n'est pas mesurée. Le candidat conserve
un buffer CPU RG pour les réenvois ; ce buffer et la texture GPU sont des
représentations distinctes à compter. Aucun gain PSS, pic natif, fréquence
d'images, temps d'affichage, coût CPU ou autonomie n'est acquis.

Décision : `COMPACT_RG8_LOCAL_FORMAT_PASS_NO_PROMOTION`.
Le format reste un candidat crédible pour la mémoire des normales. Il ne
remplace pas le moteur Three.js. L'intégration au flux applicatif et la
qualification native restent à faire avant toute adoption.

## Chemin testé et exactitude

Un worker de prototype appelle la fonction produit `terrainNormalPixels`
**sans modifier ses calculs**. En compact, il copie uniquement R/G dans un
Uint8Array à deux octets par texel puis transfère son ArrayBuffer. Le détachement
du buffer émetteur est vérifié par un second message. Le récepteur réutilise
ce même tableau dans une DataTexture RG/UnsignedByte, flipY désactivé,
clamp, filtrage linéaire min/mag, sans mipmaps et unpackAlignment=1.

Le prototype crée encore le tableau transitoire RGBA complet avant le packing
RG. Pour une normale 512², il y a donc momentanément 1 Mio de normales RGBA
et 512 Kio de RG, hors DEM et autres transitoires. Il ne faut pas présenter
ce lot comme un calcul natif à deux canaux ou une réduction démontrée du pic CPU.
La boucle de packing ajoute du travail dont le coût reste à mesurer.

En non compact, référence et candidat conservent le chemin ImageData →
OffscreenCanvas → ImageBitmap transféré et la Texture construite depuis le
bloc exact de Tile.ts. Ce repli utilise RGBA8 et ses pixels restent identiques.
Le worker est dédié au prototype : il n'est pas le TileWorker actuel, et le
nouveau champ de réponse n'est pas intégré à TileWorkerResponse ou Tile.load.

Neuf fixtures, chacune compacte/non compacte, sur chacun des deux axes :

- raster plat 5×3, rampe 7×5, pente forte 5×7, relief irrégulier 17×11 ;
- relief irrégulier 256² et 512² ;
- parent z12 rééchantillonné en z13 à son bord, z14 intérieur et z14 avec
  un texel alpha invalide, tous 32².

Les parents utilisent le véritable `resampleParentElevation` et son
échantillonneur non quantifié avec halo. Aucun changement d'altitude physique,
d'exagération ou de calcul solaire. Les entrées de packing de dimension nulle,
type incorrect ou longueur incorrecte sont rejetées.

Les appels observés demandent un seul niveau RG8 pour le compact, puis
`texSubImage2D` RG/UnsignedByte avec exactement `w×h×2` octets. RGBA8 et
ImageBitmap restent le chemin de référence et le repli. Aucun mipmap n'est
généré. Les initialisations répétées ne réallouent et ne réenvoient rien.
Les pixels relus confirment l'orientation et les rangées impaires. Les canaux
implicites de RG8 sont B=0/A=1 ; le décodeur compact utilise seulement R/G,
donc les deux encodages ne doivent pas être comparés naïvement sur B.

Le shader réel de décodage est exercé dans un fragment shader et dans un
vertex shader sur un plan subdivisé, à la taille native, à w+2/h+2 et à 13×11.
Ce banc vérifie les composants et le filtrage, pas toute la scène terrain,
ses matériaux complets, les frames présentées ou la couverture en navigation.

## Propriétaires, restauration et séparation des axes

Cinq pertes/restaurations successives conservent exactement le même buffer RG
récepteur et un envoi par texture et par restauration. Les rendus restent
identiques à leur référence bitmap. Les fonctions produit de cache sont
exercées : l'éviction garde les deux propriétaires vivants, le premier
relâchement conserve le GPU, le dernier le libère. Le buffer reste disponible
pour une nouvelle initialisation puis une nouvelle libération.

Le compteur de ce cache voit exactement 70 octets de RG pour le fixture 7×5 ;
les textures auxiliaires vides n'ajoutent aucune donnée. Ce n'est pas une
comptabilité générale de scène, et la présence d'une référence au buffer après
dispose ne signifie pas qu'il est récupéré immédiatement par le GC.

| Libération après cinq restaurations | Référence RGBA8 | Candidat RG8 |
| ----------------------------------- | --------------: | -----------: |
| Three.js installé, sans protection  |     erreur 1282 |  erreur 1282 |
| Protection isolée du lot fc96bc26   |        erreur 0 |     erreur 0 |

La transformation de protection est servie en mémoire pour **les deux formats**
sur l'axe protégé. L'axe original reste inchangé. Cela confirme que RG8 ne
résout pas l'erreur de libération de référence et que le succès de récupération
ne doit pas être attribué au format. Les assertions incluent les erreurs
attendues de référence ; elles ne rendent pas l'application actuelle verte
sur la perte/restauration de contexte. Les limites de rétention des anciens
écouteurs du précédent lot restent présentes.

## Vérification et suite

Chromium/WebGL2/ANGLE SwiftShader, données synthétiques, zéro requête externe
et zéro erreur de page/console. Les résultats, appels GL, preuves de transfert,
empreintes des sources/modules servis et scripts sont conservés dans
`outputs/progressive-terrain/normal-rg8-local-2026-10-11` et l'archive
`experiments/normal-rg8-2026-10-11/manifest.json`. Les cinq espaces Git et sept
travaux étrangers sont préservés. Aucun pack, copie d'application ou APK ajouté.
Syntaxe, format et lint des scripts sont contrôlés explicitement ; sources
produit inchangées, contrôles antérieurs réutilisés. Le check global reste
non vert avec les sept défauts historiques de formatage.

Prochaine étape locale : raccorder ce candidat de façon isolée au contrat du
vrai TileWorker et à la création de texture de Tile, contrôler les réponses
mixtes, annulations/replis, propriétaires et réenvois, puis vérifier le coût
du packing et les transitoires avant de préparer une campagne appareil.
Conserver le format et la correction de libération comme deux décisions
distinctes. Aucun besoin de l'A53 pour cette préparation locale, aucune
promotion ou publication autorisée par le seul succès de ce banc.
