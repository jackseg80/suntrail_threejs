# Audit local des normales : format et propriétaires — 2026-10-11

Référence source `9ccf3af55ed94ccdac7edde9eff4bd20fcec0621`, Three.js installé
`0.184.0`. Audit des étapes 1/7 du plan, sans modification produit, prototype
RG, APK, téléphone ni publication. La source reste celle du zoom adopté
`17ecefcb`. Le banc utilise Chromium/WebGL2/SwiftShader, des données synthétiques
et le bloc de création de texture extrait exactement de `Tile.ts`.

## Résultat et décision

Le stockage GPU demandé pour les normales actuelles est **RGBA8, un niveau,
quatre octets par texel**, même avec l'encodage compact RG actif. Les six cas
(compact/non compact, 5×3, 256², 512²) allouent une texture et effectuent un envoi
ImageBitmap. Deux initialisations supplémentaires n'allouent ni n'envoient rien.
Le partage de la même texture par le cache et des tuiles ne duplique pas son
allocation dans ce scénario. Aucun compteur ne justifie ici un pool GPU ou
une réécriture des envois.

L'audit final conserve **57 contrôles réussis sur 58** : le dernier échoue avec
`INVALID_OPERATION` (1282) lors de la libération après perte/restauration du
contexte. Un contrôle indépendant, sans interception des appels GL ni cache,
reproduit le défaut. Ses sept assertions confirment cette observation négative ;
elles ne rendent pas la référence entièrement verte.

Décision : `REFERENCE_NORMAL_RGBA8_CONFIRMED_RESTORE_DISPOSAL_OPEN`.
Avant un candidat mémoire, traiter localement la libération après restauration,
puis envisager un format physique RG8 conservant strictement les deux octets
utiles. Aucun gain natif, accélération d'affichage ou remplacement du moteur
n'est acquis par cet audit.

## Chaîne physique et économie envisageable

`terrainNormalPixels` crée un tableau RGBA de `largeur×hauteur×4` octets.
Le worker le passe à ImageData, écrit dans un OffscreenCanvas, puis transfère
son ImageBitmap. Ce transfert déplace le propriétaire du bitmap ; il ne prouve
pas l'absence de copies internes au navigateur. Le tableau de normales est
transitoire : il n'est pas envoyé comme buffer résident au thread principal.

`Tile.ts` construit `THREE.Texture(normalBitmap)`, avec flipY désactivé,
filtrage linéaire, clamp et sans mipmaps. Les valeurs par défaut sont
RGBA/UnsignedByte/NoColorSpace. Les appels observés sont
`texStorage2D(TEXTURE_2D,1,RGBA8,w,h)` puis un `texSubImage2D` RGBA/UnsignedByte
depuis ImageBitmap. Les octets relus sur le GPU sont exacts pour les fixtures
5×3, orientation comprise. Le décodeur réel de normale est vérifié pour les
deux encodages, à un octet près après quantification du résultat en RGBA8.
Cette tolérance porte uniquement sur le résultat de lecture du shader, pas
sur les octets de normales ni sur les altitudes.

Le manager demande toujours `useCompactNormalmap: true`, et l'uniforme est
fixé à 1. Dans ce mode R/G stockent X/Z ; B/A sont 255. Les deux usages du
décodeur, vertex et fragment, reconstruisent Y depuis R/G. Le mode non compact
utilise trois composantes et devra conserver son repli si un prototype RG est
construit. Un parent conserve son échantillonneur non quantifié pour les
normales et le halo : aucune substitution de calcul n'est proposée.

| Taille de normale | Tableau transitoire RGBA | Texels GPU RGBA8 demandés | Texels RG8 théoriques |
| ----------------- | -----------------------: | ------------------------: | --------------------: |
| 256²              |           262 144 octets |            262 144 octets |        131 072 octets |
| 512²              |         1 048 576 octets |          1 048 576 octets |        524 288 octets |

La moitié concerne seulement le stockage nominal des texels de normales.
Le RG8 n'a pas été essayé dans ce lot. Un changement de texture implique aussi
le chemin worker, le transport, l'orientation et l'alignement des rangées ;
changer seulement l'uniforme ou fermer un bitmap ne produit pas ce format.
Le pilote peut ajouter du padding. Taille native du bitmap, surfaces canvas,
copies temporaires, PSS et mémoire totale restent inconnues. On ne peut ni
additionner ces estimations comme des allocations indépendantes mesurées, ni
annoncer une division par deux de la RAM de SunTrail.

## Propriétaires et restauration

