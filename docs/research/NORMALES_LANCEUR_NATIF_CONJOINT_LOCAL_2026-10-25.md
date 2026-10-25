# Lanceur conjoint et analyse des reçus natifs — 25 octobre 2026

Le lancement contrôlé est raccordé au fournisseur de présentations, au lecteur interactif d’horloges et à l’analyse hors ligne. **27 tests locaux réussissent. Aucune nouvelle fenêtre réelle complète de 60 secondes n’est validée.** Deux essais locaux ont été interrompus sur une lecture dépassant le budget ; leurs refus et fermetures sont conservés. Aucun accès à l’A53 ni gain de performance n’est revendiqué.

## Assemblage livré

Sources et reçus : `outputs/progressive-terrain/normal-native-joint-launcher-local-2026-10-25`. Archive : `docs/research/experiments/native-joint-launcher-local-2026-10-25`.

`collector.mjs` reprend le contrôle externe précédent : identité de l’APK, appareil éveillé/déverrouillé, application au premier plan, boot, redirection possédée, cible WebView exacte, contrôles après capture et retrait de la seule redirection possédée. Le canal de contrôle est désormais possédé et sa fermeture doit être confirmée. Le contrôle d’éveil utilise le protobuf et le transport ponctuel validés précédemment.

`connect.mjs` raccorde le socket borné, le collecteur conjoint, l’adaptateur des présentations et le lecteur interactif. Les trois canaux restent séparés. Les deux captures complètes de propriétaire, huit commandes chacune, sont hors fenêtre et limitées à deux secondes chacune. Les lectures de présentation conservent leur plafond de 250 ms ; la garde du document conserve celui de 5 ms. Le budget global reste 150 secondes, dont une session bornée à 113 secondes et une réserve externe de cinq secondes ; le collecteur conjoint conserve son plafond propre de 110 secondes et sa réserve de trois secondes.

`reader-factory.mjs` démarre un seul lecteur interactif à partir du DEX **déjà présent** : `/data/local/tmp/suntrail-clock-stream-50b8e427fc240089cdae616401c8d736/clock.dex`, empreinte `3d31f63a6e9a3f0cad61a06386ea0b7b15652a6a44b60e8297c0a00f88c9413b`. Le contrôle relit cette empreinte avant et après la capture. Fichier absent ou différent : refus sans copie ni repli. La commande conserve stdin et `shell -T`, sans `-n`. Le processus distant est borné à 75 secondes et l’arrêt acquitté reste exigé. Le contrat collecte huit relevés documentaires et quatre paquets natifs de deux triplets, autour de la fenêtre.

`run.mjs` refuse tout appel sans la nouvelle autorisation liée au hash exact de `plan.json`. Le dossier d’essai est consommé avant toute commande appareil, même en cas d’échec. Les dépendances exécutables et l’exécutable ADB sont épinglés. Aucun lancement d’application, installation, copie de DEX, changement de réglage, remise à zéro ni réessai natif automatique n’est permis. Ce lot prépare cette porte d’entrée ; il ne l’a pas utilisée.

## Analyse et provenance

`review.mjs` et `verify-link.mjs` rejouent les réponses brutes des deux propriétaires, les octets exacts de chaque latence et les paquets bruts du lecteur. Ils contrôlent identité, séquence, boot, nonce, couche, empreintes, intervalles de temps et fermeture. Pour le chemin natif, les commandes du lecteur et les deux réponses brutes d’empreinte du DEX doivent aussi correspondre. Les fichiers relus sont épinglés avant l’analyse Python.

Deux chemins explicites existent : `synthetic` et `native`. Les données natives archivées sont transmises à la bibliothèque arithmétique comme réponses sauvegardées en lecture seule, en conservant leur provenance d’origine ; elles ne sont jamais présentées comme une simulation. L’acceptation structurelle de reçus natifs ne prouve pas leur authenticité physique ni la validité scientifique des hypothèses d’horloge/FIFO. Les tests positifs de ce chemin utilisent des **jeux synthétiques au format natif**, pas de nouvelles mesures Android.

