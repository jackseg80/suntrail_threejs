# Contrôle du cache — analyse locale, 13 octobre 2026

**La réduction des recherches d'identifiants conserve le contrat mais ne démontre
pas une accélération régulière de la première capture. Elle n'est pas sélectionnée
pour un nouvel APK. Un complément minimal au message d'arrêt est préparé en local
pour connaître la taille du cache lors d'un dépassement. Aucun accès A53.**

Base Git `f132d845dd0811f276462f278df98dabe3252b7e`. Le [pilote compact clos](NORMALES_TEMOINS_COMPACTS_PILOTE_A53_2026-10-13.md)
avait refusé la première capture 2D à 6,2 ms, dont 5,2 ms dans le cache. Le nombre
d'entrées exact et le détail interne de cette phase n'étaient pas enregistrés.
Ce lot ne rejoue pas le pilote et ne qualifie pas les témoins compacts sur A53.

## Analyse du chemin

`__residencyCache` appelle le manifeste sur `dataCache.entries()` et les clés
actives, sans réhydratation ni tri. `BoundedCache.entries()` renvoie directement
l'itérateur de sa Map ; aucun parcours LRU supplémentaire caché dans cette méthode.
Le manifeste produit une ligne par entrée et un descripteur par binding non nul.
Il relit les métadonnées même pour une texture partagée : c'est nécessaire pour
que le décodeur puisse refuser une modification pendant la capture.

La piste étudiée remplace `Map.has` puis `Map.get` par un `Map.get` unique, avec
création de l'identifiant sur absence. Pour 160 lignes dont les quatre slots
partagent une texture : 1280 recherches → 640 ; un seul identifiant, **640
descripteurs toujours conservés**. Les lectures de getters restent dans le même
ordre, sept par binding dans le test instrumenté. Pas de déduplication des
métadonnées, de mémorisation entre captures, de purge, de GC forcé ou de limite relevée.

## Mesures PC, pas téléphone

100 cas Chromium minifiés : cinq paires alternées par fixture, contexte neuf,
premier appel séparé, puis vingt appels de chauffe et neuf lots de cent appels.
Deux graphes de métadonnées reproduisent exactement les anciens manifestes A53
à 65 et 120 entrées ; les pixels et classes originales ne sont pas connus.
Des propriétaires Bitmap, HTMLCanvas et OffscreenCanvas sont reconstruits
explicitement, et des cas synthétiques à 160/512 lignes couvrent partage maximal
et textures uniques. Trois.js réel, réseau externe bloqué ; aucun rendu terrain.

| Fixture               | Premier appel médian ancien → piste | Appel chaud médian ancien → piste |
| --------------------- | ----------------------------------: | --------------------------------: |
| 65, ImageBitmap       |                      0,20 → 0,20 ms |                  0,029 → 0,029 ms |
| 120, ImageBitmap      |                      0,60 → 0,30 ms |                  0,068 → 0,067 ms |
| 65, canvas HTML       |                      0,20 → 0,20 ms |                  0,007 → 0,007 ms |
| 120, canvas HTML      |                      0,40 → 0,70 ms |                  0,014 → 0,012 ms |
| 65, OffscreenCanvas   |                      0,30 → 0,20 ms |                  0,007 → 0,007 ms |
| 120, OffscreenCanvas  |                      0,30 → 0,50 ms |                  0,013 → 0,012 ms |
| 160, partage maximal  |                      0,40 → 0,40 ms |                  0,124 → 0,123 ms |
| 160, textures uniques |                      0,40 → 0,50 ms |                  0,136 → 0,135 ms |
| 512, partage maximal  |                      0,80 → 0,70 ms |                  0,392 → 0,390 ms |
| 512, textures uniques |                      0,90 → 0,80 ms |                  0,422 → 0,418 ms |

Les différences des premiers appels sont petites et variables ; la résolution
de l'horloge ne permet pas une précision supérieure à ces observations.
À chaud, la piste est quasi neutre sur Bitmap/synthétique, avec un écart plus
visible mais de seulement 1–2 microsecondes par appel sur les deux cas canvas
à 120 lignes. Les premières captures de ces deux cas sont plus lentes avec
la piste. **Aucune réduction fiable du risque de dépassement à 5 ms démontrée.**
Les classes ont été évaluées en deux lots distincts ; leurs différences absolues
ne forment pas une preuve causale de la lenteur A53. Un premier appel de helper
en contexte neuf ne constitue pas un démarrage à froid de SunTrail.

