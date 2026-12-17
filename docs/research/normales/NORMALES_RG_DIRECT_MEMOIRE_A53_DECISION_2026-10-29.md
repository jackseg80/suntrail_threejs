# RG direct — comparaison mémoire A53 terminée et décision, 29 octobre 2026

**Conserver la représentation actuelle des textures de normales. Le candidat
RG direct testé n'est pas retenu pour l'intégration mémoire.** La comparaison
prévue est complète : cinq paires alternées, dix passages et quarante relevés
PSS. Le surcoût après évictions apparaît dans les cinq paires, malgré un gain
initial. Cette sous-piste peut être close sans répéter la même campagne.

Three.js reste le moteur. Les corrections caméra/zoom déjà intégrées restent
acquises. Le plan d'optimisation complet n'est pas déclaré terminé : cette
décision porte sur le candidat RG direct et le profil mesuré.

## Résultats

Différences **candidat moins référence**, en Mio de TOTAL PSS des processus
sélectionnés (application + renderer WebView attribué). Médiane des cinq
différences appariées, et non différence entre deux médianes indépendantes.

| État | Médiane de l'écart | Étendue des cinq écarts | Sens identique dans les cinq paires |
| --- | ---: | ---: | --- |
| Chargement de quatre tuiles | -10,04 Mio | -11,60 à -5,65 Mio | Moins de mémoire pour le candidat |
| Cinq retours depuis le cache | -10,11 Mio | -11,69 à -5,82 Mio | Moins de mémoire pour le candidat |
| Cinq évictions/rechargements | +39,12 Mio | +34,81 à +42,87 Mio | Plus de mémoire pour le candidat |
| Retrait/éviction final | +45,26 Mio | +40,67 à +59,85 Mio | Plus de mémoire pour le candidat |

Les cinq valeurs exactes en Kio sont conservées dans `comparison.json`. Le
surcoût après rechargement provient surtout du renderer attribué : ses écarts
sont compris entre +41,95 et +48,69 Mio, alors que le processus principal est
moins volumineux. Ce constat ne désigne pas une allocation GPU particulière ou
la cause du surcoût : le candidat comprend les huit substitutions expérimentales.

L'optimisation locale supprime bien 1 Mio de tableau temporaire par tuile512²,
mais cela ne suffit pas à obtenir un bénéfice PSS après les cycles dans ce banc.
Le diagnostic PC précédent montre la libération des buffers suivis après GC ;
il ne prouve pas le comportement de collecte Android. Aucune fuite permanente
ou rétention spécifique de l'allocateur n'est démontrée ici.

## Campagne réalisée et limites

Une tentative autorisée, scope `banc-five-memory-pairs-direct-rg-v2`, plan
`7c5f9fe185322a8aeab15cfef4ba1e3013d7d53d6ccfbb248f0aa7e406cfe517`.
Ordre AB/BA/AB/BA/AB. Référence `c31470f0…`, candidat RG direct `ed777f55…`,
entrant/restauration `7bb2dd5c…`. Les trois rôles et le certificat sont distinctement
contrôlés. Aucun APK de production ciblé.

La campagne dure **282,38 secondes**, sous la limite de quinze minutes :
1 270 commandes réussies, 4 733 071 octets de réponses, onze installations,
aucun refus ou réessai de mesure. Les températures et les identités/bindings
sont admis avant/après chaque collecte ; les processus restent stables dans
chaque passage et changent entre passages. Mêmes quatre tuiles physiques
Suisse, images exactes, cache et générations contrôlés.

Une attente fixe de deux secondes précède le lecteur borné et ses contrôles.
Les rapports application/renderer sont successifs ; leur fenêtre s'étend de
201,57 à 430,23 ms. Aucun ramasse-miettes forcé sur l'A53. Le PSS n'est pas un
pic absolu ni une comptabilité exhaustive des allocations natives/GPU. SwapPss
et estimations graphiques ne sont pas additionnés. Aucun gain FPS, autonomie,
restauration de contexte WebGL ou mémoire générale de l'application qualifié.
Ces limites interdisent une promesse générale ; le surcoût répété suffit à
écarter cette intégration mémoire en l'état.

## Restauration et audit

L'APK entrant exact est réinstallé et vérifié. Caches, image attendue, UID et
date de première installation sont contrôlés ; les identités des quatre autres
SunTrail restent identiques. Douze redirections créées, douze retirées, connexions
et sous-processus locaux clos. Aucun reset ou changement de réglage commandé.
La terminaison distante n'est pas indépendamment attestée par les seuls reçus
locaux ; aucune session persistante de mesure n'est créée par ce protocole.

L'audit revalide les 1 270 reçus et les empreintes du plan, de ses 203 sources,
des outils et des APK. Les quarante acquisitions mémoire sont rejouées hors
ligne depuis leurs réponses enregistrées ; les 192 observations de scène sont
revalidées. Ces rejeux n'ajoutent aucune mesure native. Les preuves précédentes,
les cinq espaces Git et les sept changements étrangers sont préservés.

## Suite retenue

Pas d'intégration du candidat RG direct au produit et pas de nouvelle répétition
identique nécessaire pour cette décision. Les sources et preuves sont conservées
pour une hypothèse différente éventuelle. Les gardes fonctionnelles de durée de
vie et le sampler solaire M constituent des lots distincts à examiner dans le
bilan initial ; aucun bénéfice ne leur est retiré ou transféré par ce résultat.
Le téléphone peut être débranché. Aucun nouvel essai n'est autorisé par cet accord.

Capsule privée locale : `outputs/progressive-terrain/normal-direct-rg-memory-a53-2026-10-29/`.
Voir [preuves compactes](experiments/normal-direct-rg-memory-a53-2026-10-29/manifest.json).
Résultats et décision commités localement ; aucun push ou publication.
