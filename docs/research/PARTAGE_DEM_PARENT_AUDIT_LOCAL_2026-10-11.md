# Partage résident des DEM parents — audit local du 11 octobre 2026

L’étape 4 du plan mémoire est auditée, sans intégration. Plusieurs enfants d’un
parent possèdent aujourd’hui des rasters recalculés distincts. Le cache et sa tuile
vivante partagent déjà leur tableau : les additionner compterait deux fois la même
allocation. Une lecture directe du parent ne conserve pas le résultat actuel.

Référence : `5b068a5a596f8554f83072347c59c4c968563622`, source 5.92.2.
Le dossier `docs/research/experiments/resident-parent-audit-2026-10-11/` conserve
le banc, les résultats et les empreintes des sources. Aucun APK, pack, copie
d’application, changement de `src/`, test appareil ou mesure PSS dans ce lot.

## Propriétaires et représentations actuels

| Passage             | Allocation ou référence                                                                                                                         | Durée et limite                                                                                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chargement          | `tileLoader` fournit le Blob du parent et son zoom. Le gestionnaire déduplique une demande complète d’enfant, pas tous les enfants d’un parent. | Les coordonnées enfant, couleur, mode et zoom font partie de la clé. Jusqu’à quatre workers sur mobile ; aucun propriétaire de raster parent commun à ce pool dans ce chemin.                                           |
| Décodage worker     | Bitmap source, canvas, puis `getImageData().data` source.                                                                                       | Une requête enfant refait ce chemin. Le partage historique F des données compressées ne partage pas ce raster décodé.                                                                                                   |
| Rééchantillonnage   | Nouveau RGBA enfant de `width × height × 4` octets ; halo Float64 de `(width+2) × (height+2) × 8` octets.                                       | Le halo sert aux normales, sans transfert au thread principal. C’est une allocation de travail, pas un relief enfant résident conservé dans le cache.                                                                   |
| Bitmap enfant       | `new Uint8ClampedArray(data)` copie réellement les éléments pour `ImageData`, puis `putImageData` et `transferToImageBitmap`.                   | Contrairement à une vue d’ArrayBuffer, cette construction depuis un tableau copie. La durée des copies canvas/natives et leur chevauchement ne sont pas mesurés ici. Le bitmap source est fermé dans la branche parent. |
| Transfert principal | L’ArrayBuffer enfant et les bitmaps sont transférés. `new Uint8ClampedArray(data.pixelData)` crée une vue de cet ArrayBuffer.                   | Aucun second tableau enfant créé par cette vue ; le tampon émetteur est détaché par transfert.                                                                                                                          |
| Tuile et cache      | Même référence `pixelData`, mêmes objets textures ; ownership des textures par cache et meshes compté séparément.                               | La purge du cache met sa référence à null ; cela ne libère pas un tampon encore référencé ailleurs. La destruction de Tile met ses propres champs à null.                                                               |
| Restauration        | Si les pixels CPU purgés sont nécessaires aux objets, le cache peut les relire depuis le bitmap conservé.                                       | Cela recrée un tableau CPU. Le mécanisme nécessite une représentation valide après restauration GPU.                                                                                                                    |

Le compteur `pixelDataBytes` additionne les entrées du cache, sans identifier les
ArrayBuffer uniques de toute la scène. Les textures sont estimées par dimensions
et quatre octets par pixel. Ce ne sont ni une mesure des allocations GPU/natives
ni des valeurs à ajouter à la PSS. Cet audit n’est pas un recensement d’allocations
d’une session de l’A53. K vise une représentation bitmap enfant ; ce partage
parent serait un changement différent.

## Contrat numérique à conserver

Le rééchantillonneur réel aligne les centres des texels : pour un texel enfant
`p`, le parent est lu à `child × width / ratio + (p + 0.5) / ratio − 0.5`,
avec clamp. Il décode les hauteurs avant interpolation, garde le repli au voisin
le plus proche si un coin est transparent ou hors plage, arrondit les hauteurs
enfant au décimètre puis encode le Terrain-RGB. Les normales utilisent les
hauteurs interpolées **non arrondies**, avec un halo d’un pixel.

L’analyse CPU interpole ensuite quatre hauteurs enfant déjà arrondies. Même en
corrigeant les centres des texels, une unique interpolation du parent n’est pas
équivalente à ces deux étapes. Un partage doit reconstruire les quatre texels
enfant virtuels avant l’interpolation CPU. Il doit aussi garder l’ordre des
opérations Float64 : un premier banc utilisant une somme pondérée équivalente
algébriquement a changé des octets de normale de 127 à 128. Cet essai rejeté est
conservé ; le deuxième garde l’ordre top/bottom du rééchantillonneur, sans assouplir
la comparaison stricte des octets.

Le banc utilise le vrai `resampleParentElevation` et le vrai `terrainNormalPixels`,
comparés à une reconstruction indépendante du contrat. Six rasters synthétiques
8×8 : plat, plan au décimètre, crête, retenue RGB, sentinelle opaque, trou
transparent. Ratios 1, 2 et 4, tous les enfants, bords et points fractionnaires.

