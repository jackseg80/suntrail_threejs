# DEM parent — décision après cache CPU borné, 11 octobre 2026

**Variante CPU avec cache de texels close, sans intégration.** Elle conserve les
altitudes et réduit les tableaux propres au prototype, mais ne résout pas le
surcoût des sondes face aux rasters enfants actuels. Ce résultat concerne ce
prototype et cette politique de cache, pas l’impossibilité de toute forme de
partage parent. Le moteur actuel reste conservé.

Référence `b888e66c4b307bdb56d7db20579db063e99c9773`, source 5.92.2 identique à
`17ecefcb` dans `src/`. Suite du prototype CPU et de l’étape 4 du plan.
Archive : `docs/research/experiments/resident-parent-cache-2026-10-11/`.
Aucun code applicatif, shader, pack, APK, réglage ou appareil modifié.

## Politique essayée et garanties

Un cache global direct-mapped conserve des **hauteurs physiques de texels enfant
virtuels**, après arrondi Terrain-RGB, avant exagération et interpolation CPU.
Une collision ne sert jamais une autre valeur : propriétaire et coordonnée sont
vérifiés. Trois tableaux typés, seize octets par slot, un budget partagé par tous
les descripteurs. Le nombre d’enfants n’augmente pas ce budget. L’exagération est
appliquée à chaque lecture ; les normales continuent à lire les hauteurs non
arrondies selon leur contrat distinct. Ce cache n’accélère pas un shader.

Les propriétaires sont contrôlés même sur les hits. Source invalidée, éviction
du propriétaire cache et enfant libéré interdisent les anciennes valeurs.
Les slots d’un enfant sont invalidés à sa libération ; les trois tableaux sont
retirés au dernier utilisateur du cache. Un reset du store bloque immédiatement
les lectures anciennes ; les tableaux du cache restent bornés jusqu’à libération
des wrappers. Cela impose un raccordement correct au reset de l’application
avant une intégration, qui n’a pas été faite.

Le module de store du prototype précédent est repris localement avec un simple
accès de validation ; l’application n’est pas copiée. Les fonctions de référence
actuelles sont extraites par AST, comme dans le lot précédent. Les tests des
consommateurs sont appliqués aux enfants enveloppés par ce cache.

## Vérifications locales

24 tests passent, zéro échec/ignoré. Les seize contrôles précédents sont conservés :
134 244 analyses et autant de lectures végétation strictement identiques,
45 grilles de parcours 128² soit 737 280 Int16 identiques, 8 289 texels,
12 600 halos et 252 cartes normales exacts ; dimensions synthétiques 8/256/512/1024,
ratios 1/2/4, z12/13/14/15/18/22 et exagération 0/1/2,5/5.

Huit contrôles supplémentaires couvrent collisions forcées et cache d’un seul
slot, exagération variable sur hits, reset et nouvelle source de mêmes
coordonnées, éviction d’un propriétaire cache en présence d’un frère actif,
64 descripteurs sur un budget global de 64 Kio, libération idempotente,
requêtes invalides/effet de getter avant validation, échec de calcul sans slot
empoisonné et réallocation après le dernier propriétaire.

Le cas de seize enfants 512² détient un tableau source de 1 Mio et trois tableaux
de cache de 64 Kio au total, soit **1 114 112 octets (1,0625 Mio)**. Après
libération, zéro octet de tableaux typés propres à ces deux structures. Les
identités et `byteLength` réels sont comptés. Les slots sont encore vides dans
ce contrôle de propriété ; les cas de collision et le microbanc les remplissent.

Seize tableaux RGBA enfant de référence représenteraient 16 Mio, mais ce n’est
pas une baisse de heap/PSS de 14,9375 Mio mesurée. Loader et sa copie source
transitoire, références du banc, Maps/descripteurs, objets de lecture, grilles,
bitmaps/normales/GPU restent exclus. Le retrait de références ne prouve pas une
récupération immédiate par GC.

## Coût : quatre profils et trois budgets

Après le pilote 64 Kio conservé, un second banc compare les budgets **64 Kio,
256 Kio et 1 Mio**. Cela vérifie si le résultat négatif venait seulement d’un
cache trop petit. Cinq séries tournant l’ordre des cinq variantes A, parent sans
cache, et trois budgets ; 20 000 analyses par variante et série. Même raster
parent synthétique 512², véritables fonctions CPU avec hint imposé, et sommes de
résultats strictement égales. Chaque cache est recréé, et libéré, par passage.

| Profil synthétique                                    | Référence médiane | Cache 64 Kio     | Cache 256 Kio    | Cache 1 Mio      |
| ----------------------------------------------------- | ----------------- | ---------------- | ---------------- | ---------------- |
| 128 positions répétées, un enfant ; cache prérempli   | 1,079 ms          | 3,559 ms / 3,30× | 2,666 ms / 2,47× | 2,549 ms / 2,36× |
| 128 positions par enfant, seize enfants ; prérempli   | 1,378 ms          | 6,126 ms / 4,45× | 4,947 ms / 3,59× | 3,428 ms / 2,49× |
| 20 000 positions dispersées distinctes ; cache vide   | 0,936 ms          | 5,623 ms / 6,01× | 6,204 ms / 6,63× | 5,719 ms / 6,11× |
| Parcours de grille 128², 20 000 lectures ; cache vide | 1,009 ms          | 3,445 ms / 3,41× | 3,547 ms / 3,51× | 3,395 ms / 3,36× |

Chaque ratio est cache/référence, calculé avant arrondi. Le profil grille boucle
sur 16 384 positions : le dernier segment des 20 000 lectures est répété.
Les comptes de hits/miss/collisions et les valeurs initiales/finales sont conservés
par passage, avec les réservations et libérations du store. Les douze médianes
sont plus lentes que la référence ; aucune paire favorable n’est sélectionnée.
Augmenter le cache aide certains cas répétés, mais pas les lectures dispersées.

Les caches peuvent améliorer le prototype sans cache sur certains motifs.
Ce n’est pas le critère d’adoption : la référence est le code actuel, qui dispose
déjà des texels enfants calculés. La réactivité des nombreuses sondes pourrait
être pénalisée si on remplaçait ces rasters par ce calcul à la demande.

Ces temps courts mesurent **Node local**, pas WebView/A53, sélection de tuile,
gestes, FPS, GPU ou durée solaire complète. Les profils ne proviennent pas d’un
enregistrement des requêtes de l’application. Aucun seuil arbitraire ni gain
de RAM ne transforme cette comparaison en qualification native.

## Décision et suite du plan

Pas de promotion, pas de nouveau test A53, pas de préparation APK pour cette
variante. Les preuves numériques, de propriété et les limites sont conservées.
L’étape 4 a désormais un audit et une expérience CPU dédiée ; son objectif natif
global n’est pas acquis. Ne pas affirmer qu’un partage GPU a été essayé, ni que
ces mesures écartent toute architecture possible. Ne pas prolonger ce cache
inchangé avec davantage de budgets ou de répétitions.

Le bilan général est actualisé dans `BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md`,
y compris la fermeture antérieure du prototype de continuité visuelle 2D→3D.
Prochaine action locale : auditer formats physiques, allocations/uploads et
durées de vie des textures/bitmaps, d’abord des normales (étapes 1 et 7), avant
un éventuel essai distinct. Le pool GPU et le regroupement des envois restent
conditionnels aux observations ; aucun A53 nécessaire à cet audit. Les seuls
lots intégrés du programme restent caméra et continuité du zoom 2D. M solaire
demeure séparé ; F/K/I/J ne sont pas relancés.
