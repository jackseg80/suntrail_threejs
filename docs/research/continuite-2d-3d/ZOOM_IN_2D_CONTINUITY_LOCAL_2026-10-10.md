# Continuité de la carte 2D pendant un zoom avant

Date : 2026-10-10. Base : **f909fb009797be83222f061aa76617ea4c826450**, correction caméra déjà intégrée. Moteur Three.js conservé.

## Décision

**Correctif intégré localement dans le moteur Three.js après qualification locale et A53, avec accord du propriétaire.** Il conserve la carte pendant le chargement des détails d'un zoom avant 2D. La comparaison autorisée et la restauration sont terminées ; l'intégration est contrôlée et commitée localement, sans publication ni installation en production. Aucun gain global de vitesse, fluidité ou mémoire, ni qualification globale du relief 3D, ne sont démontrés. Les sections datées ci-dessous conservent les étapes précédentes ; l'état courant est celui de la dernière section d'intégration.

## Défaut et correction proposée

Le zoom arrière attend déjà le parent de remplacement. Au zoom avant, l'ancienne image disparaît après 2,5 secondes même si les enfants ne sont pas chargés. Deux tests reproduisent cette disparition et le maintien inutile du fondu pendant l'attente sur la référence.

Le candidat retient uniquement les images plates déjà chargées pendant un zoom avant en mode 2D. Il attend les descendants **effectivement demandés**, avec mesh, fondu terminé et véritable image plutôt qu'un aplat de secours. Il reprend ensuite le fondu existant. Aucun parent grossier, chargement d'aperçu, nouvelle géométrie ou changement de concurrence n'est ajouté. L'ancienne tuile reste hors de l'index physique, conformément au retrait existant.

Les enfants demandés sont actualisés à chaque changement de vue. Un ancien fond sans enfant demandé est libéré ; un autre zoom libère la précédente génération en attente, et reset/changement de source nettoient les ressources. L'attente seule ne demande aucune frame. Le chemin 3D conserve son comportement actuel.

Cette hypothèse est plus étroite que les prototypes B–J rejetés : elle ne crée aucune demande de parent ou de payload supplémentaire et ne modifie pas le budget de construction.

## Preuves locales

- **2 015 tests réussis** dans une exécution complète, dont 13 nouveaux cas de continuité, sources, reset, zooms rapides, changement de mode et demandes inchangées.
- TypeScript, ESLint sur tout src, format des deux fichiers modifiés, compilation standard et budget du bundle réussis. Le contrôle global conserve exactement les **sept défauts de format préexistants**, tous byte-identiques à la base ; il n'est pas entièrement vert.
- Chromium, vrais Tile.buildMesh et shaders WebGL, textures synthétiques de couleurs distinctes, profondeur logarithmique comme dans SunTrail, chargements rendus volontairement indisponibles. Le temps d'attente de 20 secondes est **simulé**, pas une durée réelle de téléchargement.
- Image de 320 × 320 pixels : après l'attente, référence **102 400 pixels vides**, candidat **0**. Avec trois enfants sur quatre : référence **25 600 vides**, candidat **0**, avec **76 800 pixels détaillés** et **25 600 de l'image précédente**. Les détails ne sont donc pas masqués par le fond retenu.
- Demandes de tuiles identiques aux quatre étapes ; six appels de charge admis dans chaque variante. L'image finale PNG est byte-identique et le fond précédent a été libéré.
- Sur les 200 appels simulés d'animation : référence 24 demandes de poursuite du fondu avant sa frame de libération, candidat aucune pendant l'attente. Ce compteur ne mesure ni FPS, ni coût GPU, ni consommation sur téléphone.

## Limites et prochaine étape

SwiftShader dans Chromium ne représente pas le GPU du téléphone. Les textures, l'attente, la vue et les couleurs du banc sont contrôlées ; le chargement et la précision du relief réel, les ombres, la navigation complète, la PSS et le confort tactile ne sont pas qualifiés par ce lot. Les anciennes textures restent vivantes plus longtemps : la mémoire et le coût du dessin doivent être comparés sur l'appareil, même sans nouvelle requête.

Préparer A/candidat dans Diagnostic avec la même base caméra, les mêmes assets/packs et réglages. Comparer un zoom 2D pendant un chargement lent : image réellement présentée, convergence finale, requêtes, réactivité et mémoire. Vérifier aussi retour 3D et nettoyage. Installation uniquement avec autorisation distincte ; production et Progressive préservés, puis restauration de A et des réglages. Ne pas annoncer un nouveau moteur ou un gain de vitesse global.

## Reprise et conservation

