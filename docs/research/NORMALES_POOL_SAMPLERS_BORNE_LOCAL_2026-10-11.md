# Normales : pool de samplers borné, qualification locale — 11 octobre 2026

**Le nettoyage est maintenant raccordé au vrai pool dans un candidat isolé.
Après cinq restaurations graphiques, les buffers RG retenus passent de 2,5 Mio
à zéro, avec des pixels identiques dans le scénario local. Three.js reste le moteur ;
le produit et les dépendances ne sont pas modifiés. Aucun gain Android n'est acquis.**

Ce lot poursuit le [contre-test précédent](NORMALES_RG8_CHAINE_RENDU_LOCALE_2026-10-11.md)
et l'étape 7 du [bilan](BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md).

## Modification et borne

Seul `src/modules/materialPool.ts` est remplacé virtuellement, au-dessus du candidat
RG déjà validé. Une WeakMap indexée par matériau conserve au plus quatre slots :
`uElevationMap`, `uNormalMap`, `uOverlayMap`, `uWaterMask`. Après chaque callback de
compilation, les cartes d'uniformes du même matériau partagent ces slots. La libération
les vide et nettoie aussi le shader courant. La destruction du pool les vide également.
Il n'existe aucune liste de générations, de WeakRef ou de shaders dans ce candidat.
Les callbacks de compilation et les shaders de tuiles restent ceux du produit.

Un slot est propre à un matériau de terrain ; les matériaux pairs restent indépendants.
La réutilisation du même matériau réaffecte ses slots à la nouvelle tuile, comme le font
déjà les mises à jour du shader courant dans Tile. La borne est par matériau, pas une
nouvelle limite du nombre de matériaux actifs. Les limites existantes de pool 6/12/18/24
restent intactes. Le nettoyage ne détruit aucune texture : leurs propriétaires décident
encore de leur libération. Le wrapper transmet `this` et le renderer au callback et
préserve son texte pour la clé de programme Three par défaut ; une clé explicite demeure
inchangée. Les uniforms non concernés ne sont pas remplacés.

## Résultats

| Contrôle                                           | Résultat                                                                       |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| Tests existants pool/Tile et nouveaux tests        | 47/47 ; standard, basic et depth, réutilisation sans recompilation             |
| Compilations répétées                              | 200 par type, quatre slots uniques ; toutes les générations libérées           |
| Réutilisation et pairs vivants                     | Nouvelle texture réaffectée au matériau réutilisé ; autre matériau préservé    |
| Débordement du pool                                | Nettoyage effectué avant destruction du treizième matériau en preset équilibré |
| Callback et cache de programmes                    | Receiver/renderer et clés par défaut, distinctes et explicites conservés       |
| TypeScript complet candidat                        | Huit sources virtuelles, tests du pool inclus, zéro diagnostic                 |
| Chaîne réelle navigateur                           | Dix cycles, 326 assertions par axe, toutes réussies                            |
| Terrain standard                                   | Cinq paires témoin/candidat exactes ; restauration et propriétaires préservés  |
| Profondeur                                         | Cinq paires exactes ; chaque restauration préserve les pixels                  |
| Basic 2D                                           | Deux paires exactes ; vraie réutilisation du matériau de Tile                  |
| Buffers RG via anciens uniformes après cinq cycles | Témoin 2 621 440 octets, candidat 0                                            |
| Après chaque libération + GC                       | Aucun buffer normal transféré vivant dans le candidat                          |
| Cartes d'uniformes de la sonde de collecte         | 400/400 collectées, sans retenir de texture                                    |

Les cycles utilisent le vrai worker, Manager, Tile, cache, file de construction,
géométries et pool de matériaux. Une réponse est partagée entre deux tuiles,
une troisième tâche coalescée est annulée et une tuile chaude réutilise le cache.
Les tuiles vivantes résistent à l'éviction et au départ de leurs pairs ; le dernier
propriétaire libère les ressources GPU. La garde de suppression Three reste appliquée
virtuellement et identique sur les deux axes. Elle ne fait pas partie du patch du pool.

La passe de profondeur rend directement les vrais `customDepthMaterial` des tuiles.
Elle leur transmet temporairement la map couleur, comme `WebGLShadowMap`, puis la
restaure. Le canal alpha RGBA encode la profondeur et ne peut servir de test d'opacité.
Cette passe valide les shaders et leurs samplers ; elle n'exécute pas le système complet
de cartes d'ombres, ses render targets ou toutes ses références internes.

## Tentatives et limites

Les contrôles TypeScript v1/v2 échouaient sur une annotation de receiver `this`
manquante. Le v3 réussit après son ajout, sans changement du comportement du callback.
Le premier script de correction a refusé un motif de remplacement qui ne correspondait
pas au format multiligne ; il n'a pas modifié le candidat avant cet arrêt.

Les essais navigateur v1/v2 s'arrêtent sur la référence à la garde de couverture de
profondeur. Le banc demandait un alpha opaque alors que le shader encode la profondeur
dans RGBA ; la transmission temporaire de la map couleur et ce critère ont été corrigés.
Le v2 ne rapporte aucune erreur de compilation ou GL. Ces deux essais ne sont pas des
comparaisons consommées ni des échecs du candidat. Le v3 termine les deux axes sans
erreur console, page, GL ni requête externe. Les sources exactes et résultats des essais
interrompus sont conservés avec le passage réussi.

Après le formatage final, les sources consommées et les sources courantes sont
comparées sous forme canonique : aucune différence fonctionnelle. Le contrôle
TypeScript v4 réussit ; les tests v2 passent 47/47, dont trois nouveaux cas qui
mettent à jour les slots du shader courant sans compiler de nouveau shader.
Les 44 tests du premier passage restent conservés.

SwiftShader et des rasters synthétiques 512² servent à vérifier le contrat local.
La collecte forcée et les WeakRef observent les buffers JavaScript ; elles ne mesurent
ni PSS, ni mémoire native des ImageBitmap, ni pics Android. Les maps d'uniformes
historiques que Three conserve ne sont pas toutes détruites : leurs quatre références
de samplers sont vidées. La sonde de 200 générations par axe crée des maps sans les
enregistrer dans le renderer ; elle vérifie que le pool ne les possède pas, séparément
des cinq restaurations réellement rendues. Aucun gain général de FPS ou d'énergie.

## Décision et suite

Qualification locale positive pour ce candidat RG + garde + pool borné. Aucun remplacement
de moteur, fusion au produit, APK, installation ou publication dans ce lot.
La prochaine étape est l'assemblage Diagnostic local, avec budget disque et vérification
de provenance, puis une comparaison native A53 autorisée : scènes couvertes, départs
froids/chauds appariés, gestes, transitions, cycles de restauration, frames réellement
présentées et pics mémoire. La confirmation S23 et l'énergie restent distinctes.
Les campagnes précédemment closes ne sont pas relancées.

Sources et preuves légères : `docs/research/experiments/normal-sampler-pool-2026-10-11/`.
Les archives sont sans perte, avec empreintes originales et stockées ; aucun dépôt,
pack pays ou APK n'est dupliqué. Le relais local figure dans
`outputs/progressive-terrain/normal-sampler-pool-local-2026-10-11/HANDOFF.md`.
