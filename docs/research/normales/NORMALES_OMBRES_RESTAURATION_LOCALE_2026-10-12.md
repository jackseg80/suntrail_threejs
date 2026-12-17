# Normales, ombres et restauration : qualification locale — 12 octobre 2026

**Le contrôle des vraies ombres PCF révèle un défaut de libération après restauration
que les APK préparés ne corrigent pas. Un nouveau candidat isolé élimine les
85 suppressions invalides observées après cinq restaurations, conserve les pixels
et libère les ressources valides. Aucun téléphone ni APK n'a été modifié.**

Le propriétaire a demandé de rester en local. Ce lot poursuit l'étape 7 et les
[APK préparés](NORMALES_RG8_DIAGNOSTIC_PREPARE_2026-10-12.md). Les preuves du
[pool borné](NORMALES_POOL_SAMPLERS_BORNE_LOCAL_2026-10-11.md) sont réutilisées.
Le produit, Three installé et les autres espaces Git restent inchangés.

## Ce qui est réellement exercé

Le vrai worker, Manager, Tile, cache, queue, géométries et pool sont servis depuis
le dépôt, avec les sources RG virtuelles déjà validées. La scène utilise
`PCFShadowMap`, comme SunTrail, une lumière directionnelle, sa vraie carte d'ombres
512² et les `customDepthMaterial` des tuiles. Un objet occultant du banc projette
une ombre sur le relief. Désactiver la projection du soleil modifie **149 pixels**
dans chaque cycle ; la réactivation revient aux pixels exacts. Le test ne se
contente donc pas d'une texture d'ombres allouée.

Chaque cycle vérifie le partage d'une réponse entre deux tuiles, l'annulation
partielle d'une tâche coalescée, le cache chaud, les propriétaires vivants malgré
l'éviction et le départ des pairs, les pixels après restauration et la libération
du dernier propriétaire. Les deux textures de normales RG représentent toujours
1 Mio de texels, avec 512 Kio de buffer partagé. Les trois ressources auxiliaires
sont la LUT DFG et les deux textures du render target d'ombres, pas des normales
oubliées. Les cartes d'ombres sont libérées lors de la fermeture du banc.

## Défaut et correction ciblée

Le contre-test montre, après cinq restaurations, **85 erreurs GL 1282** lors de
la fermeture de la scène :

| Phase et ressource               | Nombre |
| -------------------------------- | -----: |
| Pool de géométries — buffers     |     25 |
| Pool de géométries — VAO         |     15 |
| Objet occultant — buffers        |     20 |
| Objet occultant — VAO            |     15 |
| Carte d'ombres — framebuffer     |      5 |
| Carte d'ombres — texture couleur |      5 |

Tous ces appels visent des handles d'un ancien contexte : leur test `is*` est faux.
La garde historique des normales ne couvre pas les autres points de suppression.
La correction intermédiaire des deux sites d'ombres supprime dix erreurs, mais
laisse les 75 erreurs des géométries ; elle est conservée comme résultat partiel.

Le candidat final ajoute quatre gardes dans la représentation virtuelle de
`three.module.js` : framebuffer 2D, texture d'attachement, buffer d'attribut et VAO.
Chaque site est unique et vérifié par ancre exacte. La protection initiale des
textures demeure. Un handle courant valide est toujours supprimé ; seuls les
handles déjà invalides sont écartés. Les propriétés, compteurs, caches et callbacks
de libération restent exécutés. Aucun nouveau pool GPU ou mécanisme d'allocation.

Ce n'est pas une purge anticipée des anciens écouteurs : ils restent associés aux
objets vivants jusqu'à leur libération. Les branches cube, framebuffer à niveaux,
renderbuffers multisample et VSM ne sont pas qualifiées par ce lot et ne reçoivent
pas de nouvelles gardes spécifiques. Les contextes WebGL1 ne sont pas testés.

## Résultats et limites

Le passage final comprend **16 cycles et 1 013 assertions**, plus **11 paires de
rendus exactes**. Les nombres d'assertions incluent la reproduction explicite du
défaut dans les témoins ; ils ne rendent pas ces témoins aptes à la promotion.

| Axe                                                   |          Cycles | Buffers RG retenus après GC | Erreurs GPU à la fermeture |
| ----------------------------------------------------- | --------------: | --------------------------: | -------------------------: |
| RG + garde historique, pool original                  | 5 restaurations |            2 621 440 octets |                         85 |
| RG + garde historique, pool borné des APK préparés    | 5 restaurations |                           0 |                         85 |
| RG + pool borné + quatre nouvelles gardes             | 5 restaurations |                           0 |                          0 |
| Même candidat, cycle ordinaire sans perte de contexte |               1 |                           0 |                          0 |

Les wrappers de fin de scène observent chaque suppression et lisent immédiatement
son erreur GL pour l'attribuer à la ressource et à la phase. Les erreurs sont
conservées dans le journal ; elles ne sont pas masquées par une simple lecture
finale qui aurait vidé leur état. Le candidat exige un journal sans aucune erreur.
Des WeakRef suivent les buffers/VAO créés : les handles de la génération courante
ne sont plus valides après fermeture, ce qui vérifie que les gardes ne retiennent
pas les ressources GPU actuelles. Les traces n'entretiennent pas de références
fortes aux objets ou aux buffers transférés.

SwiftShader, scène synthétique et rendu 144×112 qualifient le contrat local, pas
les performances Android. La collecte forcée concerne les buffers JavaScript,
pas la PSS, les ImageBitmap natifs ou les allocations privées du driver. Le lot
ne qualifie ni navigation complète, taille d'ombres native, FPS, GPU mobile, pic
mémoire ou autonomie. L'absence d'erreur de suppression n'est pas une mesure
d'économie mémoire ou de durée de frame.

## Essais conservés et décision

Le v1 s'arrête sur le témoin visuel : couper seulement `shadowMap.enabled` ne
reproduisait pas la désactivation du soleil dans SunTrail. Le v2 coupe aussi
`light.castShadow` ; cinq cycles de rendu passent, mais le nettoyage final échoue.
Le v3 détecte une erreur déjà présente après libération des géométries, avant celle
des ombres. Le v4 attribue 85/85/75 erreurs aux trois axes et confirme le gain RG
du pool. Le v5 est le passage final positif du nouveau candidat ; les témoins
conservent leurs défauts. Les tentatives interrompues, sources exactes et contre-
exemples sont archivés sans perte.

Décision : qualification locale positive des gardes ciblées, aucune promotion.
**Les APK du commit `fafc1a52` restent conservés, mais n'embarquent pas les nouvelles
gardes et ne qualifient pas une fermeture de scène sans erreur après restauration.**
Leur qualification antérieure de construction/signature est toujours valide ;
elle ne suffit pas à qualifier ce nouveau périmètre fonctionnel.

Prochaine étape locale : incorporer les nouvelles gardes à l'assemblage Diagnostic,
vérifier sa provenance et actualiser le protocole avant toute admission native.
L'instruction actuelle reste de travailler en local. Aucun accès ADB, installation,
reconstruction d'APK, push, modification produit ou publication dans ce lot.

Preuves : `docs/research/experiments/normal-rg8-shadows-2026-10-12/`.
Relais : `outputs/progressive-terrain/normal-rg8-shadows-local-2026-10-12/HANDOFF.md`.
