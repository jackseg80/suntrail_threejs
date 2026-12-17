# Continuité 2D→3D : APK Diagnostic préparé le 10 octobre 2026

Le candidat conserve temporairement les images 2D déjà chargées pendant l'arrivée du vrai relief. **L'APK isolé est vérifié ; aucune installation ni comparaison A53 de ce candidat n'a encore eu lieu.** Three.js reste le moteur. Le code du prototype n'est pas intégré au chemin applicatif principal.

## Préparation et preuves

Racine des preuves et outils : `outputs/progressive-terrain/loading-mode-continuity-android-prepared-2026-10-10/`.

| Artefact | SHA-256 |
| --- | --- |
| Candidat `suntrail-mode-continuity-diagnostic.apk` | `439a276e4f3cedb8e106101263b8a0f93dc6b849466ccc49966b97939bea1487` |
| Témoin `../loading-zoom-in-continuity-android-prepared-2026-10-10/suntrail-zoom-zoom2d-diagnostic.apk` | `ff7d626785287ccd66cc313c819a7790dc11edf10ad6cc8e295361dc78d71d88` |
| Restauration `../loading-camera-convergence-android-prepared-v2-2026-10-09/suntrail-loading-A-diagnostic.apk` | `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331` |

Le candidat fait **633 913 804 octets**, package `com.suntrail.threejs.diagnostic`, version `5.92.2-diagnostic`/920. Signature identique à la référence Diagnostic, alignement ZIP 16 Ko/4 octets vérifié et pack canonique Suisse v6 exact, stocké sans compression. Les DEX natifs et le worker sont byte-identiques au témoin. Le seul écart de code produit est `src/modules/terrain.ts`, identique au [prototype local qualifié](CONTINUITE_2D_3D_PROTOTYPE_LOCAL_2026-10-10.md).

- Réutilisation de la qualification locale inchangée : **2 034 tests**, dont 19 nouveaux, et **17 contrôles WebGL** ; les 352 sources du candidat sont contrôlées par empreinte.
- Build web, contrôle des assets/budget, sync Diagnostic, Gradle assemble/lint et **10 tests unitaires Android** réussis.
- **4 tests du conditionnement APK** et vérification indépendante de l'APK réussis.
- **6 smoke Chromium réussis** sur le candidat ; six aussi sur le témoin. **2 015 tests** passent dans le dépôt principal après correction du smoke GPX.
- **9 tests des gardes de comparaison** réussis : autorisation, identifiants de campagne, ordre ABBA, égalité de grille/cadrage, images 2D admissibles, fin du vrai relief et nettoyage de l'instrumentation si une capture échoue. Ce sont des contrôles locaux, pas une exécution Android du protocole.
- `npm run check` reste non vert : les mêmes **sept fichiers historiques mal formatés**, byte-identiques, sont signalés. TypeScript passe dans cette commande ; ESLint est réutilisé depuis la qualification locale inchangée. Le test E2E modifié passe son contrôle de formatage.

Le smoke GPX attendait une ligne provisoire qui disparaît lors de l'archivage de l'import. Deux suites candidat ont échoué sur cette attente tandis que le test isolé passait ; les traces restent conservées. La correction dans `e2e/tracksheet.test.ts` attend la carte de route préparée définitive, vérifie le nom, 1,3 km et D+ 200 m, ainsi que la disparition de la ligne provisoire. L'application et l'APK ne changent pas pour cette correction de test.

Références : `apk-verification.json`, `qualification-prepared.json`, `source-manifest.json`, `stages.json`, `main-tests.json`, `smoke-corrected.json`, `protocol-tests.json` et leurs logs. L'archive Git [validation.json](experiments/mode-continuity-android-2026-10-10/validation.json) conserve les résultats et empreintes ; les scripts archivés à côté sont des copies de preuve, leurs imports relatifs exigent le dossier `outputs/` d'origine pour exécution.

## Espace disque et préservation

Le pack de 620 200 343 octets n'a pas été recopié dans la source, le dist ou les intermédiaires Gradle. Il a été ajouté en flux au ZIP final avant alignement et signature. Après vérification, seuls les deux intermédiaires APK créés par cette préparation ont été supprimés, avec contrôle préalable de leur chemin, taille et empreinte : **1 267 700 365 octets récupérés**. Le candidat final, le petit APK Gradle, le témoin, la restauration et le pack canonique restent disponibles. D: disposait de **21 659 701 248 octets libres** au relevé de préparation ; ce chiffre varie avec les autres usages du disque.

Le précontrôle ADB a reconnu le SM-A536B, température système normale (`Thermal Status: 0`), mais écran verrouillé. Le Diagnostic installé avait exactement l'empreinte de restauration ci-dessus. Ce contrôle était en lecture seule : aucune application ouverte, aucun réglage modifié, aucune installation.

## Comparaison préparée et décision attendue

Après autorisation distincte et déverrouillage de l'A53 : **témoin / candidat / candidat / témoin**, quatre observations de 30 secondes. Profil identique : balanced, résolution 64, range 5, LOD 14, swisstopo, Grindelwald 8.02655/46.64177, relief ×1. Chaque passage exige une vraie grille 2D chargée, opaque et stable pendant deux secondes ; la grille et le cadrage doivent correspondre au premier passage.

La commande 2D→3D est le bouton normal de l'interface. Caches conservés ; aucun retard artificiel, purge, parent d'aperçu ou préchargement 3D supplémentaire. Observation bornée des tuiles et longues tâches, captures Android vers 3 s et 8 s puis à la fin, relevés PSS avant/après et près des deux captures. Les captures et opérations mémoire ont des intervalles temporels explicites ; leurs noms ne prouvent pas une présentation à la milliseconde près. Les PSS sont des instantanés, pas un pic RAM certifié.

L'intérêt recherché est **éviter le blanc pendant la transition**, sans image mal raccordée, blocage de l'altitude physique ou conservation résiduelle des fonds après arrivée du relief. Le temps d'arrivée du vrai relief et la mémoire temporaire seront documentés. L'observation précédente partait d'une 2D encore occupée : ses délais ne constituent pas un témoin comparable pour ce protocole.

Le coordinateur refuse un dossier déjà consommé, un APK entrant sans restauration exacte, un appareil verrouillé/occupé, une température dégradée ou des empreintes changées. Il restaure en `finally` l'APK entrant et les réglages exacts, vérifie leur persistance après redémarrage, les packages/UID/dates de production et Progressive, les forwards ADB, le réglage de luminosité et les cinq workspaces Git. Le Diagnostic est ensuite arrêté.

Commande **uniquement après autorisation humaine pour cette comparaison** :

```powershell
node outputs/progressive-terrain/loading-mode-continuity-android-prepared-2026-10-10/native-run.mjs native-v1-mode-continuity --authorized-mode-continuity-comparison
```

Aucun gain FPS global, batterie, couverture de 95 % des pixels ou remplacement de moteur n'est établi. L'intégration du prototype dépend des résultats A53. Aucune campagne précédente n'est rejouée ; aucun push, tag, release ou publication.
