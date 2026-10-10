# Continuité 2D→3D précoce : préparation locale du 10 octobre 2026

La référence actuelle reste retenue. Le prototype de continuité n'est pas intégré : les quatre passages A53 précédents n'ont montré aucun gain visuel régulier et n'ont pas reproduit le blanc prolongé. Cette préparation vise uniquement la transition pendant le chargement initial de la 2D. Elle ne constitue pas un nouveau résultat Android ni une décision de changer de moteur.

## Pourquoi un autre état de départ

L'audit hors ligne utilise les traces terminées, coupées à l'instant réel de la commande, et vérifie les empreintes de vingt fichiers. Le premier essai descriptif comportait 45 tuiles actives, 22 images réellement chargées, 6 préparations et 17 éléments en file. Les quatre passages comparatifs terminés partaient tous de 45 images chargées, sans chargement ni file restants. Ces états ne permettent pas d'attribuer leurs différences de délai au prototype.

Des phases mixtes existaient avant la commande dans les traces anciennes. Toutefois, `mesh-added` ne prouve ni l'opacité ni l'affichage de pixels ; l'état de l'interface n'était pas enregistré continuellement. Aucune signature complète reconstruite n'est commune aux quatre démarrages précédents. Cela ne prouve pas qu'une paire A/B est impossible, mais la possibilité de rencontrer naturellement deux états identiques sur Android reste inconnue.

## Essai prospectif, soumis à autorisation distincte

Deux passages de 30 secondes sont préparés : référence, puis candidat. Les APK déjà vérifiés sont réutilisés. Aucun nouveau build, aucune copie d'APK ou de pack, aucun accès au téléphone n'a eu lieu pour cette préparation.

Le contrôle est installé avant la navigation de test. Il attend une interface visible, disponible, sans guidage, enregistrement, suivi ou animation concurrente. Le bouton normal 2D/3D doit être visible, actif et découvert. Le profil est balanced, résolution 64, portée 5, LOD 14, swisstopo, relief 1 ; la grille est limitée à 128 tuiles et ne conserve pas une ancienne génération.

Le départ exige des images 2D réelles entièrement opaques et au moins une préparation de ressource non encore envoyée au worker. Les images en fondu, les replis, erreurs et départs exclusivement depuis le cache mémoire sont refusés. La seconde version doit retrouver exactement les mêmes tuiles actives et les mêmes ensembles de phases, ainsi que le cadrage à 0,001 m près. Les coordonnées doivent être finies. Le délai maximal d'admission est de 20 secondes et chaque contrôle est borné à 5 ms.

Si l'état naturel correspondant n'apparaît pas, l'essai s'arrête sans conclusion comparative. Aucun délai artificiel, purge, préchargement, réordonnancement ou nouvelle tentative ne force la correspondance. Le déclenchement utilise un unique `.click()` programmatique du bouton existant, dans la même tâche JavaScript que l'enregistrement de l'état ; ce n'est pas une mesure d'un geste tactile humain.

La PSS est relevée dès que l'hôte constate le déclenchement, avant le premier transfert de capture, puis en fin de passage. Des captures suivent le premier relevé, vers huit secondes et en fin de passage. Les intervalles de temps page entourant les premières mesures et captures, ainsi que les nombres de tuiles conservées, sont enregistrés. Ces relevés ne prouvent ni un pic de RAM ni un surcoût temporaire exact ; il n'existe pas de référence PSS 2D instantanée avant le basculement. Aucun FPS, bilan énergétique ou pourcentage de couverture visuelle n'est qualifié par ce protocole.

Le coordinateur conserve la restauration déjà vérifiée : APK entrant exact, réglages bruts avec deux contrôles de persistance après redémarrage, identités des trois applications, forwards ADB, mode de luminosité et cinq espaces Git. SunTrail et Progressive sont préservés ; Diagnostic est arrêté après restauration. Une erreur ou une admission manquée passe également par la restauration.

## Validation locale et limites

- 16 contrôles Node réussis : admission, phases, coût, cadrage fini, refus d'état incompatible, autorisation distincte et nettoyage de l'instrumentation appartenant au protocole.
- 5 contrôles dans Chromium réel réussis : attente de l'interface, un seul déclenchement, départ candidat identique, arrêt en cas de non-correspondance et préservation d'un observateur étranger. Les tuiles et le drapeau natif de cette fixture sont synthétiques : ce ne sont pas des tests du chargement réel de SunTrail.
- Syntaxe de neuf scripts vérifiée ; 22 dépendances locales figées ; empreintes des sources et trois APK existants revérifiées par la qualification précédente ; cinq espaces Git et les sept modifications étrangères préservés.
- Aucun code produit n'est modifié. Les qualifications produit précédentes (2034 tests du prototype isolé, 2015 tests principaux, contrôles WebGL et APK) restent réutilisées sous contrôle des empreintes. Le contrôle global de formatage conserve les sept écarts historiques documentés dans la qualification précédente ; il n'est pas présenté comme entièrement vert.

La première fixture navigateur importait indirectement `node:assert` ; elle a été corrigée en transmettant les fonctions autonomes sérialisées, comme pour l'exécution native. Un contrôle unitaire avait une horloge factice reculant dans le temps ; la fixture a été corrigée. Les premiers reçus, le reçu navigateur précédent et le refus d'écraser un reçu consommé restent conservés dans les outputs. Les reçus finaux sont `local-tests.json` et `browser-checks-v3.json`.

La préparation locale représente environ 6 Mo, principalement l'audit détaillé des traces. La possibilité d'admission native est explicitement `false`/non établie dans la qualification. Seul un essai autorisé pourra la vérifier ; une non-correspondance clôturera cette tentative sans promouvoir le candidat.

## Fichiers et reprise

Répertoire exécutable : `outputs/progressive-terrain/loading-early-mode-continuity-local-2026-10-10/`. La qualification gelée est `qualification-prepared.json`, sa validation est `qualification-local.json`. Le dernier audit est `archive-audit-v2.json` ; la première reconstruction n'est pas utilisée pour les conclusions.

Archive Git : [experiments/early-mode-continuity-2026-10-10](experiments/early-mode-continuity-2026-10-10). Les copies archivées servent à la revue ; leurs imports relatifs pointent vers l'arborescence outputs d'origine. Le manifeste en vérifie les empreintes, et le résumé d'audit conserve celles des vingt données d'entrée et du résultat détaillé.

Après autorisation humaine explicite uniquement, A53 branché et déverrouillé :

```powershell
node outputs/progressive-terrain/loading-early-mode-continuity-local-2026-10-10/native-run.mjs native-v1-early-mode --authorized-early-mode-comparison
```

La campagne précédente `native-v1-mode-continuity` est clôturée et ne doit pas être relancée. La prochaine décision demeure : garder la référence, ou justifier une intégration limitée à la continuité visuelle avec des résultats comparables. Aucune migration de moteur n'est prévue ici.