| Vérification                                  | Résultat                                                                                        |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Analyses CPU de l’enfant virtuel / référence  | 12 600, erreur maximale 0 à exagération 1                                                       |
| Texels RGBA reconstruits / référence          | 8 064, octets identiques                                                                        |
| Échantillons non arrondis et halo / référence | 12 600, garde à `1e-10` respectée                                                               |
| Normales compactes et complètes / référence   | 252 cartes, octets identiques                                                                   |
| Lecture directe parent / référence            | 5 111 divergences supérieures à `1e-10`                                                         |
| Identités JS et transfert                     | Alias cache/tuile, vue principal/transfert, détachement émetteur vérifiés sur des objets isolés |

Les écarts directs maximaux sont 0,125 m sur le plan, environ 855,675 m sur la
crête artificielle, 0,075 m au passage RGB et 10 147 m avec sentinelle. Les points
incluent le bord droit/bas où le sampler enfant clamp ses texels, ainsi que des
discontinuités artificielles fortes : ces valeurs **ne décrivent pas une erreur
mesurée du terrain réel**. Le terrain plat donne zéro divergence. Le but est de
rejeter une substitution qui prétendrait être équivalente.

La branche worker réelle décode le canvas avec `alpha:false`. Le cas transparent
teste le contrat pur de l’utilitaire, pas la présence de transparence préservée
sur tout le chemin réel. La sentinelle opaque est testée séparément.

## Économies possibles, non mesurées

Pour seize enfants distincts de même dimension issus d’un seul parent, remplacer
**uniquement leurs tableaux CPU** par un parent unique donnerait l’arithmétique
suivante, avant descripteurs, références et budgets :

| Dimension synthétique | Seize RGBA enfants | Un RGBA parent | Différence nominale |
| --------------------- | ------------------ | -------------- | ------------------- |
| 256²                  | 4 Mio              | 0,25 Mio       | 3,75 Mio            |
| 512²                  | 16 Mio             | 1 Mio          | 15 Mio              |
| 1024²                 | 64 Mio             | 4 Mio          | 60 Mio              |

Ce ne sont pas des économies obtenues sur téléphone. On n’a pas mesuré le nombre
de parents uniques, les dimensions et la simultanéité d’une scène actuelle.
Conserver les seize enfants **et** ajouter le parent augmente au contraire les
octets CPU. Un parent par worker, les parents sans enfant actif ou des références
de générations anciennes réduisent ou annulent le bénéfice. Bitmap et normales
enfants resteraient présents dans un premier prototype CPU ; ne pas les soustraire
de cette estimation.

## Consommateurs et frontières encore à vérifier

`analysis.ts` demande du bilinéaire ; `vegetation.ts` lit directement un texel
enfant avec un autre clamp. `routeTerrain.ts` reçoit un ArrayBuffer et construit
une grille Int16 physique pour l’analyse solaire d’un parcours. Le test du
sampler d’analyse ne qualifie donc pas automatiquement ces deux consommateurs.
Le choix de tuile dans l’index, les tests de disponibilité et les événements
`terrainReady` doivent rester identiques. Le facteur d’exagération, les offsets
hybrides au-delà de z14 et toutes les résolutions réelles restent à qualifier.

Le rendu actuel utilise une texture enfant Terrain-RGB en `NearestFilter`.
Les shaders de terrain et de profondeur lisent leurs texels avec les offsets
hybrides ; les normales ont leur propre texture et filtrage. Partager une texture
parent exige de reproduire les texels enfant virtuels dans les passes utiles,
leurs sentinelles et les bords. Le banc CPU ne prouve **aucune équivalence GPU**.
Reproduire quatre texels enfant peut nécessiter davantage de lectures parent et
de calculs : une baisse de RAM n’implique pas une amélioration de fluidité.

## Décision et prochaine action

**Audit terminé ; substitution par lecture directe du parent rejetée. Aucun
changement du moteur existant ni promotion.** Le contrat d’enfant virtuel est
reproductible sur ces fixtures, y compris le halo et les normales, avec les
limites indiquées.

La prochaine étape utile est un petit prototype CPU isolé de descripteur enfant
référençant une source unique, sans toucher au rendu. Il devra vérifier les trois
consommateurs, z14/z15+, dimensions réelles, exagération et sélection physique ;
compter les ArrayBuffer uniques et tester propriétaires actifs/cache/requêtes,
annulation, erreur, éviction, changement de pack/source/génération et dernier
propriétaire. Clé canonique : identité et version du pack/source, génération,
XYZ source, dimensions et politique de décodage, sans confondre relief et couleur.
Budget en octets et références nécessaires, pas seulement un nombre de parents.

Ne pas transférer un tampon commun en le détachant de ses autres utilisateurs.
Une annulation enfant ne doit pas invalider les autres enfants ; une réponse
ancienne ne doit pas réintroduire une source après reset. Ne pas résoudre ceci
par un `SharedArrayBuffer` implicite ou par une copie complète par worker.
Restaurer les pixels depuis un bitmap enfant ne doit pas recréer silencieusement
les seize tableaux CPU qu’on vient de supprimer.

Après ces contrôles seulement : décider d’un prototype GPU séparé et de ses
captures/mesures, puis d’une campagne appareil explicitement autorisée. Ne pas
relancer F/K/I/J, ni combiner cette piste avec l’optimisation solaire M. Les
améliorations caméra et continuité du zoom 2D restent les seules intégrées de ce
programme dans `src/`.
