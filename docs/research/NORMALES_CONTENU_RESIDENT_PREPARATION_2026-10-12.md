# Normales — empreintes du contenu résident, 12 octobre 2026

**La lecture et la comparaison du contenu résident sont validées en local :
images visibles et inactives, hauteurs CPU, partage des images/buffers et
paramètres de texture. Aucun résultat RAM/FPS natif n'est acquis.** Three.js et
le produit restent inchangés ; le candidat RG demeure isolé.

Cette étape complète le [manifeste de résidence](NORMALES_RESIDENCE_PREPARATION_2026-10-12.md).
Des clés et dimensions identiques pouvaient cacher des pixels différents ou un
partage différent des images/buffers. Le pilote A53 précédent reste admis pour
le cadrage/couverture, sans devenir une comparaison de mémoire.

## Contenu contrôlé et refus

L'assemblage de diagnostic ajoute une fonction asynchrone au vrai cache,
accessible par le bridge `mode=test`. Elle parcourt les entrées actives et
inactives en lecture seule, sans toucher au LRU, sans chargement réseau et sans
restaurer les hauteurs CPU purgées.

- Élévation, couleur et overlay : SHA-256 des pixels décodés d'un ImageBitmap
  dans un canvas détaché sRGB/RGBA, ou des bytes exacts d'une DataTexture.
- Hauteurs CPU réellement présentes : SHA-256 de la vue exacte, avec son offset
  et sa longueur ; aucun hash du buffer entier par erreur.
- Relations de partage des images et des buffers, taille du buffer propriétaire,
  format/type, orientation, espace couleur, prémultiplication et paramètres
  d'échantillonnage de la texture, dont filtres et matrice UV.

Les pixels des normales sont volontairement exclus : leur représentation est
la variable expérimentale. Leur présence, dimensions et partage des textures
restent contrôlés par l'admission structurelle précédente. Les empreintes
portent sur les pixels décodés, pas sur les bytes compressés du pack ni sur un
readback de texture GPU. Les propriétaires d'image autres qu'ImageBitmap ou
DataTexture sont refusés.

Les tâches doivent être absentes avant et aux points de contrôle pendant la
préparation. La structure du cache, les propriétaires, images, buffers et
paramètres de texture sont recontrôlés après chaque digest ; des bytes modifiés
pendant l'attente invalident le résultat. Un remplacement à pixels identiques
est également refusé. Ces points de contrôle ne prouvent pas une immobilité
continue entre deux lectures.

Limites de préparation : **160 entrées, 4 Mio par ressource, 384 Mio cumulés
hashés, 30 s**. Un dépassement, une horloge invalide, un compteur manquant, un
propriétaire illisible ou une empreinte partielle produit un refus. Aucun
résultat partiel n'est admis. La limite temporelle est vérifiée entre opérations
et après leur attente ; elle n'annule pas un digest système déjà lancé.

L'admission du contenu est liée à la preuve structurelle de la même préparation
(3–16 relevés couvrant au moins une seconde, cache et tâches identiques).
`contentMatched=true` concerne uniquement les rasters de base et hauteurs
résidentes. `memoryComparisonAdmitted`, `performanceAdmitted` et
`nativeQualified` restent **false**.

## Allocations de mesure et limites

Les ressources sont traitées séquentiellement. Les images partagées ne sont
décodées/hashées qu'une fois. Aucun pixel, propriétaire ou Promise n'est conservé
dans le résultat ; le canvas est réduit puis les références temporaires sont
retirées en fin de préparation, y compris en cas d'erreur. Les bitmaps d'origine
ne sont jamais fermés par le lecteur.

Cela alloue toutefois des buffers et du stockage canvas. Le maximum des buffers
explicitement vivants pour une opération est suivi, avec une limite théorique
de 12 Mio pour une image de 4 Mio. Ce compteur ne décrit ni le pic de PSS ni les
copies internes de Chromium, ni les déchets attendant le GC. La préparation
doit rester hors fenêtre et sa mémoire devra se stabiliser avant toute mesure.
Aucune collecte forcée ni neutralité mémoire de ce lecteur n'est revendiquée.

## Vérifications acquises

**18 cas locaux passent**, exécutés dans les deux configurations de diagnostic.
Ils couvrent les vues de buffers, la déduplication, les rasters inactifs différents,
les partages différents à pixels identiques, les mutations pendant digest, les
remplacements de propriétaires, le travail qui démarre, les données manquantes,
les limites et le lien avec la préparation. Ces tests portent sur le helper ;
leur double exécution ne constitue pas deux mesures moteur.

Dans le Chromium installé, **11 contrôles passent pour chacune des deux variantes**.
Le banc utilise les vrais modules cache/Three.js assemblés et de vrais ImageBitmap
2×2 à valeurs connues. L'état et la détection mobile sont des frontières simulées ;
scène et workers ne sont pas chargés dans ce banc de pixels. Il confirme les SHA
attendus, les entrées visible/inactive, la conservation du bitmap et du LRU,
l'absence de réhydratation des hauteurs inactives, le partage d'image et la détection
d'une couleur inactive différente. La paire passe l'égalité des entrées, sans
admission mémoire. Les très petits temps de ce fixture ne sont pas un benchmark.

Les deux assemblages complets passent aussi TypeScript en mémoire, zéro diagnostic
(quatre modules observés, onze fichiers virtuels au total en candidat). Qualité et
conservation sémantique après formatage sont vérifiées séparément.

Deux premières tentatives du banc Vite complet se sont bloquées avant les assertions
du navigateur. Le banc a ensuite été limité au cache et précompilé ; les sources
des tentatives, le timeout et les résultats sont conservés. Un test initial de
remplacement de texture attendait le mauvais motif de refus : il a été corrigé
pour remplacer les deux propriétaires sans changer leur partage, puis retesté.

## État et prochaine étape

Aucun téléphone accédé, APK construit/installé, pack copié, changement produit,
push ou publication. Disque D : **16,07 Gio libres** au contrôle de ce tour.

Prochaine action locale : préparer les fenêtres de mesure et leurs horloges avec
ces contrôles de résidence/contenu, puis assembler les APK portant le bridge et
qualifier son coût sur A53. Les mesures répétées de PSS et de présentations Android
restent ouvertes ; la résidence réelle complète et le coût du lecteur sur A53
ne sont pas encore admis. Le travail reste dans les étapes 1/4/7 du plan initial.

[Archive des preuves](experiments/normal-content-local-2026-10-12/manifest.json).
