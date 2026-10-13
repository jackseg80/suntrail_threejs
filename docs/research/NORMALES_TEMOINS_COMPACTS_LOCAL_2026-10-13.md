# Témoins SHA compacts des canvas — évaluation locale du 13 octobre 2026

**Le prototype vérifie complètement 120 canvas synthétiques sans conserver leurs
pixels simultanément : 3 840 octets de témoins SHA-256. La passe finale demeure
synchrone et les mutations sont refusées. Il est retenu pour la préparation du
prochain pilote, sans nouvel APK, accès A53 ni gain d'affichage produit.**

Base Git `17fb6cb3bc586dcbe41127fd864ed964b972ab8c`. Le
[pilote canvas précédent](NORMALES_CANVAS_PILOTE_A53_2026-10-13.md) est clos et
restauré ; il a arrêté l'empreinte sur les 4 Mio de témoins de pixels. Aucune
relance ni augmentation du seuil dans ce lot.

## Nouvelle représentation et critères

Chaque canvas mutable unique conserve désormais **32 octets de SHA-256**, dérivés
de son empreinte initiale complète, au lieu de garder une copie RGBA de tous ses
pixels. Après tous les calculs asynchrones, une passe finale sans `await` relit
chaque canvas, recalcule le SHA-256 synchroniquement et compare ses 32 octets.
Elle vérifie toujours propriétaires, dimensions, paramètres et résidence, puis
le snapshot final. La relecture utilise le même canvas détaché RGBA/sRGB que la
première empreinte ; aucune image résidente n'est modifiée ou fermée.

Le hash synchrone utilise `Sha256Js` de **`@smithy/core` 3.31.1**, déjà installé.
API publique `@smithy/core/checksum`, sans changement de dépendance ou de lockfile.
Sources Node et navigateur épinglées ; licence Apache-2.0 conservée. Le petit
bundle navigateur du helper fait **6 203 octets** ; son minifié exact est testé et
conservé. Avant tout futur APK, inclure aussi cette licence dans ses artefacts.

Les limites restent 160 entrées, 4 Mio par ressource, 384 Mio cumulés hachés,
30 secondes de préparation et 4 Mio de témoins retenus. Le nouveau cumul inclut
**aussi les octets rehachés pendant la vérification finale** ; il peut donc arrêter
une entrée plus tôt qu'un cumul limité au premier passage. Le temps est contrôlé
avant et après les opérations synchrones. Les anciennes gardes de capture 5 ms et
d'attente partagée 60 s ne changent pas.

Les témoins binaires sont comptés à 32 octets par propriétaire mutable unique,
soit au plus 15 360 octets pour trois slots sur 160 entrées. La limite 4 Mio est
conservée ; c'est leur représentation qui change. Ce compteur exclut les objets
de métadonnées et ne mesure pas la RAM réelle. Les tampons de lecture/hash restent
bornés par la ressource et leur pic logique est comptabilisé, avec une réserve
pour les tableaux de travail du hash synchrone. Références libérées en `finally`,
sans purge de cache, réhydratation ou GC forcé.

Le marqueur `mutableWitnessRepresentation: sha256-32` est obligatoire pour
l'admission de cette nouvelle méthode ; un ancien fingerprint sans ce marqueur
est refusé. Classes complètes/identiques des propriétaires, pixels/hash, layout,
alias/images/buffers CPU et cache/LRU/profil/travaux demeurent exigés. Normales
compactes toujours traitées selon le contrat précédent, exclues des empreintes
de rasters de base. Aucun contenu partiel admis.

## Vérifications

- Trois tests SHA couvrent les vecteurs vide/`abc`/un million de `a`, 500 vues
  typées déterministes, frontières de padding/blocs, offsets et taille 4 Mio.
  Résultats identiques au SHA-256 natif Node, données inchangées, refus des entrées
  invalides ou trop grandes.
- 23 cas par variante : 18 contrôles de contenu et cinq des vrais modules ;
  référence et RG/gardes passent, cache/LRU conservés, bridges absents hors test.