Le [patch qualifié](fixtures/zoom-in-2d-continuity-2026-10-10.patch) contient uniquement terrain.ts et ses 13 tests. Son application à la base est vérifiée avec git apply --check ; il n'a pas été appliqué au checkout principal.

Preuves et copie de travail : outputs/progressive-terrain/loading-zoom-in-continuity-local-2026-10-10/. Fichiers utiles : qualification-final.json, handoff-final.json, preservation-before.json, full-tests-v6.json, candidate-check-v3.log, candidate-build-v1-result.json, visual-results-v3.json, run-visual.mjs et les PNG référence/candidat. La caméra reste le seul changement produit adopté de cette campagne. Le patch et ce bilan seront versionnés par un commit local conformément à l'autorisation de commits après lots validés ; aucun push, tag, APK, installation ou publication dans ce lot.

## Préparation Android qualifiée — 2026-10-10

Les deux APK Diagnostic sont maintenant construits et admis. La référence **A utilise aussi la caméra corrigée** ; ce nouvel A ne doit pas être confondu avec l'ancien Diagnostic d6948358 installé lors des campagnes précédentes. La différence produit A/candidat est exclusivement terrain.ts, identique au patch local qualifié. Le fichier ajouté est son test de continuité.

Les dix étapes build/assets/budget/sync/Gradle réussissent. Lint Debug et dix tests Android existants passent. Les APK ont le même certificat connu, le même paquet com.suntrail.threejs.diagnostic / 5.92.2-diagnostic / 920, le même pack Suisse v6 non compressé, les mêmes workers et les mêmes DEX/bibliothèques natives. Tous les assets APK correspondent byte pour byte à leur build. Un pont de diagnostic commun limité au mode test est inclus, sans code d'expérience solaire.

- A : SHA-256 c47e1c42b0452fcd8a318de2a55c7855afdebc01af6d0fc62d3430b655ae4615.
- Candidat : SHA-256 ff7d626785287ccd66cc313c819a7790dc11edf10ad6cc8e295361dc78d71d88.

Le coordinateur et ses garde-fous sont préparés ; douze tests locaux passent, sur fixtures synthétiques : neuf cas de restauration et trois tests du nouveau pilote (erreur de geste, conflit de wrapper temporaire, autorisation invalide). Cela ne constitue pas une mesure appareil.

Protocole borné : A/candidat avec retard temporaire contrôlé de cinq secondes, puis candidat/A en chargement naturel ; quatre observations de 30 secondes après zoom, avec captures Android, PSS application + WebView, ressources retenues et convergence. Les deux passages naturels comprennent aussi un retour 2D/3D. Le retard injecté prouve un comportement sous attente, jamais une accélération réelle. Le zoom CDP n'est pas un geste physique ni un avis de confort humain. L'APK **initialement installé** et les réglages exacts seront restaurés, contrôlés sur deux redémarrages avec délais de persistance de 5 + 15 secondes. Les caches et les autres applications sont préservés.

Artefacts et relais : outputs/progressive-terrain/loading-zoom-in-continuity-android-prepared-2026-10-10/ ; lire qualification-prepared.json, apk-verification.json, PROTOCOLE_ET_REPRISE.md, run-comparison.mjs et le dernier handoff-final.json. Les cinq checkouts sont préservés pendant la préparation. Au dernier inventaire ADB, aucun téléphone connecté. **Aucune installation, adoption produit, mesure A53, publication ou push dans cette préparation.** Prochaine action : branchement/déverrouillage et accord distinct d'installation/comparaison, puis analyse avant toute décision d'intégration.

## Comparaison A53 terminée — 2026-10-10

Autorisation humaine explicite : « Oui, installe et compare ». A53 SM-A536B, Diagnostic seul, mêmes APK/caméra/pack/workers/code Android que la préparation. Production et Progressive préservés ; aucun effacement de données ni modification de luminosité.

La campagne **native-v2-zoom** termine les quatre passages de 30 secondes : A/candidat avec cinq secondes de retard temporaire par charge, puis candidat/A en chargement naturel. Les deux passages naturels terminent aussi un aller-retour par le bouton 2D/3D. Les vingt contrôles de qualification native passent. La source principale reste byte-identique aux 350 fichiers de la référence ; le patch n'a pas été appliqué.

### Résultat visible

Avec retard contrôlé, la référence perd la carte pendant l'attente ; le candidat conserve le fond chargé puis affiche progressivement les nouvelles images. Les vrais PNG Android sont inspectés : dans la région centrale fixe [140,400,850,1250] sans boutons, la capture ciblée vers 3,5 secondes est entièrement blanche pour A, contre moins de 0,001 % de pixels quasi blancs pour le candidat. À la capture ciblée vers 7,5 secondes, A conserve 36,6 % de blanc dans cette région, contre moins de 0,001 % pour le candidat ; de nouveaux détails apparaissent dans les zones prêtes, sans masquer le reste du fond.

