# Normales — durée de vie des buffers en local, 29 octobre 2026

Le contrôle Chromium local ne retrouve pas de référence JavaScript persistante
aux buffers de normales du candidat après retrait des tuiles et collecte mémoire.
Cela limite la piste d'une rétention systématique dans ce scénario ; **les
40–45 Mio supplémentaires observés sur l'A53 ne sont pas encore expliqués**.
La campagne native précédente reste incomplète, sans adoption du candidat.

## Expérience réalisée

Les bundles web exacts des APK mémoire déjà construits sont servis localement,
sans nouvelle compilation, copie de projet ou accès téléphone. Leurs empreintes,
celles du plan et des APK sont contrôlées avant et après. Aucun fichier du
produit ni de la campagne native n'est modifié.

Trois contextes neufs : référence, candidat, puis candidat avec une référence
forte volontaire vers son premier buffer de normales. Chaque contexte charge
quatre tuiles, effectue cinq retours chauds puis cinq évictions/rechargements,
retire les tuiles et exécute une collecte mémoire de diagnostic. Dans le témoin
positif, la référence volontaire est ensuite retirée et une collecte est refaite.

L'observateur conserve des `WeakRef`, des tailles et des compteurs, sans garder
les réponses des workers. Il suit les buffers et bitmaps reçus ainsi que des
allocations de tableaux dans les workers après le chargement initial. Les
images sont identiques aux témoins existants aux 21 états prêts contrôlés.
Aucune erreur de page ni requête externe. Dix tests valident la lecture des
preuves et refusent notamment un témoin positif cassé ou une conclusion native.

## Résultats observés

| Après retrait et collecte locale | Référence | Candidat | Candidat, référence volontaire |
| --- | ---: | ---: | ---: |
| Normales suivies au total | 24 bitmaps | 24 buffers | 24 buffers |
| Normales encore référencées | 0 | 0 | 1 buffer de 524 288 octets |
| Après suppression de la référence volontaire | — | — | 0 |

Les buffers d'élévation et les bitmaps couleur/élévation suivis sont également
libérés après collecte. Les allocations de tableaux observées dans les workers
n'ont plus de cible vivante après collecte. Le témoin positif ajoute exactement
524 288 octets de stockage sous-jacent et cette différence disparaît quand sa
référence est retirée : l'observateur sait donc détecter une vraie référence.

Avant collecte, les quatre dernières normales du candidat restent observables,
comme les derniers bitmaps de la référence. Après collecte, le stockage
sous-jacent rapporté par V8 est de 2 696 611 octets pour la référence contre
2 699 099 pour le candidat, soit 2 488 octets d'écart dans cette exécution.
Ce compteur n'est ni la mémoire Android PSS, ni le total GPU/natif.

## Limites et prochaine action

Chromium PC utilise SwiftShader, avec collecte forcée et instrumentation. Ces
conditions changent les décisions de collecte et ne reproduisent pas le pilote
graphique ou la WebView de l'A53. Le pool contient quatre workers, mais un seul
traite les 20 rechargements observés du scénario séquentiel. Les allocations
internes avant instrumentation, les allocations natives et tous les chemins
de l'application ne sont pas couverts. Une référence spécifique à Android ou
une rétention d'allocateur ne sont donc pas exclues.

La lecture du code retrouve un coût évitable : le candidat calcule d'abord un
raster RGBA, puis alloue le raster RG et le remplit par une seconde boucle.
La prochaine expérience **locale** doit produire directement RG et vérifier
l'identité des octets sur les rasters physiques et les cas limites. Préserver
l'arrondi/clamp de `Uint8ClampedArray` : un simple `Uint8Array` tronquerait les
valeurs au lieu d'appliquer exactement la conversion historique. Mesurer les
allocations évitées sans les présenter comme un gain PSS acquis.

Aucun correctif produit, nouvel APK ou nouveau protocole A53 préparé dans ce lot.
Le prochain travail ne requiert pas le téléphone. Sources et résultats locaux :
`outputs/progressive-terrain/normal-buffer-lifetime-local-2026-10-29/`.
Voir les [preuves compactes](experiments/normal-buffer-lifetime-local-2026-10-29/manifest.json).
