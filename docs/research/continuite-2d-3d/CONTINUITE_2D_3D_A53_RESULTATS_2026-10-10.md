# Continuité 2D→3D : comparaison A53 du 10 octobre 2026

**Le prototype fonctionne dans ce scénario, mais aucun avantage utilisateur suffisant pour l'intégrer n'est établi. La référence actuelle est conservée ; Three.js reste le moteur.** Quatre passages autorisés ont terminé, puis l'APK entrant et les réglages ont été restaurés et contrôlés après redémarrage. Le Diagnostic est arrêté. Production, Progressive et les cinq workspaces Git sont préservés.

## Mesures comparables

Ordre **témoin / candidat / candidat / témoin**, 30 secondes par passage sur le SM-A536B. Départ identique : **45 vraies images 2D chargées**, grille et cadrage stables. Balanced, résolution 64, range 5, LOD 14, swisstopo, Grindelwald 8.02655/46.64177, relief ×1 ; caches conservés. Aucun retard artificiel, purge ou préchargement 3D supplémentaire. Les APK sont ceux du [rapport de préparation](CONTINUITE_2D_3D_ANDROID_PREPARE_2026-10-10.md).

| Passage | Version | Premier relief soumis au rendu CPU | Grille active 3D opaque, file vide et fonds libérés, premier échantillon | Maximum PSS relevé, app + renderer | PSS final |
| --- | --- | --- | --- | --- | --- |
| 1 | Témoin | 0,646 s | 7,282 s | 1 269 Mio | 907 Mio |
| 2 | Candidat | 0,570 s | 7,572 s | 1 193 Mio | 909 Mio |
| 3 | Candidat | 0,597 s | 7,200 s | 1 341 Mio | 918 Mio |
| 4 | Témoin | 0,624 s | 7,237 s | 1 204 Mio | 951 Mio |

Ces temps représentent des événements CPU et l'état échantillonné des tuiles, pas la présentation écran ni 95 % des pixels. Avec seulement deux passages par version, les petites différences ne démontrent ni accélération ni ralentissement causé par le prototype. L'achèvement de la grille est comparable, environ **7,2 à 7,6 secondes**.

Le candidat conserve jusqu'à **45 images 2D**, puis termine chaque passage avec **zéro fond retenu, zéro requête en attente et de vrais meshes 3D chargés**. Le mécanisme et sa libération sont confirmés. Le témoin comme le candidat ont **zéro échantillon dépourvu de toute image chargée dans la scène** après la commande. Cela ne prouve pas qu'aucun écran vide ou trou n'a existé entre les échantillons : intervalle nominal 250 ms, écarts maximaux 395 à 501 ms, sans preuve de couverture du frustum. Le défaut initial d'écran blanc prolongé n'est donc pas reproduit ici.

## Captures et mémoire

Les **douze captures Android originales** ont été inspectées : les quatre vues intermédiaires près de 3 secondes restent partielles ; les quatre captures près de 8 secondes présentent une carte remplie à ce cadrage ; les quatre images finales montrent la même carte et le même cadrage apparents, sans raccord de fond persistant observé. La progression varie entre les deux passages d'une même version : pas d'avantage visuel systématique établi. Cette revue ne couvre ni chaque frame ni les gestes.

Les noms des fichiers sont des cibles temporelles. Les captures « 3s » sont encadrées entre **3,13 et 6,05 s** après commande ; leur transfert prend environ 1,9 à 2,9 s. Les captures « 8s » sont encadrées entre **8,01 et 10,28 s**. Les relevés mémoire qui suivent terminent vers **6,1 à 6,9 s**, puis **10,7 à 10,9 s** : ils ne mesurent pas la rétention initiale avant le premier relief. Les brackets exacts restent dans les preuves.

Les instantanés PSS finaux se chevauchent entre versions, sans hausse persistante systématique constatée dans ces quatre passages. Les maxima relevés varient fortement, **1 193 à 1 341 Mio** pour le candidat et **1 204 à 1 269 Mio** pour le témoin. Ce ne sont pas des pics mémoire certifiés ; **le coût temporaire maximal du fond 2D n'est pas qualifié**, et aucun gain RAM global n'est revendiqué. Le renderer reste le même au sein de chaque passage, sans crash ni erreur page, et tous les contrôles thermiques indiquent `Thermal Status: 0`.

## Restauration et décision

La restauration a vérifié l'APK Diagnostic exact `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`, les réglages bruts exacts et leur persistance après redémarrage. APK, UID et date de première installation des trois applications sont préservés, ainsi que les forwards ADB, le mode de luminosité et les cinq workspaces Git. Aucun effacement de données, push ou publication.

**Décision : conserver la référence, garder le prototype isolé et clôturer cette campagne.** Le mécanisme est viable, mais cette comparaison depuis une 2D entièrement chargée ne valide pas le bénéfice recherché dans le cas défavorable. Le pilote natif précédent partait avec des préparations 2D inachevées ; ses délais et son écran blanc ne sont pas un témoin interchangeable pour le présent scénario.

Si cette piste est poursuivie, la seule comparaison utile suivante porte sur **un passage en 3D pendant un chargement 2D encore actif**, avec les mêmes APK existants. Sa préparation locale devra définir un état initial apparié et des mesures pendant la rétention initiale ; aucune nouvelle construction d'APK ni duplication du pack n'est nécessaire. Pas de reprise des quatre passages consommés, pas d'augmentation de concurrence ou de nouvelle campagne large sans question distincte. Une éventuelle installation/comparaison suivante reste soumise à son autorisation propre.

## Preuves et reprise

Racine locale : `outputs/progressive-terrain/loading-mode-continuity-android-prepared-2026-10-10/`.

- `native-v1-mode-continuity/review.json` : recomposition indépendante des gardes, timings, continuité échantillonnée, mémoire et empreintes des preuves par passage.
- `native-v1-mode-continuity/visual-review.json` : douze captures inspectées et limites de la revue visuelle.
- `native-v1-mode-continuity/execution.json`, `cleanup.json`, `settings-durability.json` : exécution et restauration réussies. Les réglages privés restent dans les outputs ignorés et ne sont pas archivés dans Git.
- `qualification-native-final.json` : contrôles finaux et décision `KEEP_REFERENCE_NO_ADOPTION_FROM_THIS_CAMPAIGN`.
- Archive Git : [resultats.json](experiments/mode-continuity-a53-2026-10-10/resultats.json), [validation.json](experiments/mode-continuity-a53-2026-10-10/validation.json), script de revue et revue visuelle. Les captures originales sont référencées et contrôlées par empreinte, sans copie dans Git.

Les qualifications de préparation et les campagnes précédentes restent inchangées. Aucun changement de source applicative principale, gain FPS général ou conclusion batterie/énergie.
