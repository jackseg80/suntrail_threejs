# DEM parent partagé — prototype CPU isolé, 11 octobre 2026

Le prototype partage une source CPU entre enfants et conserve les résultats
actuels des trois consommateurs contrôlés. **Il reste isolé : les lectures CPU
sont plus coûteuses que celles d’un raster enfant déjà calculé.** Aucun changement
de `src/`, du moteur, des shaders, des APK ou du téléphone dans ce lot.

Référence : `a4e31ecabf60534caae50959b759ee387fbb6977`, source 5.92.2 identique
au lot de zoom accepté `17ecefcb` dans `src/`. Suite de l’audit
`PARTAGE_DEM_PARENT_AUDIT_LOCAL_2026-10-11.md`, étape 4 du plan mémoire.
Archive : `docs/research/experiments/resident-parent-prototype-2026-10-11/`.

## Prototype et propriétaires

`ParentStore` admet une source par clé canonique : identité/version du pack ou de
la source, génération, XYZ, dimension et politique de décodage. Les références
actives, cache et requêtes sont distinctes. Les enfants ne conservent aucun raster
RGBA ni halo : ils reconstruisent leurs texels à la demande avec le contrat
d’arrondi/interpolation existant. Le descripteur compose aussi les offsets
hybrides au-delà de z14.

La source privée est une copie défensive unique, de taille exacte, même si le
loader donne une vue dans un tampon plus grand. Son appelant ne peut donc pas
modifier/détacher le relief partagé. Le coût transitoire du tampon fourni et de
cette copie existe ; il n’est pas inclus dans le compteur résident du store.
Aucune utilisation implicite de `SharedArrayBuffer`, aucun transfert d’un tampon
commun vers un autre worker, aucune copie par enfant.

Le budget d’admission inclut les octets résidents et les réservations des sources
en attente. Il refuse une nouvelle source si le budget serait dépassé. Ce n’est
pas un budget de toute la WebView : descripteurs, Maps, objets transitoires de
lecture, loader et autres couches restent en dehors. Il n’y a pas de cache parent
inactif implicite : après le dernier propriétaire, le store retire l’entrée et
sa référence au tampon. La récupération physique de mémoire dépend encore du GC.

## Comparaisons avec le code actuel

Le banc extrait par l’AST TypeScript les fonctions **actuelles**
`getTerrainAltitudeAt`, `getSimpleAltitude`, `buildGrid`, `decodeTerrainRGB` et la
méthode `updateHybridSettings` de Tile. Il exécute réellement ces fonctions avec
leurs dépendances minimales. Pour l’analyse, une tuile hint explicite est fournie :
ce contrôle ne qualifie pas le choix de tuile dans l’index ni une interaction UI.
Le rééchantillonneur et le calcul des normales sont aussi les modules réels.
Les sources sont figées par SHA-256.

Les fixtures restent synthétiques : plat, plan au décimètre, crête, retenue RGB,
sentinelle opaque et trou transparent, ainsi qu’un raster mixte pour les grandes
dimensions. Le cas alpha teste l’utilitaire pur ; le canvas worker réel utilise
`alpha:false`. Aucun raster du pack réel n’a été décodé dans ce lot.

| Contrôle                           | Résultat du prototype final                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| Tests Node                         | 16 réussis, 0 échec, 0 ignoré                                                   |
| Descripteurs contrôlés             | 423, ratios 1/2/4, zooms 12/13/14/15/18/22                                      |
| Analyse avec exagération 0/1/2,5/5 | 134 244 lectures, égalité stricte avec le code actuel                           |
| Végétation                         | 134 244 lectures, égalité stricte                                               |
| Grilles physiques de parcours      | 45 grilles 128², 737 280 valeurs Int16 identiques                               |
| Texels RGBA contrôlés              | 8 289, identiques                                                               |
| Halo non arrondi                   | 12 600 valeurs, égalité stricte                                                 |
| Normales compactes et complètes    | 252 cartes, octets identiques                                                   |
| Dimensions représentatives         | 256², 512², 1024² ; ce ne sont pas des dimensions mesurées d’une scène actuelle |

Le petit raster 8² est contrôlé pour tous ses enfants et des positions de bord et
fractionnaires. Les grandes dimensions utilisent une sélection de texels/points,
ainsi que les grilles de parcours complètes ; ce n’est pas une comparaison de
tous les pixels de toutes les grandes tuiles. Les tests de zoom supérieur à 14
incluent les usages analyse/végétation et les grilles issues du raster worker,
qui conservent leur convention de réduction sans offset supplémentaire.

## Durée de vie et budget

Treize scénarios de propriété complétés :

- Seize enfants, un tampon parent ; accès bloqué après libération et suppression
  de la référence au dernier propriétaire.
- Chargement parent coalescé ; annulation d’un seul enfant en attente sans annuler
  l’autre ; dernière attente annulée, chargement source annulé.
- Réponse tardive ignorée, y compris quand une nouvelle demande de même clé existe.
- Éviction cache indépendante des propriétaires actifs et requêtes ; libération
  idempotente et rechargement local exact après éviction.
