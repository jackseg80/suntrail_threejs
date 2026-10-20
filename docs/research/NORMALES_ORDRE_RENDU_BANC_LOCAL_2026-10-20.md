# Normales — ordre de rendu du banc, 20 octobre 2026

La cause des 37 pixels d'écart est établie sur le profil local : le tri des
meshes opaques par identifiant de matériau, après réattribution des matériaux
par le pool dans l'ordre inverse, inverse l'ordre de soumission des quatre
tuiles. Un ordre explicite commun aux deux variantes rétablit l'image exacte.
**Le banc est corrigé ; aucun correctif produit n'est appliqué.**

## Preuve causale

Le contrôle utilise les mêmes extraits Suisse v6, hauteur et normales, caméra,
texture, shader, géométrie et variante que le lot précédent. Les callbacks de
rendu observent l'ordre réel des quatre meshes et les identifiants numériques
des matériaux. L'intervention change uniquement `mesh.renderOrder`, puis rend
la scène. Ces observations ne sont pas des fenêtres de performance.

Quatre contextes Chromium neufs couvrent deux répétitions par variante, douze
cycles et soixante rendus contrôlés. Dans chaque cycle : ordre naturel, ordre
explicite croissant, ordre décroissant, croissant de nouveau, puis naturel.

- Au démarrage et après éviction, l'ordre naturel est celui du profil.
- À la reprise, les mêmes textures sont réutilisées et les matériaux sont
  réattribués à l'envers ; le tri naturel suit leurs identifiants croissants et
  soumet les tuiles dans l'ordre inverse.
- L'ordre croissant explicite retrouve exactement l'ancien framebuffer neuf.
  L'ordre décroissant retrouve exactement l'ancien framebuffer de reprise.
- Les textures, matériaux, compteurs du cache, réponses worker et témoins de
  pixels restent identiques pendant chaque intervention. Le retour à l'ordre
  naturel retrouve son image de départ, sans rechargement ni tolérance ajoutée.

Cela explique l'écart observé dans ces quatre tuiles. Le détail géométrique des
pixels concernés n'est pas attribué à une jointure ou un défaut produit global
sans autre preuve. Cette expérience ne justifie pas de changer le tri général
de la carte en mouvement.

## Correction et validation du pilote

Un pilote séparé reprend exactement le pilote de cycles précédent avec une
seule addition d'exécution : l'ordre du mesh est fixé à son indice dans le profil
plus un, avant le rendu. Une comparaison du code transformé vérifie cette limite.
Le tri de Three.js reste actif. Le pilote causal original est conservé.

Les deux assemblages corrigés conservent uniquement les huit différences connues
entre référence et candidat. Six cycles passent : neuf, reprise cache, puis
rechargement après éviction pour chaque variante. Les six framebuffers et PNG
sont strictement identiques, y compris à l'ancienne image admise. Six fenêtres
de douze rendus ne contiennent aucun chargement, réponse ou contrôle lourd.
Vingt refus vérifient les gardes contre les chevauchements d'opérations.

Le retrait et l'éviction des tuiles libèrent les douze textures du cache et la
géométrie ; une DFG_LUT interne d'éclairage reste stable, comme établi dans le
lot précédent. Les quatre workers persistent sans croissance observée. La
libération physique de toute mémoire GPU et le GC des bitmaps ne sont pas prouvés.

TypeScript en référence et avec l'overlay candidat, lint, format et les deux
builds Web passent. Le premier contrôle de types a refusé l'accès direct à
`Material.id`, absent de la déclaration publique : la lecture d'observation est
désormais explicite et vérifie un entier à l'exécution ; aucun contournement de
type n'est ajouté au produit. Les entrées initiales et leur diagnostic sont gardés.

Les sources produit sont inchangées depuis `e4e51e6e` : les résultats encore
valides des 2 015 tests, du lint et de TypeScript produit sont réutilisés. Le
contrôle global de format reste signalé en échec sur sept fichiers préexistants.
Les tests nécessaires au nouveau pilote ont été exécutés séparément.

## Limites et suite

L'ordre imposé fait partie du profil de comparaison fixe. Ce n'est pas le rendu
libre de la carte en production, ni une preuve de fluidité sur A53. Aucun coût
de capture <=5 ms, CPU, PSS, FPS, énergie, démarrage froid natif ou perte de
contexte Android n'est qualifié. Aucun APK, téléphone, installation ou reset.

La prochaine étape locale consiste à rendre le pilote corrigé sélectionnable
dans la coque de banc déjà compilée et à en vérifier les assets et l'isolation
avant toute création d'APK. Une installation future et les mesures appareil
restent des étapes distinctes. Aucun push ni publication n'est inclus.

Preuves :
`outputs/progressive-terrain/normal-isolated-bench-order-local-2026-10-20/` :
`browser-tests.json` (cause), `browser-tests-fixed.json` (pilote corrigé),
`web-v2/`, `web-fixed/`, `bundle-*-v2.json`, `bundle-*-fixed.json`,
`canonical-typecheck-{v2,fixed}.json`, `source-quality-{v2,fixed}.json`,
`quality.json`, `captures/`, `captures-fixed/`. Archive compacte dans Git,
sans pack complet, APK ou builds générés.
