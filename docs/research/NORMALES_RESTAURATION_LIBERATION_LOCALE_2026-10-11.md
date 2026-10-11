# Libération des normales après restauration : contre-test local — 2026-10-11

Base `6d310d84ea262d1660b8dc4123c97b4189dcd768`, Three.js installé 0.184.0.
Suite de l'audit `NORMALES_TEXTURES_FORMAT_PROPRIETAIRES_2026-10-11.md`.
Correctif expérimental servi uniquement par le banc local ; aucun fichier de
SunTrail ou de node_modules modifié, aucun appareil, APK, réseau externe ou push.

## Résultat

Le contre-test exécute **20 cas et 636 assertions** dans Chromium/WebGL2/
SwiftShader : dix cas de référence et dix correspondants avec protection.
La référence produit l'erreur GL 1282 à la libération après restauration dans
les dix cas ; les dix cas candidats terminent cette libération avec erreur 0.
Ces assertions incluent la confirmation des résultats négatifs de référence.

Les normales compactes et non compactes sont testées, avec les pixels
5×3 produits par la fonction réelle du worker et la Texture construite par
le bloc réel de Tile.ts. Les cinq scénarios sont :

| Scénario, pour chaque encodage                      | Référence : erreur finale | Protection : erreur finale |
| --------------------------------------------------- | ------------------------: | -------------------------: |
| Une restauration, puis réenvoi                      |                      1282 |                          0 |
| Une restauration sans réenvoi avant libération      |                      1282 |                          0 |
| Cinq restaurations successives, texture conservée   |                      1282 |                          0 |
| Deux Texture clones partageant la même Source       |                      1282 |                          0 |
| Deux propriétaires de cache et deux tuiles vivantes |                      1282 |                          0 |

Les pixels RGBA relus restent exactement identiques avant/après restauration
et après nouvelle initialisation d'une texture précédemment libérée. L'éviction
du cache et la première libération préservent la texture encore utilisée.
Deux clones partagent un seul objet GPU compté, conservé pour le frère vivant.
Après le dernier propriétaire, les compteurs de textures de toutes les
générations capturées sont à zéro et tous les écouteurs de libération de ces
textures ont été retirés. La seconde libération est sans effet ; le bitmap
reste ouvert pour permettre une nouvelle initialisation, puis le banc le ferme
après sa dernière utilisation. Aucune méthode GL n'est interceptée dans ce banc.

Décision : `ISOLATED_DELETE_GUARD_LOCAL_PASS_NO_PROMOTION`.
La cause de l'erreur locale est verrouillée pour ces textures : l'ancien
gestionnaire tente de supprimer un handle invalidé par la perte du contexte.
La protection empêche cette opération tout en laissant terminer la comptabilité
de Source et de références de chaque gestionnaire.

## Protection exacte et limites

Dans `WebGLTextures.deleteTexture`, remplacer uniquement :

```js
_gl.deleteTexture(textureProperties.__webglTexture);
```

par :

```js
if (_gl.isTexture(textureProperties.__webglTexture)) {
    _gl.deleteTexture(textureProperties.__webglTexture);
}
```

Le module Three.js installé est lu puis transformé en mémoire par un plugin du
serveur de test. Un seul site doit correspondre ; ses empreintes d'entrée et
de sortie, le code remplacé et le code servi sont enregistrés. Les deux versions
utilisent exactement les mêmes données et la même création de texture.
Ni dépendance remplacée sur disque, ni écouteur supprimé arbitrairement,
ni fermeture du bitmap, ni remise à zéro artificielle de compteur.

La protection **ne retire pas immédiatement les anciens écouteurs pendant
qu'une texture reste vivante** : après cinq restaurations, leur nombre atteint
six, puis revient à zéro à sa libération. Elle ne constitue donc pas un budget
de rétention général du renderer. Render targets, matériaux/programmes,
géométries, application complète et reprise WebView Android restent hors scope.
Le délai de rechargement automatique de SunTrail n'est pas simulé. Le coût
du test `isTexture` n'a pas été mesuré sur téléphone.

Ce lot ne promet ni gain de RAM/PSS, ni fluidité ni autonomie. Il ne livre pas
un nouveau moteur, n'active pas RG8 et n'intègre pas le correctif dans SunTrail.
La référence produit conserve le comportement actuel tant qu'une intégration
distincte n'est pas décidée et validée. Aucun ancien candidat CPU ou de
continuité n'est relancé pour obtenir un résultat favorable.

## Vérification et conservation

Tentative unique `counter-v1`, résultats individuels des 20 cas, résumé,
preflight, empreintes des modules réellement servis et scripts conservés dans
`outputs/progressive-terrain/normal-restore-disposal-local-2026-10-11`.
Archive légère : `experiments/normal-restore-disposal-2026-10-11/manifest.json`.
Les scripts actuels passent leurs contrôles explicites de syntaxe, format et
lint. Les cinq espaces Git et sept travaux étrangers sont conservés, index
vide après commit autorisé, sans push. Les sources étant inchangées, les
contrôles produit antérieurs sont réutilisés ; le check global n'est pas
revendiqué vert, ses sept défauts de formatage historiques demeurant présents.

La prochaine expérience locale est un prototype de **stockage physique RG8
des seules normales compactes**, à calcul de normales inchangé. Il devra
préserver exactement R/G, l'orientation, le filtrage, les rangées impaires,
les normales issues du halo parent, le repli non compact, les propriétaires et
la restauration. La protection locale peut servir à isoler l'erreur de
référence connue, avec deux axes explicitement séparés : format et libération.
Une économie nominale de texels n'autorisera pas à conclure à un gain PSS ou
de vitesse. L'A53 n'est pas nécessaire pour ce prochain contrôle local.
