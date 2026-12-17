# Normales — fenêtre et ancres du document raccordées localement

État vérifié le 24 octobre 2026, après `e178d43ee57a7e559b8d74e2159e736ea7bc4c04`.
Lot local uniquement. Three.js reste retenu ; aucun gain global du candidat
normales n'est établi par cette étape.

## Résultat vérifié

Le nouveau canal CDP à opérations fixes raccorde le lecteur d'horloge existant
à la fenêtre de dessin de 60 secondes. Il utilise une session CDP fournie par
l'appelant. Il ne crée pas de socket, ne découvre aucun téléphone et ne modifie
pas l'ancien transport natif en lecture seule.

**24 tests passent**, dont le transfert de 10 000 échantillons, les incohérences
de blocs, les changements de document/horloge, les erreurs de rendu, le budget
global insuffisant, l'échec du journal et les refus de nettoyage. Deux essais
Chromium réels de 60 secondes passent. Le second confirme la version renforcée
qui exige le budget complet d'une étape avant de la commencer.

Résultats du second essai :

| Contrôle                               | Observation locale                                    |
| -------------------------------------- | ----------------------------------------------------- |
| Fenêtre nominale                       | 60 000 ms                                             |
| Appels de rendu retournés / compteur   | 3 602 / 3 602                                         |
| Récupération des échantillons          | 29 blocs, aucune troncature                           |
| Relevés d'horloge du document          | 4 avant, 4 après                                      |
| Enveloppes Node des huit relevés       | de 1,8374 à 5,6001 ms                                 |
| Durée de la collecte, nettoyage inclus | 60 069,052 ms                                         |
| Requêtes / réponses du canal           | 80 / 134 941 octets cumulés                           |
| Garde légère                           | maximum ~0,3 ms ; cumul ~64,5 ms                      |
| Retard observé du callback de fin      | ~0,2 ms                                               |
| Contrôles d'image hors fenêtre         | ~4,7 ms avant ; ~2,9 ms après                         |
| Nettoyage                              | module retiré, session CDP détachée, navigateur fermé |

Les deux images locales sont identiques :
`876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912`.
Les 3 602 appels de rendu ne constituent pas un décompte de frames présentées.
Les temps de lecture Chromium ne se comparent pas aux 34–40 ms du pilote A53 :
l'environnement et le transport diffèrent.

## Contrat du canal

Le lecteur existant détermine l'époque, le contexte, le loader et l'origine
temporelle. L'installation reçoit cette même époque, importe uniquement le module
d'état déjà chargé, et refuse tout module de mesure préexistant. Les appels CDP
sont limités aux expressions préparées et au contexte lié. Aucune expression
arbitraire, navigation, installation d'APK ou reprise automatique n'est proposée.

La fenêtre est exécutée une seule fois. Le résumé revient séparément des tableaux,
puis les échantillons sont lus par blocs de 128 : maximum 10 000 échantillons,
192 requêtes, 64 Kio par réponse et 2 Mio cumulés. Les index, nombres, longueurs,
époques et intervalles sont vérifiés avant d'admettre le résultat. Les données
partielles d'un refus peuvent être récupérées sans redessiner.

Les huit relevés partagent l'horloge Node monotone et l'époque du document ; les
nanosecondes Node restent des chaînes entières. Les quatre relevés finaux viennent
après récupération des blocs : cet écart reste visible dans les journaux et ne
constitue pas un alignement physique avec le compositeur.

Le budget local est de **110 secondes**, avec 3 secondes réservées au nettoyage.
Chaque étape exige son budget complet disponible ; le transfert des blocs est
limité à 12 secondes. Le nettoyage est possible après un refus du canal. Son échec
est publié et invalide le résultat ; aucune restauration ou suppression d'un
module tiers n'est tentée. Une annulation pendant un import empêche une création
tardive du runtime. Les arguments d'entrée sont validés avant l'adoption de la
session ; l'appelant reste responsable de sa session si cette validation échoue.

Les contrôles lourds et copies d'image restent hors des dessins, avec les budgets
acceptés précédemment. Le coût synchrone de `render()` exclut les gardes ; leur
neutralité dans le déroulement de la fenêtre n'est pas qualifiée.

## Ce qui reste ouvert

Android/Capacitor et les déclarations APK/PID/boot sont **simulés** dans ces essais.
Les échanges CDP, le rendu, les horloges Node et document sont réels et locaux.
Aucun ADB, téléphone, APK, réglage ou code produit modifié. L'ancien lecteur et
son transport fixe sont inchangés, comme les preuves natives antérieures.

Il manque le connecteur WebSocket possédé et le lanceur natif avec précontrôles
APK/PID/boot/premier plan, forwarding possédé et postcontrôles. Les 110 secondes
ne couvrent que la collecte sur une session CDP déjà fournie : le futur lanceur
devra publier un budget global qui inclut aussi ses précontrôles et son nettoyage
ADB. L'ancien plan natif de 60 secondes en lecture seule reste distinct, avec ses
autorisations consommées. Aucun nouveau pilote A53 exécutable n'est fourni.

Ensuite : essai natif de méthode, raccordement aux horloges Android et aux frames
présentées, contrôle du coût d'observation/calibration, puis comparaison
référence/candidat. La précision physique, la dérive, l'alignement JS/compositeur,
le temps GPU, la calibration et le gain candidat restent non qualifiés.

## Conservation

Formatage, ESLint ciblé et reconstruction identique du bundle passent. Les sources
produit sont identiques à `246576253c74b5b60306a1b41424551107e232d4` ; les résultats
des 2 015 tests produit dans 172 fichiers sont réutilisés. Les sept défauts anciens
de formatage ne sont pas déclarés corrigés. Cinq espaces Git et les modifications
étrangères sont préservés. Aucun APK ni pack copié, aucun push ou publication.

Sources, journaux, tests, empreintes et relais :
[archive compacte](experiments/native-window-anchors-local-2026-10-24/manifest.json).
Travail local : `outputs/progressive-terrain/normal-native-window-anchors-local-2026-10-24`.