- 39 contrôles Chromium par variante : ImageBitmap, canvas HTML/OffscreenCanvas,
  pixels exacts des deux secours du produit, partage, modifications CPU, mutation
  pendant les hashes, redimensionnement, canvas illisible, types différents,
  budgets cumulés/temps et refus de l'ancienne représentation. Les cas de 16,
  17 et 120 canvas terminent et relisent intégralement leurs pixels.
- TypeScript sans diagnostic, quatre overlays observateurs par assemblage.
  Sources et licence contrôlées, formatage sans changement sémantique, syntaxe
  et ESLint passent. Cinq espaces Git, sept fichiers étrangers et sources produit
  conservés ; aucun nouveau check global des tests produit inchangés revendiqué.

## Coût local, bénéfice et limites

40 cas Chromium : cinq paires alternées ancien/compact par taille, premier appel,
contexte neuf par version dans le même processus navigateur, réseau externe
bloqué. Canvas résidents indépendants de 256×256, partagés entre élévation/couleur
de chaque entrée, sans renderer ni terrain. Horloge de capture déterministe ;
coût complet et passe finale mesurés avec l'horloge réelle du PC.

| Canvas | Ancien complet         | Nouveau complet (médiane) | Passe finale (médiane) | Dont hash synchrone | Témoins compacts |
| ------ | ---------------------- | ------------------------: | ---------------------: | ------------------: | ---------------: |
| 16     | Oui, 49,9 ms           |                   59,0 ms |                28,7 ms |             25,7 ms |       512 octets |
| 65     | Non, limite de témoins |                  233,9 ms |               118,6 ms |             98,5 ms |     2 080 octets |
| 120    | Non, limite de témoins |                  470,5 ms |               222,4 ms |            178,4 ms |     3 840 octets |
| 160    | Non, limite de témoins |                  636,8 ms |               301,2 ms |            235,1 ms |     5 120 octets |

À 16 canvas, les contenus SHA sérialisés sont identiques dans les cinq paires,
mais le nouveau contrôle complet coûte environ **18 % de plus**. Les témoins
passent de 4 194 304 à 512 octets. Le pic logique de tampons du banc passe de
4 718 592 à 786 912 octets ; ce n'est ni une mesure PSS ni la RAM de SunTrail.

Pour les tailles suivantes, l'ancien helper s'arrête à la limite de témoins.
Ses durées jusqu'à l'échec sont conservées, mais ne sont **pas comparées comme
des contrôles complets** au nouveau. Aucun pourcentage de vitesse n'est calculé.
Le prototype vise une préparation en mémoire bornée, avec davantage de calcul ;
ce n'est pas une accélération du moteur ou de l'affichage.

La passe finale est synchrone et peut bloquer le thread principal pendant ces
durées, hors fenêtre de performance. Son coût A53 reste à qualifier, ainsi que
le délai total d'empreinte et les contrôles 5 ms appelés pendant cette préparation.
Ces bancs ne reproduisent pas le corpus du téléphone ni un démarrage froid Android.
Pas d'APK, téléphone, fenêtre native, trace, PSS ou autonomie dans ce lot.

## Suite

Raccorder le helper et sa nouvelle admission au lanceur complet, conserver les
enregistrements 3D précoces validés précédemment, puis préparer les APK corrigés
et vérifier leurs artefacts minifiés/natifs et la licence. Ensuite seulement,
nouveau pilote distinct après autorisation. Le précédent reste consommé ; seuils
et critères conservés. Three.js reste le moteur et la décision RG/gardes demeure
ouverte.

[Qualification](experiments/normal-compact-witness-local-2026-10-13/review.json.gz),
[mesures](experiments/normal-compact-witness-local-2026-10-13/benchmark.json.gz),
[tests Chromium](experiments/normal-compact-witness-local-2026-10-13/browser.json.gz),
[empreintes du bundle](experiments/normal-compact-witness-local-2026-10-13/sha-bundle.json.gz)
et [sources/licence](experiments/normal-compact-witness-local-2026-10-13/manifest.json).
