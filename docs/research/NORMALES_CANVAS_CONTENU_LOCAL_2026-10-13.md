# Lecteur des images sur canvas et preuves 3D — validation locale du 13 octobre 2026

**Le lecteur Diagnostic accepte maintenant les canvas utilisés par les voies
de secours du produit. Pixels, partage et mutations sont vérifiés en local.
Les contrôles 3D sont sauvegardés avant l'empreinte, y compris si elle échoue.
Aucun nouvel APK, accès A53 ou gain de performance produit dans ce lot.**

Base Git `346d87dc72776ee71e05f384bcf437e8529d72f4`. Le
[pilote A53 précédent](NORMALES_CAPTURE_PILOTE_A53_2026-10-13.md) est consommé :
six captures complètes sous 5 ms, puis arrêt sur un type d'image non supporté,
entrant restauré. Son type exact reste inconnu ; ce correctif ne constitue pas
une identification rétrospective de l'image refusée.

## Lecteur et garde de cohérence

Le lecteur accepte explicitement `ImageBitmap`, `HTMLCanvasElement` et
`OffscreenCanvas`, sans reconnaître un objet seulement parce qu'il possède une
méthode `getContext`. Il utilise son propre canvas détaché pour extraire les
pixels RGBA/sRGB ; il ne modifie, redimensionne ou ferme aucune image résidente.
Les rasters illisibles et les autres types restent refusés. Le message d'un type
non supporté indique désormais son tag, pour éviter un nouvel échec sans information
sur la classe. La voie des textures de données et leurs octets bruts est conservée.

Un canvas peut changer pendant un calcul SHA asynchrone. Chaque image mutable
unique conserve donc un témoin de ses pixels initiaux. Après tous les calculs,
une passe **synchrone sans attente asynchrone** relit les canvas et compare chaque
octet avant le snapshot final. Un changement observé de pixels, dimensions,
propriétaire, paramètres ou résidence invalide l'empreinte. Le partage d'une image
reste dédupliqué et son alias canonique est conservé.

Les témoins de pixels retenus sont bornés à **4 Mio au total**, libérés des
références en `finally`. C'est une nouvelle limite stricte de préparation : elle
peut arrêter un état comportant trop de canvas. Ce n'est pas une limite à la RAM
totale du lecteur ; canvas détaché, pixels de lecture et copie de hash ont leurs
tampons propres, dont le pic logique conservateur est comptabilisé. Aucun GC forcé
ni économie de RAM réelle déduite.

Limites antérieures conservées : 160 entrées de contenu, 4 Mio par ressource,
384 Mio cumulés hachés et 30 secondes de préparation. Capture brute synchrone
toujours plafonnée à 5 ms ; délai partagé d'attente/capture/tri de 60 secondes.
La lecture de pixels et la passe de vérification restent hors fenêtre de performance.

L'empreinte ajoute la liste des classes des propriétaires, par alias et dimensions,
ainsi que les compteurs de témoins/vérifications. L'admission exige une liste
complète et des classes identiques entre référence et candidat. **Des pixels égaux
dans un ImageBitmap d'un côté et un canvas de l'autre ne suffisent pas** pour
admettre des conditions résidentes comparables. Les anciens critères de contenu,
layout, alias, buffers CPU et résidence restent requis ; aucune donnée partielle
n'est admise. Les formats compacts des normales restent traités selon leur
contrat existant, et les normales restent exclues des empreintes de rasters de base.

## Conservation des étapes 3D

Le véritable adaptateur, importé uniquement comme fonction inerte, enregistre
le résultat de quiescence/résidence 3D immédiatement après sa collecte. Il
enregistre aussi la couverture avant de vérifier son admission et d'appeler
l'empreinte. Les captures et coûts de conversion hôte restent ainsi disponibles
si le lecteur d'images échoue ensuite. Un échec d'enregistrement arrête la préparation
avant couverture/empreinte ; une couverture refusée est conservée et interdit
l'empreinte. L'orchestration de nettoyage/restauration indépendante reste conservée.

Ce lot ne fournit pas de nouvelle entrée CLI native : l'adaptateur corrigé est
un prototype local, pas un pilote déjà qualifié pour installation. Les anciens
lanceurs, APK et campagnes restent inchangés.

## Preuves locales

- **44 tests Node** : suite du lanceur conservée, plus trois cas passant par le
  véritable adaptateur pour l'ordre des enregistrements et leurs échecs. Aucun ADB.
- **23 tests par variante** : 18 cas de contenu et cinq contrôles des vrais modules,
  bridges absents hors mode test, cache/LRU inchangés. Référence et RG/gardes passent.
- **35 contrôles Chromium par variante** : vrais ImageBitmap/canvas HTML/OffscreenCanvas
  et textures Three ; SHA exacts, partage, admission, différence CPU, mutation
  pendant le premier hash et pendant le hash CPU suivant, redimensionnement,
  canvas transparent, types non supportés, erreurs de lecture et bornes.
- Les deux secours de `Tile.ts` sont reproduits : élévation transparente d'un
  canvas HTML par défaut de 300×150 pixels et couleur `#c8dde3` sur 256×256 pixels,
  avec `CanvasTexture`. Leurs empreintes sont exactes.
- Limite des témoins : 16 images indépendantes de 256×256 acceptées exactement
  à 4 Mio ; une dix-septième refusée. Types différents à pixels égaux et liste
  des propriétaires incomplète sont refusés.
- Overlays TypeScript sans diagnostic, inchangés après l'ajout de la garde des
  classes dans le helper JavaScript. Sources utilisées, formatage sans changement
  sémantique, syntaxe et ESLint vérifiés. Les anciens tests produit inchangés
  ne sont pas relancés ; aucun nouveau check global n'est revendiqué.

Les tests Chromium bloquent les requêtes externes. Ils utilisent des fixtures
synthétiques et une horloge déterministe pour la capture ; ils ne mesurent ni
terrain Android, coût natif de l'empreinte, FPS, PSS ou autonomie. Sources produit,
cinq espaces Git et sept fichiers étrangers conservés. Pas de push/publication,
nouveau pack ou worktree ; petites preuves compressées.

## Suite

Préparer le lanceur complet et les deux APK corrigés, vérifier leur contenu minifié
et natif, puis proposer un **nouveau** pilote après autorisation distincte.
Vérifier aussi sur A53 la classe réellement rencontrée, le budget d'empreinte et
la nouvelle limite de témoins. Le pilote précédent reste clos. La décision
RG/gardes reste ouverte ; Three.js reste le moteur retenu.

[Qualification](experiments/normal-canvas-content-local-2026-10-13/review.json.gz),
[tests Chromium](experiments/normal-canvas-content-local-2026-10-13/browser.json.gz),
[tests du lanceur](experiments/normal-canvas-content-local-2026-10-13/tests-pilot-qualified.tap.gz)
et [sources conservées](experiments/normal-canvas-content-local-2026-10-13/manifest.json).