Les noms de captures sont des **temps cibles**, pas des horodatages exacts : leurs fins réelles sont enregistrées dans screenshots.json (cible 3,5 s : fin 4,264 s pour A, 5,595 s pour le candidat ; cible 7,5 s : fin 9,152 s et 9,541 s). La capture Android et les dumps interrompent ponctuellement l'échantillonnage ; sa cadence de 250 ms n'est donc pas constante. La conclusion s'appuie sur les PNG et les états, sans affirmer une couverture de chaque pixel à chaque instant.

Les vues sont comparables : mêmes clés initiales et finales, même profil/cible/caméra initiale ; écart de caméra finale inférieur à 0,0000001 m. Chaque passage crée et démarre **38 charges 2D de niveau 14**, dont 24 tuiles visibles et 14 précharges, avec les mêmes clés et aucun appel réseau rapporté par les workers. Les caches utilisateur sont conservés. Le candidat n'ajoute aucune charge dans ce scénario.

| Observation après première détection du niveau 14 | A | Candidat |
| --- | ---: | ---: |
| File vide et toutes les tuiles actives opaques, retard contrôlé | 25,08 s | 25,36 s |
| Même critère, chargement naturel | 0,31 s | 0,30 s |

Ce sont des observations échantillonnées, pas une latence précisément chronométrée depuis le geste ; le temps du PNG avant geste est exclu ici. Les premières valeurs d'analyse de 27,70/27,49 s depuis l'état avant geste incluent ce PNG et ne constituent pas une mesure comparable de vitesse. **Aucune accélération ni régression de vitesse ne peut être établie par ces passages uniques.** En chargement naturel, les deux versions affichent la carte aux captures et le défaut de référence ne se reproduit pas : le bénéfice concerne les attentes plus longues.

### Ressources et limites mémoire

Tous les fonds retenus sont libérés à la fin des quatre observations. Le maximum observé est de neuf anciens fonds pour le candidat, contre 45 pour A, qui fait disparaître plus rapidement les fonds mais retire aussi des tuiles devenues hors vue. Ce nombre ne mesure pas à lui seul la mémoire.

PSS combinée application + processus WebView, en MiB ; trois mesures par passage, mêmes phases :

| Passage | Avant | Pendant | Après |
| --- | ---: | ---: | ---: |
| A, retard contrôlé | 472,6 | 491,4 | 444,5 |
| Candidat, retard contrôlé | 420,8 | 457,0 | 418,8 |
| Candidat, naturel | 547,2 | 427,2 | 409,4 |
| A, naturel | 482,5 | 489,4 | 418,1 |

La variation pendant-moins-avant vaut +36,2 MiB pour le candidat contre +18,8 MiB pour A sous retard, soit un écart de +17,4 MiB. Les niveaux initiaux et les baisses naturelles montrent une forte variabilité de démarrage/GC ; cet écart n'est pas attribuable avec certitude au patch. Les textures sont gardées plus longtemps : ne pas présenter cette correction comme une économie mémoire. Ces mesures ne bornent pas le pic et un seul cycle ne prouve pas l'absence de fuite à long terme. Le nettoyage logique de la rétention est confirmé.

Les PID restent stables, aucune erreur de page, thermal status 0, suppression du retard temporaire dans les quatre passages. Le coût maximal de capture de l'état dans la page reste inférieur ou égal à 5 ms. Les retours 3D puis 2D aboutissent à des scènes chargées ; les PNG montrent le relief en 3D et la carte au retour 2D. Ils ne qualifient pas toutes les ombres, les trajets, le GPU, les FPS, l'énergie, ni des gestes physiques : le zoom utilise toujours la molette CDP via MapControls.

### Essai invalide conservé et restauration

native-v1-zoom a été arrêté après le premier passage : la molette -350 rapprochait la caméra de 42 722,9 à 24 932,1 m sans franchir le seuil de 22 000 m pour passer de 13 à 14 ; la scène initiale avait aussi douze charges en cours après le contrôle ponctuel. Cet essai ne prouve pas le défaut ciblé. Sa restauration et ses preuves sont conservées.

Le pilote v2 attend deux secondes consécutives de vue identique, entièrement chargée et opaque, sans file ni fond sortant ; il répète cette admission après la mesure mémoire et utilise une molette -700. Les APK sont inchangés. Les quatorze tests locaux du pilote/restauration passent, dont deux nouveaux garde-fous de stabilisation. La nouvelle qualification SHA conserve les scripts et preuves initiaux et épingle séparément les révisions ; aucun résultat invalide n'est écrasé.