Deux profils CPU à chaud, hors mesures comparatives, sur 12000 captures du cas
Bitmap à 120 lignes : 1569/1515 échantillons, dont 1497/1458 attribués au helper
minifié et 36/23 au GC automatique. L'inlining et l'échantillonnage limitent la
décomposition par opération ; ce ne sont pas des pourcentages de temps natif.
Le dépassement A53 de 5,2 ms n'est pas reproduit ni expliqué par ce banc.

## Complément retenu pour la préparation locale

Le snapshot d'origine est conservé sur le chemin réussi. Uniquement après
détection d'un dépassement, son erreur ajoute `cacheEntryCount`, `activeCount`,
`fadingCount`, et `completeSnapshotAdmitted:false`. Ces tailles proviennent des
tableaux déjà constitués : trois lectures de longueur, aucun parcours, aucune
lecture d'horloge ajoutée. Le coût mesuré garde sa portée antérieure ; le coût
de construction/transport de l'erreur n'est pas une mesure native qualifiée.

Les overlays par défaut raccordent **ce message d'erreur et le manifeste existant**.
La piste `Map.get` reste dans son banc et dans une option explicite `lookupProbe`,
désactivée par défaut. Le contenu compact SHA, les décodeurs, horloges, lectures
légères, collecte partagée de 60 s, capture 5 ms et gardes restent identiques.

## Vérifications et conservation

- 19 cas Node : 500 populations déterministes, LRU/alias/pins, limites, mutations
  sur six champs partagés, vues typées, coercition des dimensions, capture imbriquée,
  lectures de getters, budget et message d'échec. Captures réussies identiques,
  nombre de lectures d'horloge identique, erreurs sans faux compteurs sur échec lecteur.
- Six cas des vrais modules par variante, référence et RG/gardes : cache/LRU,
  travaux privés/workers, bridges et erreur du vrai bridge avec taille de cache.
  TypeScript complet des deux overlays, zéro diagnostic.
- Les 100 cas navigateur conservent les descripteurs bruts et la reconstruction
  canonique, propriétaires/ordre/pins, et n'admettent aucune capture partielle.
  Profils et mesures archivés séparément ; aucun nouveau benchmark du contenu SHA.
- Formatage avec égalité sémantique, syntaxe et ESLint du lot. Sources et preuves
  compactes encore identiques à leurs SHA. Suites produit inchangées réutilisées,
  sans nouvelle déclaration de check global vert.
- Sources produit, sept fichiers étrangers, index et cinq espaces Git préservés.
  Aucun APK, pack, nouveau worktree, téléphone, push ou publication dans ce lot.

Les premiers lancements Vitest étaient bloqués avant tout test par le renommage
de fichiers temporaires dans le bac à sable ; les suites réelles passent ensuite.
Le banc navigateur a nécessité l'initialisation du contexte 2D de la fixture avant
création de Bitmap. Aucun cas mesuré complet n'a été écarté ou rejoué favorablement.
La métadonnée initiale « noGC » est corrigée en « noForcedGC » : les profils
contiennent du GC automatique. Originaux et preuve des lignes inchangées conservés.

## Suite

Préparer le lanceur local avec ce seul complément d'erreur, sans reconstruire
les deux APK pour la piste de recherches. Les compteurs futurs aideront à
dimensionner une analyse native précise ; ils ne corrigent pas la lenteur.
L'admission native et le contenu compact restent ouverts. Une prochaine
installation nécessite des APK qualifiés et son autorisation distincte.

[Revue](experiments/normal-cache-capture-local-2026-10-13/review.json.gz),
[mesures Bitmap/synthétiques](experiments/normal-cache-capture-local-2026-10-13/browser.json.gz),
[mesures canvas](experiments/normal-cache-capture-local-2026-10-13/browser-canvas.json.gz),
[relais](experiments/normal-cache-capture-local-2026-10-13/HANDOFF.md).
