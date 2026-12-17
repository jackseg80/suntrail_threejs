# Capture brute — résultat du pilote A53, 13 octobre 2026

**La référence passe les contrôles de capture complète en 2D et 3D sous 5 ms.
Le pilote s'arrête ensuite sur un type d'image non pris en charge par le lecteur
d'empreintes. Aucun passage de performance, trace ou candidat installé.
L'entrant et les fichiers sauvegardés sont restaurés exactement.**

Three.js reste le moteur. Base `64f667521a4cc0e1baca3ac42a7f716d29eaf65f` ;
nouveaux [APK et lanceur préparés](NORMALES_APK_CAPTURE_PC_PREPARES_2026-10-13.md),
installation et pilote explicitement autorisés par le propriétaire.

## Résultats acquis

A53 `SM-A536B` / `R5CT309CGAV`, déverrouillé, thermique 0, batterie 21,9 °C,
sans guidage/REC. Sauvegardes actuelles vérifiées avant mutation : réglages
27 136 octets, petites données 231 936 octets. APK entrant réutilisé après égalité
de SHA actuelle `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.

| Contrôle référence | Cache / actives | Trois captures synchrones téléphone | Résultat                                                             |
| ------------------ | --------------- | ----------------------------------- | -------------------------------------------------------------------- |
| 2D                 | 65 / 45         | 4,0 ; 1,3 ; 1,2 ms                  | Résidence complète admise, états stables                             |
| 3D                 | 120 / 57        | 1,1 ; 1,1 ; 1,8 ms                  | Trois captures stables ; étape d'empreinte atteinte après les gardes |

En 2D : 19 lectures légères, maximum 3 ms, trois captures complètes, attente
totale 11 229 ms. La conversion hôte des trois captures coûte respectivement
1,194 ; 0,441 ; 0,256 ms, hors durée téléphone. Les sorties restituées sont
identiques aux captures brutes reconverties ; les critères de résidence existants
passent, y compris cache/LRU/alias/travaux/profil. Les trois observations 3D sont
conservées et leur stabilité est aussi vérifiée par relecture canonique indépendante.

Les six lectures distantes durent de 38,2 à 81,8 ms, mesurées sur le PC.
Charges JSON de 29 121 à 56 526 octets ; taille et coût de sa mesure hôte conservés.
Ce temps de lecture inclut transfert/liaison ; il n'isole pas la sérialisation
native. Le plafond de 5 ms porte uniquement sur la capture brute synchrone.

Le précédent pilote avait arrêté son premier manifeste complet 2D à 5,9 ms.
Le nouvel observateur franchit cette garde pendant ce pilote, mais les deux essais
ne forment pas une paire de performances contrôlée : aucun pourcentage de gain
A53 ou de fluidité produit n'est déduit de leur différence.

## Arrêt et limites

Phase `reference:3d-controls`, appel d'empreinte :
`Unsupported resident image owner`. Le lecteur d'empreintes actuel accepte les
rasters `ImageBitmap` ; les textures de données disposent d'une autre voie.
Le type exact de l'image refusée n'a pas été enregistré. Le produit possède aussi
des textures de secours sur canvas dans `src/modules/terrain/Tile.ts` : c'est une
piste locale à vérifier, pas l'identification démontrée de l'image de cet essai.

La capture complète 3D et la garde de couverture ont terminé avant cet appel
d'après le chemin qualifié du lanceur. La valeur exacte de couverture, le résumé
des lectures légères 3D et leurs coûts de conversion hôte ne sont pas enregistrés :
ils ne sont pas revendiqués. Les six bruts et les coûts téléphone/transfert restent
disponibles. Le résultat détaillé 3D était sauvegardé seulement après l'empreinte,
ce qui explique cette limite de journalisation.

Le fingerprint échoué conserve son erreur et aucun contenu partiel admis.
Pas de fenêtre de 30 s, de trace, de PSS ou de présentations physiques ; pas
d'installation du candidat. **Méthode globale non admise**, aucun gain général
de mémoire, de FPS ou d'autonomie. Pas de purge, réhydratation ou GC forcé.
Pilote consommé, aucune relance favorable ou modification des seuils.

## Restauration et conservation

Restauré le **13 octobre à 12:29:46 Suisse** (`2026-10-13T10:29:46.403Z`).
Les six contrôles sont vrais : trois APK/UID/versions exacts, fichiers de réglages
exacts, fichiers de données sauvegardés exacts, redirections ADB exactes, cinq
espaces Git exacts et Diagnostic arrêté. Production et Progressive préservés.
Ne pas extrapoler cette vérification aux cookies/caches hors sauvegarde.

Les sources qualifiées du lanceur sont encore identiques à leurs SHA. Sources
produit inchangées, sept fichiers étrangers conservés. Petites preuves archivées,
sans réglages privés, APK ou pack supplémentaire ; aucun push/publication.

## Suite

Revenir en local : vérifier les types d'images effectivement produits par les
voies de secours et étendre le lecteur d'empreintes aux types pris en charge,
avec tests de pixels, partage et mutations. Enregistrer également le résultat
3D et les coûts hôte avant l'empreinte, même lorsqu'elle échoue. Préparer ensuite
un nouveau pilote distinct seulement après validation ; ne pas rejouer celui-ci.
La décision RG/gardes reste ouverte et Three.js reste retenu.

[Revue](experiments/normal-capture-a53-2026-10-13/review.json.gz),
[résidence 2D](experiments/normal-capture-a53-2026-10-13/reference-2d-residence.json.gz),
[résultat du pilote](experiments/normal-capture-a53-2026-10-13/pilot-result.json.gz),
[restauration](experiments/normal-capture-a53-2026-10-13/restoration.json.gz).
