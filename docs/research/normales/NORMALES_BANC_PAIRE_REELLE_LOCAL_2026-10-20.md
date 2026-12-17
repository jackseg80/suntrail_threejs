# Banc isolé — paire Web sur extraits réels Suisse v6, 20 octobre 2026

Référence et candidat rendent les mêmes quatre tuiles issues du vrai pack
Suisse v6. Les 14 cas Chromium locaux passent. Les quatre démarrages neufs
(deux par variante) produisent des framebuffers WebGL et des captures PNG
strictement identiques, sans tolérance. Les hauteurs rééchantillonnées et les
composantes RG des normales correspondent aussi exactement aux fonctions
réelles exécutées sur l'hôte. Cela qualifie ce scénario fonctionnel et visuel
local ; aucune performance Android ou amélioration de fluidité n'est déduite.

Le pack de 620 200 343 octets est lu sans copie et son SHA-256 complet vérifié :
ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b.
Seuls cinq blocs d'images WebP sont extraits : quatre couleurs 256×256 au niveau
14 et leur parent d'élévation 512×512 au niveau 12. Ils totalisent 184 350 octets.
Les octets compressés des images sont conservés tels quels ; aucun redimensionnement
ou réencodage. Le journal de lectures, en-tête, métadonnées et attributions
d'origine sont conservés. La première extraction s'est arrêtée sur une attente
erronée de dimension 256 ; son fichier couleur déjà écrit est préservé. Les
extraits admis sont dans fixtures-v2, jamais écrasés par un réessai.

Les coordonnées restent une grille fixe de quatre enfants autour de
14/8537/5772, tous issus du même parent 12/2134/1443. Le profil contient les
coordonnées virtuelles Hilbert et l'offset d'élévation de 100 000 000 000 utilisé
par le produit. La métadonnée elevationMaxZoom=12 et l'encodage
terrain-rgb-v2-lossless-webp sont contrôlés. Le vrai worker reçoit explicitement
le parent 12, effectue son expansion vers les enfants 14 et calcule les normales
avec son halo d'échantillonnage. Les tailles restent 512×512 après expansion.
Les empreintes des sorties du navigateur correspondent à celles calculées sur
l'hôte à partir des octets du parent et des fonctions réelles
resampleParentElevation/terrainNormalPixels. Ce contrôle entre exécutions ne
remplace pas une preuve mathématique indépendante des fonctions elles-mêmes.

La référence utilise le code courant et ses normales en bitmap RGBA. Le candidat
réutilise les sources déjà préparées et épinglées : transport RG8, création de
texture RG, fusion des représentations, slots de samplers bornés et gardes de
libération des ressources graphiques. Neuf fichiers d'overlay sont identifiés,
dont une déclaration de types ; huit entrées d'exécution diffèrent. Les gardes
Three.js ne concernent pas uniquement le format des normales : elles sont
explicitement incluses dans le candidat connu. Aucun autre changement de code
entre variantes n'est admis. Les modules communs, le profil, les images, les
mathématiques des normales et leur décodeur shader sont identiques. Seul le tag
de variante des diagnostics diffère aussi dans la définition de compilation.
Les données du produit, les comptes, achats et gestionnaire de packs restent
exclus du démarrage. Aucun faux service n'est ajouté pour rendre un contrôle vert.

La source de données du banc est commune. Elle accepte bitmap RGBA ou octets RG
selon le résultat réel, vérifie les tailles puis compare les empreintes des
hauteurs et des composantes RG avant de les rendre au vrai Tile. Les tests
confirment la représentation attendue et le format de texture déclaré à
Three.js dans chaque variante. Ces formats et tailles de payload ne constituent
pas une mesure de PSS ou une preuve d'allocation physique GPU sur Android.

Le premier assemblage mélangeait deux formes de chemins Windows pour le même
module du banc. Il créait deux instances : le bootstrap préparait l'une et
Tile appelait l'autre ; le rendu a été refusé avec zéro lecture dans la première
instance. Le diagnostic et cet assemblage sont conservés. La construction
admise normalise les identités et vérifie une seule instance du transport dans
chaque graphe. Le typage du candidat utilise également les identités canoniques
de fichiers, avec un hôte TypeScript qui lit les overlays sans modifier le
disque. Cela évite deux classes Tile nominalement distinctes dans le modèle de
contrôle ; aucune suppression d'erreur de types ou modification des sources
du candidat n'est utilisée pour contourner ce problème de montage.

Chaque variante subit sept cas : deux origines neuves, stockage local étranger,
cache étranger, profil altéré, image altérée et mauvaise URL. Les dix refus
précèdent la création des workers et préservent les sentinelles. Chaque rendu
admis possède quatre réponses worker complètes, maillages, normales et shaders,
sans image de repli et sans requête hors de l'origine locale du test. Les
quatre empreintes de hauteurs et de normales sont contrôlées à chaque démarrage.
TypeScript du pilote et des huit sources TS de l'overlay, ESLint, format et
équivalence des sources contrôlées passent. La provenance séparée du worker
est conservée dans les deux constructions, avec 74/76 sources épinglées.

Les conditions sont celles du pilote précédent : buffer 640×480, DPR 1,
résolution 32, caméra fixe, sans couches objets/météo/ombres et chargement
séquentiel des quatre tuiles. Ce n'est ni la carte complète, ni un parcours
réel en mouvement, ni une vérification de tous les parents/bords de la Suisse.
La lecture native du fichier PMTiles/OPFS et le montage du pack ne sont pas
testés par cette alimentation en blobs. Les quatre couleurs sont écrites dans
les caches habituels du worker ; le parent n'y est pas réinjecté comme une
fausse tuile enfant. Les clés finales des caches sont contrôlées. L'origine
préexistante est toujours refusée, sans nettoyage ni réinitialisation.

Les diagnostics sont volontairement lourds : hashes de rasters complets,
lecture de bitmap RGBA côté référence et extraction RG, ainsi que readPixels
de l'image complète. Ce travail est différent selon la représentation et
**ne doit pas entrer dans une fenêtre de mesure de performance**. Aucun coût
de capture ≤5 ms, gain CPU, FPS, mémoire ou énergie n'est revendiqué. La
libération/recréation des tuiles, la perte de contexte, les ombres et les
scénarios froid/chaud natifs restent à qualifier, même si leurs gardes figurent
dans le candidat. L'évaluation finale A53 demeure ouverte.

Les deux bundles Web admis, images comprises, occupent 5 638 255 octets. Aucun
APK, AAB, accès au téléphone ou copie du gros pack ; aucun fichier src/ ou
android/ du produit modifié. Seuls les petits extraits, overlays et preuves
sont archivés ; les arbres Web construits et caches Vite restent hors de Git.
Les deux APK canoniques et cinq espaces de travail sont préservés. Commit local
uniquement, sans push. Les anciens essais de restauration ne sont pas rejoués.

La suite locale est de séparer admission et observation pendant la mesure :
les empreintes lourdes doivent rester hors des fenêtres chronométrées, puis
les cycles de création/libération/reprise du même profil doivent être vérifiés.
Il faudra ensuite qualifier la WebView et le garde natif, les états froid/chaud
et la couverture avant une comparaison A53 séparément autorisée. La paire Web
locale n'autorise aucune installation ni remise à zéro. Three.js reste retenu.

Preuves : outputs/progressive-terrain/normal-isolated-bench-pair-local-2026-10-20/.
Archive : experiments/isolated-bench-pair-local-2026-10-20/manifest.json.
