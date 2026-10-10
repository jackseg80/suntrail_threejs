# Continuité 2D→3D : prototype local du 10 octobre 2026

Le prototype conserve l'image 2D déjà chargée pendant l'arrivée du véritable relief. **La faisabilité locale est validée ; aucune intégration dans l'application principale ni qualification A53 de ce candidat.** Three.js reste le moteur.

## Résultat et périmètre

Le témoin courant retire les meshes 2D au remplacement des données. Le pilote A53 précédent avait observé un écran blanc avant le premier relief ; voir [l'attribution native](LOADING_3D_CURRENT_ATTRIBUTION_A53_2026-10-10.md). Ce prototype traite la continuité de l'image, sans accélérer ni modifier les lectures, les workers ou la géométrie 3D.

La copie isolée utilise les sources du main `794a8e00033adde052a4bec98a2f59623b0f7d3c`. Seul `src/modules/terrain.ts` change, avec un nouveau fichier de tests. Aucun parent d'aperçu, chargement supplémentaire, nouvelle texture ou copie des images retenues. Le patch et les tests sont conservés dans Git comme **artefacts de recherche**, séparés du chemin applicatif.

- Les tuiles 2D entièrement chargées et portant une vraie image restent temporairement en scène, dans une seule génération au LOD courant. Elles quittent la grille active et l'index physique. Les tuiles inachevées et les placeholders ne sont pas retenus.
- Le fond plat est opaque, rendu avant le terrain et sans écrire la profondeur : le relief peut le recouvrir même sous le niveau de la mer. Le matériau retrouve son réglage de profondeur avant sa remise dans le pool.
- Chaque image est libérée lorsque son remplacement réel termine son fondu, quitte la grille ou échoue définitivement. Retour en 2D, changement de LOD/source/couche ou reset libèrent aussi cette génération. Une attente seule n'entretient pas la boucle de rendu. La borne est un nombre de tuiles, pas un délai mural maximal ; une attente qui ne se résout pas peut conserver cette génération tant que le contexte reste inchangé.
- Le banc WebGL a révélé une référence 2D conservée dans le raccourci du calcul d'altitude. Son invalidation au retrait corrige le problème : une altitude absente reste `null`, puis l'altitude physique réelle devient disponible dès l'arrivée des données, avant la fin du fondu. Les algorithmes et données d'élévation restent inchangés.

## Contrôles locaux

**2 034 tests passent dans la suite complète finale**, dont 19 nouveaux : attente de vingt secondes, grille identique, altitudes physiques, placeholders/échec, texture partagée, matériau réutilisé, origine déplacée, LOD/source/couche/reset et 100 alternances avec reset. TypeScript et ESLint passent. Les deux fichiers modifiés/ajoutés sont formatés.

`npm run check` reste non vert à cause des **sept écarts de formatage historiques**, vérifiés byte-identiques au main : `elevationParentTile.test.ts`, `elevationParentTile.ts`, `terrain/normalEncoding.ts`, `terrain/Tile.ts`, `workers/terrainNormals.test.ts`, `workers/terrainNormals.ts`, `workers/tileWorker.ts`. Aucun écart supplémentaire.

**17 contrôles Chromium/WebGL passent** avec les véritables modules `Tile` et `terrain`, des textures synthétiques et une admission manuelle du remplacement. Au pixel central du banc, le témoin devient blanc ; le candidat garde l'image rouge, puis affiche le relief bleu à −200 m, identique au témoin à convergence. Les captures ont été examinées. Aucune erreur de page/shader ni requête externe. Après 20 cycles complets, le compteur GPU revient à une texture interne restante, identique à chaque cycle ; cela ne mesure pas la RAM native et ne prouve pas l'absence de toute fuite à long terme.

Les essais incomplets sont conservés : entrées de tests manquantes dans la première copie légère, cache Vite partagé refusé, puis imports dynamiques du banc corrigés. La qualification retient la suite complète finale et le banc corrigé avec invalidation du cache d'altitude (`browser-checks-v4.json`), pas le premier résultat visuel qui masquait ce défaut.

## Conservation et reproduction

Copie initiale des sources/configurations/entrées de tests : **4 127 411 octets**. Dossier local complet avant archivage : **13 439 756 octets**, caches du banc et résultats compris. Aucun pack, dépendance, APK ou build Android dupliqué. Les dépendances sont résolues depuis le `node_modules` existant. L'appareil n'a pas été sollicité.

Preuves locales : `outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/qualification-local.json`, `full-tests-final.json`, `check-final.log`, `lint-final-result.json`, `browser-checks-v4.json` et captures. Les empreintes des preuves et du code qualifié figurent dans [validation.json](experiments/mode-continuity-2026-10-10/validation.json).

Reproduction légère, depuis la racine du dépôt :

```powershell
node docs/research/experiments/mode-continuity-2026-10-10/prepare-prototype.mjs
Set-Location outputs/progressive-terrain/mode-continuity-reproduction-2026-10-10/candidate
npm run check
npm test
Set-Location ..
node browser-check.mjs
```

La préparation refuse d'écraser un dossier existant ou d'utiliser des sources différentes de celles qualifiées. Elle applique le patch exclusivement à la copie dans `outputs/` et vérifie son empreinte. Quatre contrôles passent : reproduction byte-identique du code qualifié, refus d'un dossier existant, de la racine du dépôt et d'un emplacement hors `outputs/`. La première reproduction a détecté la conversion Windows LF→CRLF ; elle est conservée, puis corrigée par une configuration Git limitée à cette commande, sans changement de configuration globale. La reproduction validée est dans `outputs/progressive-terrain/mode-continuity-reproduction-v2-2026-10-10/` (empreintes exactes du code et des tests). Ces deux petites copies de contrôle ajoutent environ 8,3 Mo. Le banc navigateur reste synthétique ; ce n'est ni un E2E complet de l'application ni un benchmark de chargement.

## Décision et prochaine étape

**Conserver ce candidat pour une comparaison Diagnostic ciblée sur l'A53.** Préparer un build minimal en réutilisant le pack canonique sans recréer les duplications supprimées. Ensuite, installation autorisée séparément et comparaison de la continuité visible, des raccords/cadrages et de la mémoire temporaire, avec restauration exacte de l'APK entrant et des réglages. Pas de gain FPS, batterie, RAM globale, couverture générale ou délai de chargement 3D revendiqué à ce stade.

Le moteur et les optimisations caméra/zoom 2D déjà adoptées restent la référence. Les campagnes précédentes rejetées ne sont pas reprises. Pas de push ni publication.