À la fin de v2, l'APK **Diagnostic initial d6948358** est restauré byte pour byte avec ses UID/première installation. Les réglages exacts persistent au deuxième redémarrage. Trois paquets, forwards, mode de luminosité et cinq checkouts préservés ; Diagnostic arrêté. Les vingt contrôles natifs, les quatorze tests de pilote et les preuves de restauration sont enregistrés dans qualification-native-final.json ; ce bilan sera commité localement selon l'autorisation permanente de commits après lots validés. Aucun push ni publication.

### Décision et reprise

**Recommander l'intégration locale de ce patch limité au zoom avant 2D dans le moteur Three.js existant.** La comparaison ciblée demandée est terminée ; pas besoin de rejouer cette campagne inchangée. L'autorisation de cette étape portait sur l'installation/comparaison, donc le candidat reste non activé. La prochaine étape, après décision d'intégration, est l'application du patch qualifié puis les contrôles du checkout principal ; les essais locaux existants couvrent déjà les zooms rapides, changements de source, reset et sortie du mode 2D. La qualification globale du chargement progressif/relief 3D du plan initial reste distincte et ouverte.

Reprise : outputs/progressive-terrain/loading-zoom-in-continuity-android-prepared-2026-10-10/. Lire **qualification-native-final.json**, **analysis-native-v2.json**, **native-v2-zoom/execution.json**, **native-v2-zoom/cleanup.json**, **native-v2-zoom/settings-durability.json**, **PROTOCOLE_NATIVE_V2.md**, **run-comparison-v2.mjs** et le dernier **handoff-final.json**. Le fichier original-settings-private.json est une sauvegarde privée à ne pas imprimer. native-v1-zoom et native-v2-zoom sont des identités consommées.

## Intégration locale autorisée et vérifiée — 2026-10-10

Après la recommandation d'intégration du bilan A53, le propriétaire répond « ok, go ». Le patch qualifié est appliqué au dépôt principal : terrain.ts et son fichier de treize tests, sans autre différence produit. Git avait écrit ces deux fichiers en CRLF ; leur contenu normalisé étant exactement celui du candidat, seuls leurs fins de ligne sont remises en LF. Les **351 fichiers source** sont ensuite byte-identiques au manifeste du candidat Diagnostic testé sur l'A53. Le contrôle inverse du patch passe ; aucun code solaire expérimental, pont Diagnostic, version ou réglage produit supplémentaire n'est intégré.

- Suite complète : **2 015 tests réussis, zéro échec ou test ignoré**, dont treize cas de continuité 2D.
- TypeScript et ESLint sur tout src, format des deux fichiers du patch, compilation standard, compilation à chemins relatifs et budgets des deux bundles réussis.
- **Six smoke Chromium réussis** sur le build relatif intégré. Le premier lancement npm/Playwright s'était bloqué avant le serveur et avant tout test ; seul son processus identifié est arrêté et sa trace conservée. Le lancement direct avec la configuration locale de réception utilisée pour la caméra termine les six parcours. Le serveur de preview privé est fermé à la fin.
- Le check global reste interrompu par exactement les sept défauts de format préexistants, byte-identiques à la référence : elevationParentTile.test.ts, elevationParentTile.ts, terrain/normalEncoding.ts, terrain/Tile.ts, terrainNormals.test.ts, terrainNormals.ts et tileWorker.ts. Aucun nettoyage étranger à ce correctif ; ce check n'est pas présenté comme entièrement vert.

Les preuves A53 restent valides pour ce code identique ; elles ne sont pas rejouées. Aucun accès ou changement au téléphone dans ce lot. La correction caméra précédemment intégrée reste présente, Three.js reste le moteur actuel et la source 3D conserve son comportement. La conservation plus longue des textures, la variabilité de PSS et les limites des gestes CDP décrites plus haut restent applicables ; aucun gain mémoire, FPS, énergie ou vitesse globale n'est annoncé.

Le code, ses treize tests et les deux documents du domaine sont commités localement conformément à la consigne de commits après validation. Les sept chemins étrangers et les quatre autres checkouts sont préservés. Aucun push, tag, release, synchronisation Android, nouvel APK ou installation dans ce lot. La qualification globale du chargement progressif/relief 3D du plan initial reste ouverte ; cette intégration clôt seulement le lot de continuité du zoom 2D.

Preuves d'intégration : **outputs/progressive-terrain/loading-zoom-in-continuity-main-integration-2026-10-10/**. Lire qualification-final.json, handoff-final.json, tests.json, check.log, e2e-v2.json, e2e-v2.log, application.json et commit-result.json. La prochaine étape du projet est de reprendre les critères encore ouverts du plan global à partir de son relais, sans répéter les comparaisons 2D clôturées ni confondre intégration locale et publication.