Le cache partage l'objet Texture avec les tuiles. Deux entrées de cache et
deux propriétaires vivants sont exercés avec les fonctions réelles du cache :
vider le cache préserve la texture active, le premier relâchement aussi, et
le dernier libère l'allocation GPU. Le bitmap reste ouvert. Une réinitialisation
réalloue/réenvoie une fois et restitue exactement les pixels. Cinq cycles
supplémentaires reviennent chacun au nombre initial de textures, avec fermeture
des seuls bitmaps du banc après libération. Cela ne mesure pas le GC ou une
fuite du processus natif.

Le code produit ne ferme volontairement pas les bitmaps des textures libérées,
à la suite du défaut historique de tuiles noires. Il s'appuie sur le GC après
disparition des références. Une fermeture sûre exige tous les propriétaires,
plus l'absence de besoin de réenvoi ; `texture.dispose()` seul ne suffit pas.
`mergeWorkerResponses` ferme les bitmaps réellement écartés par la fusion.
En revanche, la réponse tardive sans tâche dans `workerManager.handleMessage`
et certains retours d'une tuile déjà détruite n'effectuent pas de fermeture
explicite. C'est une absence de fermeture observée dans le code, pas une fuite
native démontrée ni une autorisation de fermer les ressources partagées.

`getTileCacheStats` compte les textures uniques possédées par ce cache, avec
une estimation width×height×4 ou byteLength. Il ne compte pas toute la scène,
les bitmaps natives, les transitoires, les mipmaps d'autres textures ou le
padding GPU. `renderer.info.memory.textures` compte des objets GPU, pas leurs
octets. Ces deux compteurs ne prouvent pas une consommation PSS.

Après la perte volontaire du contexte, les pixels sont encore exacts et la
texture est réallouée/réenvoyée une fois. Le contrôle indépendant mesure :

| Phase                             | Erreur GL | Textures comptées | Écouteurs dispose sur la texture |
| --------------------------------- | --------: | ----------------: | -------------------------------: |
| Première initialisation           |         0 |                 1 |                                1 |
| Initialisation après restauration |         0 |                 1 |                                2 |
| Libération après restauration     |      1282 |                 0 |                                — |

L'inspection de Three.js explique la piste : `onContextRestore` recrée
`WebGLTextures`; l'ancien écouteur de libération reste sur la Texture, puis
le nouveau gestionnaire ajoute le sien. Dans la trace instrumentée, deux
`deleteTexture` visent l'objet d'avant et celui d'après restauration.
Le lien causal précis devra être verrouillé par un correctif local isolé et
son contre-test ; le compteur revenu à zéro ne suffit pas à nier l'erreur.
Le comportement de l'application complète, son délai de rechargement de
trois secondes et la WebView Android ne sont pas testés ici.

## Preuves, tentatives et limites

Racine : `outputs/progressive-terrain/normal-texture-audit-local-2026-10-11`.
Archive légère : `experiments/normal-texture-audit-2026-10-11/manifest.json`.
Les versions consommées et leurs échecs sont conservés :

- v1 interrompue pendant l'attente de restauration non bornée ; aucune
  qualification. Le script initial n'était pas copié par le runner : cette
  limite est conservée, sans reconstruction présentée comme preuve brute.
- v2 ajoute un canvas attaché au document et une attente de restauration
  bornée ; garde GL finale échouée, erreur non encore attribuée.
- v3 sépare l'erreur attendue de perte volontaire (`CONTEXT_LOST_WEBGL`, 37442)
  de l'erreur inattendue finale 1282 ; résultats partiels conservés.
- v4 attribue l'erreur à la libération après restauration.
- v5 termine les cinq cycles ordinaires avant la perte volontaire : 57/58,
  garde de libération toujours échouée. Aucun seuil assoupli.
- v6 est le contrôle indépendant sans interception, qui confirme le défaut ;
  aucune nouvelle variante de produit ni recherche d'un passage favorable.

Syntaxe, format et lint des scripts actuels sont contrôlés explicitement.
Les sources étant inchangées, les suites produit précédemment validées sont
réutilisées ; le check global reste non vert à cause des sept anciens défauts
de formatage. Les cinq espaces Git et sept chemins étrangers sont préservés.
Les preuves ne contiennent aucun pack, APK, réglage privé ou copie d'application.

Suite bornée : contre-test local de la libération/restauration avant tout
changement de représentation des normales. Ensuite seulement, un prototype
RG8 distinct pourra comparer les octets/pixels, repli non compact, halo,
alignement, propriétaires et retour après restauration ; ses résultats
locaux ne dispenseront pas d'une qualification native si retenu.
