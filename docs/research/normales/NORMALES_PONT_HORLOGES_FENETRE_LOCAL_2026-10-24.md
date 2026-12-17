# Fenêtre et lecteur d'horloges raccordés sur une horloge Node commune

État vérifié le 24 octobre 2026, après `5d443ef77def1a5de542a50e449f5acdabde178c`.
Préparation locale uniquement : aucun téléphone, ADB, APK ou code produit modifié.
Three.js reste retenu ; aucun nouveau gain candidat.

## Résultat

Le collecteur raccorde désormais la fenêtre de dessin et le lecteur persistant
de triplets BOOT/MONO/BOOT à **une même horloge Node**. Il n'utilise pas les bornes
Python comme si elles provenaient de Node. Le client Python et les anciens
collecteurs restent inchangés ; Python intervient ici après la collecte, pour
l'analyse hors ligne uniquement.

**30 tests passent** : 22 tests Node et 8 tests Python. Un essai complet utilise
un vrai Chromium, un vrai WebSocket et une vraie JVM, pendant 60 secondes.
Les valeurs d'horloges Android, le boot et les identités Android y sont simulés.
Les onze classes compilées précédemment sont vérifiées puis réutilisées, sans
nouvelle compilation, DEX, APK, pack ou téléchargement.

| Contrôle                            | Observation locale                                   |
| ----------------------------------- | ---------------------------------------------------- |
| Fenêtre réelle / appels retournés   | 60 000 ms / 3 601                                    |
| Lectures du document                | 4 avant, 4 après                                     |
| Demandes au lecteur JVM             | 2 avant, 2 après, chacune avec deux triplets         |
| Points de synchronisation distincts | 12 : huit navigateur et quatre lecteur               |
| Enveloppes Node des demandes JVM    | 4,0161 ; 0,3557 ; 0,6087 ; 0,5709 ms                 |
| Collecte et nettoyage               | 60 695,7349 ms                                       |
| Arrêt du lecteur                    | commande Q acquittée, enfant local sorti avec code 0 |
| Nettoyage graphique / CDP           | module retiré, session détachée et socket fermé      |
| Image avant/après                   | identique à la référence Chromium locale             |

Un seul premier triplet par réponse alimente une ancre ; les deux triplets bruts
sont conservés. Ils ne deviennent pas deux demandes indépendantes. Les points
finaux sont pris immédiatement après le retour de la fenêtre, avant le transfert
des blocs de résultats. Le lecteur est arrêté avant ce transfert, puis le contrôle
d'image final intervient hors des dessins.

## Contrats conservés

Le nouveau client Node reçoit un enfant local explicitement fourni : il ne lance
ni ADB ni Java lui-même. Il vérifie le protocole du lecteur, nonce/boot/PID déclaré,
SDK/UID déclarés, séquences, deux triplets et monotonie. Les nanosecondes restent
des chaînes entières, y compris au-delà de la précision entière JavaScript.
Les réponses sont ASCII, limitées à 4 Kio et canoniques ; champs JSON dupliqués,
sorties supplémentaires, stderr, identité modifiée ou délai dépassé sont refusés.

Le démarrage est séparé des relevés, chacun reste limité à 250 ms, conservation
incluse. Huit demandes au maximum, aucun redémarrage ni nouvel échantillon après
refus. L'arrêt exige son acquittement puis la sortie propre de l'enfant. Après
échec, tuer un éventuel enfant ADB du PC ne prouverait pas l'arrêt d'un lecteur
Android distant ; un futur conducteur natif devra le vérifier séparément.

La durée locale du lecteur est limitée à 75 secondes. Son démarrage suit le
contrôle d'image initial. Les budgets complets des ancres, de la fenêtre et de
l'arrêt doivent rester disponibles avant de dessiner. Cette garde hôte ne prouve
pas une borne physique à travers suspension système ou blocage du runtime Android.
Un échec du lecteur invalide la collecte et déclenche l'annulation du document.

## Analyse conditionnelle et cas numérique corrigé

L'ancien helper d'alignement est conservé. Une nouvelle variante explicite
`bench-clock60-native-js-v2` reçoit le contrat de fenêtre JS réellement exécuté.
Elle conserve les calculs d'intervalles, les contrôles d'identité, les 250 ms par
ancre, les 70 secondes de couverture, les limites de précision/dérive et les
100 ms maximum d'incertitude.

La première analyse conservée refuse les marqueurs JSON : leur soustraction
décimale dépasse infimement 60 000 ms, alors que leur soustraction IEEE-754 vaut
exactement 60 000 ms et que la borne finale est exactement le résultat JS de
`startMs + 60000`. La variante contrôle ces deux propriétés et borne l'écart de
représentation par la somme des ULP, qui doit aussi tenir dans la précision
explicitement déclarée. **Aucun marqueur n'est arrondi, réécrit ou raccourci.**
Une durée réellement différente ou une autre origine de contrat reste refusée.
Les champs diagnostiques de représentation ne sont pas une précision physique.

L'exemple utilise les hypothèses **non mesurées** de 1 µs par horloge et 100 ppm
de dérive relative. Il produit un intervalle conditionnel d'incertitude d'environ
26,4 ms, sous 100 ms. Cela ne qualifie ni ces hypothèses ni les horloges A53.
La revue AST vérifie que les fonctions de bornes et les calculs d'intervalles
du helper antérieur restent identiques. Les tests couvrent aussi données anciennes
réutilisées après fenêtre, autre horloge hôte, mauvais PID/boot/nonce, mauvaise
séquence et précision ou domaine manquant.

L'audit de l'essai A53 réussi précédent confirme qu'il ne contient pas ces quatre
paquets natifs simultanés. Il reste réussi dans son périmètre ; il ne devient pas
une preuve du nouvel alignement. Aucun relevé Android ancien n'est réutilisé comme
ancre fraîche. L'analyse initiale refusée et l'échec intermédiaire de test sur
des champs diagnostiques manquants sont conservés, avec leurs corrections.

## Limites et suite

L'admission native, la précision physique, le domaine du compositeur Samsung,
la neutralité de l'observation, la calibration et le gain candidat restent faux
ou inconnus. Aucun FPS présenté n'est calculé depuis les 3 601 appels. Les valeurs
JVM ne sont pas des mesures Android, malgré les noms d'API du protocole simulé.

Il reste à raccorder le collecteur de présentations et ses preuves de domaine,
identité et couverture, puis à préparer un nouveau conducteur natif commun avec
propriété du lecteur distant, budgets et nettoyage. Aucun lanceur téléphone pour
ce nouveau montage n'est fourni. L'ancien plan A53 interdit le lecteur natif et
ses autorisations sont consommées : il ne sera pas élargi silencieusement.
La suite peut donc encore se préparer en local avant un essai natif distinct.

Sources produit identiques à `246576253c74b5b60306a1b41424551107e232d4` : résultats
des 2 015 tests dans 172 fichiers réutilisés, sept défauts historiques de formatage
toujours ouverts. Formatage/ESLint ciblés et analyse Python passent. Les cinq
espaces Git et modifications étrangères sont préservés. Aucun push ou publication.

[Archive compacte des sources, journaux et hypothèses](experiments/native-clock-window-bridge-local-2026-10-24/manifest.json).
Travail : `outputs/progressive-terrain/normal-native-clock-window-bridge-local-2026-10-24`.
