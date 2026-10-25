# Adaptateur natif des bornes : validation locale du 25 octobre 2026

Le fournisseur de mesures de présentation est maintenant raccordé à la grammaire des commandes natives et au lecteur de propriétaire existant. Son fonctionnement est validé localement avec de vrais processus et pipes. Les réponses Android, les horloges et les présentations restent synthétiques : cette étape ne qualifie ni une mesure sur l’A53, ni un gain du candidat.

## Périmètre et contrats

Le lot est conservé dans `outputs/progressive-terrain/normal-native-boundary-adapter-local-2026-10-25` ; son archive Git est `docs/research/experiments/native-boundary-adapter-local-2026-10-25`.

`adapter.mjs` fournit deux captures complètes de propriété, avant et après la fenêtre. Chacune contient huit commandes et partage un budget total de deux secondes. Le parseur historique `inspectOwner` est réutilisé sans modification. La couche retenue reste privée : modifier l’identité publique du fournisseur ne permet pas de lire une autre couche.

Dans la fenêtre, seule la commande `SurfaceFlinger --latency` visant cette couche exacte est admise : 250 ms, 24 Kio de réponse encodée au maximum, puis 16 Kio décodés. Les commandes ponctuelles utilisent `shell -n -T`, `pipefail` et un transport base64 vérifié ; aucune remise à zéro des statistiques n’est autorisée. Le budget du canal possédé est de 528 commandes et 16 Mio, dont 16 commandes de bornes ; les plafonds historiques du flux restent 512 lectures, 8 Mio encodés et 8 Mio décodés.

Le canal des commandes ponctuelles est distinct du contrôle de l’appareil et du lecteur interactif d’horloges. La construction de la fabrique n’effectue aucune entrée/sortie. Sa consommation est unique. La fermeture du fournisseur et celle du canal sont déclenchées ensemble pour éviter un blocage lorsque l’annulation d’une lecture attend la fermeture de son processus. Toute fermeture non confirmée invalide le résultat.

La garde légère du document conserve son plafond de 5 ms ; le propriétaire natif complet n’est rafraîchi qu’aux bornes. Une identité native continuellement fraîche pendant la fenêtre n’est donc pas prouvée.

## Résultats vérifiés

- **15 tests locaux réussis** : raccordement complet, commande bornée, corruption, changement de propriétaire, code de sortie en erreur, fermeture refusée, couche altérée, périmètre élargi, annulation et falsification des reçus. Les 32 tests du contrat précédent sont réutilisés par identité des sources.
- Une fenêtre réelle de **60 secondes**, dans Chromium avec WebSocket et lecteur JVM, a soumis **3 601 dessins**, produit **12 ancrages d’horloges** et effectué **181 lectures de présentation synthétiques**.
- **197 vrais processus enfants Node** ont exécuté le simulateur local : 181 lectures et 16 commandes des deux bornes. Aucun exécutable ADB n’a été lancé.
- Le rejeu des réponses brutes par le parseur de propriété donne exactement les deux identités collectées. Les octets de chaque réponse de latence décodée correspondent à ceux du collecteur, avec empreintes et intervalles de temps vérifiés.
- Le maximum de lecture collectée observé est **137,4549 ms** ; le maximum de garde légère est **0,2592 ms**. Ce sont des coûts locaux du simulateur, sans valeur de performance Android.
- Les processus, pipes, lecteur, navigateur et connexions possédés sont confirmés fermés.

Les reçus sont `quality.json`, `browser-result.json`, `link-review.json`, `analysis-result.json`, les fragments `browser-evidence-*.json` et `tests-quality-final.txt`. Les sources exécutées avant formatage sont conservées ; leur équivalence sémantique et leur qualité sont contrôlées. Le premier raccordement avait omis le canal du document dans les options de la fabrique : ce refus est conservé dans `tests-initial.txt` avec les sources initiales, puis corrigé par liaison explicite du canal à la fabrique, sans relâcher les contrôles.

## Limites et prochaine étape

`fake-adb.mjs` est un programme Node local à commandes strictement limitées. Il fabrique les réponses ; les instants de présentation et l’horloge Android sont modélisés. Le passage dans de vrais pipes ne rend pas ces données indépendantes ni physiques. Toutes les admissions natives, l’alignement physique, la calibration et la qualification de performance restent faux ; aucun gain candidat n’est calculé.

Le lancement natif complet et l’analyse acceptant explicitement un jeu de reçus natifs ne sont **pas encore assemblés**. La prochaine action locale est de raccorder cet adaptateur au lanceur contrôlé, au lecteur d’horloges interactif et à la vérification des reçus natifs, en conservant les canaux séparés et les budgets. Ne jamais ajouter `-n` au lecteur interactif, qui a besoin de son entrée standard. Le lanceur doit vérifier lui-même l’attachement, l’identité de l’APK et les conditions de départ ; l’adaptateur ne lance aucune application.

Aucun téléphone, APK, fichier de téléphone ou réglage n’a été touché pendant ce lot. Les autorisations natives antérieures sont consommées ; aucun essai A53 n’est autorisé par cette validation locale. La prochaine préparation peut encore se faire sans le téléphone.

Les sources produit restent identiques à `246576253c74b5b60306a1b41424551107e232d4`. Les 2 015 tests produit sur 172 fichiers et les contrôles TypeScript/lint précédents sont réutilisés par identité ; les sept défauts historiques de formatage restent ouverts, donc aucun contrôle produit global vert n’est revendiqué. Les cinq espaces de travail et les modifications étrangères sont préservés. Archive compressée vérifiée, commit local uniquement, aucun push.