Les identités complètes restent fraîches aux bornes uniquement. L’analyse conserve le profil `native-ownership-at-boundaries-live-document-events-v1`, les hypothèses non mesurées et toutes les admissions scientifiques à faux : précision physique, identité native continue, indépendance de l’indicateur, calibration et performance. Aucun FPS ni gain candidat n’est produit.

## Vérifications et refus réels

Les **21 tests Node et six tests Python** passent : autorisation et périmètre, lecteur interactif, montage complet avec temps virtuel, annulation, erreurs de propriété, fermeture du socket/canal, rejeu exact, provenance mélangée, paquet manquant, nonce altéré et fraîcheur du propriétaire. Le montage externe complet réalise sa fenêtre virtuelle, les deux bornes et les fermetures. Les lecteurs, parseurs et bibliothèques antérieurs sont réutilisés par identité des sources.

Les essais avec de vrais Chromium, WebSocket, JVM et processus Node ont donné :

| Essai local         | Durée jusqu’au refus | Processus de commande | Dernière commande, annulation comprise | Résultat                             |
| ------------------- | -------------------: | --------------------: | -------------------------------------: | ------------------------------------ |
| `run-host-browser`  |             45,445 s |                   142 |                             268,016 ms | lecture refusée au plafond de 250 ms |
| `run-quiet-browser` |             44,790 s |                   140 |                             263,686 ms | lecture refusée au même plafond      |

Les données Android de ces essais sont simulées. Les deux journaux montrent l’expiration de la lecture et l’annulation de son processus ; la cause racine du ralentissement local n’est pas établie. Le second essai a été lancé sans autres tests en parallèle. Aucune garde n’a été relâchée et aucun troisième essai de fenêtre n’a été lancé.

Dans les deux cas, les enfants de commande et le lecteur sont fermés, le lecteur acquitte son arrêt, le module documentaire est retiré, le socket est fermé et Chromium/contexte sont fermés. Le maximum de garde légère est respectivement 0,1075 et 0,1456 ms. Les fenêtres refusées ne sont pas admises par l’analyse. Le premier lancement sous environnement restreint avait également refusé de démarrer faute de navigateur à son chemin isolé ; ce reçu est conservé, sans installation de navigateur.

Un test de contrat au format natif a initialement omis le PID demandé par le nouveau contrôle : le jeu de test est corrigé, son refus conservé, et le contrôle reste strict. Reçus finaux : `quality.json`, `tests-validated.txt`, `analysis-tests-validated.txt` ; journaux des deux fenêtres dans leurs dossiers respectifs. `quality.passed` concerne les tests et la vérification des refus, tandis que `realLocalSixtySecondWindowPassed` et `nativeExecutionReady` restent faux.

## Point ouvert et suite

L’assemblage et l’analyse sont disponibles, mais le passage complet avec de vrais processus reste à qualifier. Avant une comparaison du candidat, il faut établir si le transport réel des présentations respecte le plafond, puis obtenir une fenêtre de référence complète avec reçus natifs contrôlés. Un futur pilote A53 devra être autorisé pour ce nouveau plan exact ; aucune autorisation native n’est produite par les essais locaux. Le refus des processus de simulation n’est ni une mesure de fluidité du téléphone, ni la preuve que le transport ADB sera plus rapide.

Aucune source produit n’a changé depuis `246576253c74b5b60306a1b41424551107e232d4`. Les 2 015 tests produit/172 fichiers et contrôles TypeScript/lint antérieurs restent réutilisés par identité. Les sept défauts historiques de formatage restent ouverts ; aucun contrôle produit global vert n’est revendiqué. Les cinq espaces de travail et les travaux étrangers sont préservés. Commit local et archive compressée uniquement, aucun push ni APK.