- Reset : propriétaires résidents invalidés, attentes rejetées, ancienne réponse
  incapable de réintroduire une génération obsolète.
- Clés distinctes pour source/version/génération/XYZ/dimension/décodage.
- Budget bornant aussi les chargements concurrents ; mêmes parents réutilisés.
- Erreur de décodage, taille incorrecte, entrée détachée, puis nouvelle demande.
- Copie privée protégée contre mutation/détachement et contre un gros tampon externe.
- Annulation avant dispatch, identités/coordonnées invalides, absence de propriétaire
  perdu, puis cinq cycles créer/évincer/libérer/reset revenus à zéro.

Ce sont des scénarios de store CPU, **pas** cinq cycles de mémoire sur A53. Ils ne
qualifient pas encore le protocole worker/main ni les événements, générations et
invalidations réels de l’application. L’abort concerne le chargement en attente ;
une référence déjà reçue doit être libérée explicitement par son propriétaire.

## Octets observés dans le store

Avec seize enfants 512² : un seul ArrayBuffer résident appartenant au store,
**1 048 576 octets (1 Mio)**, seize propriétaires actifs, zéro réservation restante.
Après quinze libérations, le parent est toujours présent ; après la dernière,
zéro tampon/source/référence résident dans le store. Les compteurs utilisent les
identités réelles des ArrayBuffer internes, pas une somme cache + tuile.

Seize rasters enfants RGBA de cette dimension représenteraient 16 Mio. La
différence nominale de 15 Mio concerne ces seuls tableaux CPU. Les tableaux de
référence restent volontairement disponibles dans le banc et ne sont pas ajoutés
à ce compteur. Il ne s’agit donc **ni d’une baisse du heap de 15 Mio mesurée ici,
ni d’un gain PSS obtenu sur téléphone**. Les bitmaps et normales enfant restent
nécessaires au pipeline actuel ; les cacher par une estimation GPU serait faux.

## Coût de lecture : réserve majeure

Un microbanc Node chaud compare la fonction d’analyse actuelle avec hint à celle
du prototype sur un parent 512² synthétique : 128 positions, échauffement de
5 000 lectures par variante, puis cinq paires alternées de 20 000 lectures par
variante. Les sommes de résultats sont strictement identiques dans chaque paire.

| Version locale                                                            | Médiane référence / 20 000 | Médiane prototype / 20 000 | Rapport |
| ------------------------------------------------------------------------- | -------------------------- | -------------------------- | ------- |
| Première implémentation exacte                                            | 0,928 ms                   | 14,585 ms                  | 15,72×  |
| Prototype final : contrôle propriétaire une fois par interpolation source | 1,032 ms                   | 3,268 ms                   | 3,17×   |

La correction réduit les vérifications répétées par octet RGB et garde le tampon
privé. Elle ne change pas l’interpolation, la précision, les seuils ou les octets.
Tous les tests ont été refaits après ce changement.

Les temps sont propres à ce microbanc Node, sans index, navigation, renderer,
WebView ni A53. Les valeurs absolues très courtes peuvent fluctuer ; les cinq
paires finales montrent toutes un prototype plus lent. Ce constat suffit à
conserver une réserve CPU, sans convertir ce rapport en prédiction de FPS ou de
temps solaire sur téléphone. Reconstituer les quatre texels enfant demande
toujours davantage de travail qu’interpoler un tableau enfant déjà disponible.

## Essais et décision

L’essai v1 avait 14 tests réussis et deux échecs : une assertion attendait le
littéral `3107.1`, alors que le décodeur réel produit `3107.1000000000004` ; le
compteur final de scénarios était donc incomplet. Le banc a été corrigé pour
comparer avec le **décodeur réel**, sans tolérance ajoutée et sans changement du
store. Sources/logs conservés. v2 est exacte mais coûteuse ; v3 optimise l’accès
interne et repasse les seize tests. Les preuves v1/v2/finales restent distinctes.

**Prototype CPU validé sur ces fixtures et cycles ; aucune promotion applicative.**
L’économie potentielle est étayée pour les tableaux détenus par ce store isolé,
pas pour le téléphone. Le surcoût CPU subsiste et rend une intégration immédiate
injustifiée. La référence actuelle reste conservée.

Prochaine action utile, en local : comparer une politique bornée de lectures
préparées ou de cache des seules données réellement sondées, avec les mêmes
fonctions de référence et un budget explicite. Décider si le compromis conserve
une économie utile sans pénaliser les nombreuses sondes ; sinon clore cette
variante CPU. Ne pas passer directement à un prototype GPU ou à une compilation
APK pour éviter ce défaut. La liaison aux vrais propriétaires worker/cache/Tile,
la disponibilité physique, les événements, la restauration GPU et le pack réel
restent des étapes séparées si une politique acceptable se dégage. Aucun A53
nécessaire pour cette prochaine étape locale. Aucun mélange avec F/K/I/J/M.
