# Normales — adaptateurs navigateur et fenêtre réelle de 60 s, 21 octobre

Les adaptateurs passent **13 tests déterministes** et **un passage réel de
60 secondes dans Chromium** sur les quatre tuiles du banc existant. Le passage
soumet 3 601 dessins, conserve les deux images exactes et refuse le lecteur
après rechargement du document. **Aucun accès A53, APK ou code produit modifié.**
Ce résultat qualifie ce raccordement local, pas une mesure de fluidité Android.

Base : `7d959d5ceb6d2d6ac5aaddadc7f26b20a5ef54a3`. Three.js est conservé.

## Périmètre séparé du conducteur

Le sidecar est chargé uniquement dans la page créée par le test local. Il
réutilise les objets scène, caméra et renderer déjà exposés par le module d'état
du banc compilé. Ni ce banc, ni ses ressources, ni son bootstrap ne sont modifiés
ou reconstruits. Dix-huit fichiers de la référence servie sont vérifiés contre
leurs empreintes historiques avant le test.

Le conducteur du lot précédent reste strictement en mode `simulation`. Aucun
mode `owned-browser-fixture` ou natif ne lui est ajouté. Les adaptateurs sont
testés séparément ; leur intégration au conducteur et une acquisition de trace
ne sont pas acquises par ce lot.

## Adaptateurs et fenêtre

`runtime.mjs` fournit une horloge légère et une fenêtre de rendu explicitement
identifiée `bench-browser-window60-v1`. Un epoch propre à la page et son
`performance.timeOrigin` empêchent de réutiliser une lecture après changement
de document. URL, visibilité, plateforme Web, objets et méthode de rendu sont
contrôlés. La fenêtre est consommée dès son premier appel.

Les dessins utilisent le véritable renderer et la scène fixe existante, dans
des callbacks RAF appartenant au sidecar. Aucun hook du renderer ou du RAF
global n'est remplacé. Les deux lectures d'horloge autour de chaque soumission
sont une instrumentation non calibrée. Les ressources, compteurs de transport,
caméra et compteur de rendu sont vérifiés aux bornes ; le seul incrément lourd
attendu à la sortie est celui du snapshot de contrôle.

La borne finale **prescrite** vaut début + 60 000 ms. Le callback de fin conserve
sa propre heure observée, avec un plafond local fixé à 1 000 ms de retard. Ces
deux heures ne sont pas confondues. Une soumission qui traverse la borne
prescrite est refusée, même si le callback de fin aurait été accepté. Le délai
propre de 62 s, la visibilité et le maximum de 10 000 dessins terminent aussi
une fenêtre invalide. Les séries partielles restent dans le refus distant.

`adapter.mjs` utilise la session CDP du navigateur appartenant au test : URL
loopback exacte, frame principale, loader et contexte par défaut unique.
Les expressions de lecture/fenêtre sont fixes et les commandes internes ne
sont pas exposées comme une évaluation libre. Avant et après une réponse
acceptée, le document est vérifié. Une destruction, un rechargement, une
réponse invalide ou un recul d'horloge rend le lecteur inutilisable ; aucun
nouveau contexte n'est sélectionné automatiquement.

Une seule horloge hôte Node encadre les reçus. Budgets : ouverture 1 s, lecture
250 ms, fenêtre 62,2 s, 64 requêtes, 512 Kio par réponse et 1 Mio cumulés.
Les tailles sont contrôlées après réception/décodage CDP ; ce n'est pas un
plafond réseau avant allocation. Les callbacks de conservation sont synchrones
et leur coût est inclus dans le contrôle au retour, sans préemption d'un appel
bloquant. Les réponses acceptées et l'état de refus sont conservés. Le texte
exact du refus après rechargement n'a pas été enregistré ; le test vérifie le
rejet et l'absence de toute nouvelle requête, sans attribuer un événement précis.

## Résultats observés

| Contrôle                                                 | Résultat local                                        |
| -------------------------------------------------------- | ----------------------------------------------------- |
| Fenêtre nominale                                         | 60 000 ms                                             |
| Fin observée depuis le début                             | 60 002,3 ms                                           |
| Requête hôte complète                                    | Environ 60 008,8 ms                                   |
| Dessins soumis et delta du compteur renderer             | 3 601 dans les deux cas                               |
| Snapshots avant/après fenêtre                            | 0,1 / 0,2 ms, plafond de 5 ms conservé                |
| Images avant/après                                       | Deux SHA-256 exacts, hors fenêtre                     |
| Coût complet des images                                  | 3,6 / 2,5 ms                                          |
| Rechargement                                             | Lecture refusée, sans requête de rebinding ni réessai |
| Erreurs de page, requêtes externes, erreurs de fermeture | Zéro observé                                          |

Image de référence Chromium :
`876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912`.
Elle reste distincte de l'empreinte native A53 ; aucune égalité entre pilotes
graphiques n'est exigée ou inventée. Le test utilise SwiftShader ; ses coûts
ne classent pas les variantes sur Android.

Les 13 tests déterministes couvrent le contrat exact, nettoyage des seuls
callbacks détenus, perte de visibilité, changement d'objet/caméra, opération
lourde imprévue, rendu traversant la fin, contexte/loader modifié, epoch et
horloge invalides, taille/nombre de réponses et conservation trop lente.
L'essai Chromium est unique, sans réessai. Les entrées et la tentative sont
enregistrées avant exécution ; le résultat brut garde les séries et réponses.

## Limites et suite

Ce lot n'acquiert pas FrameTimeline, BOOTTIME, processus Android, PSS ou
présentations indépendantes. Une soumission WebGL, une cadence RAF et un
dessin présenté à l'écran restent des faits différents. Aucun temps GPU,
gain de FPS, autonomie ou bénéfice candidat n'est déduit des 3 601 soumissions.
Bornes physiques et neutralité des contrôles demeurent inconnues.

La suite locale est le raccordement explicite au conducteur, avec un mode
navigateur séparé, sans fausses identités Android ; puis la collecte de trace
détenue et ses contrôles. Le conducteur ne doit pas accepter silencieusement
ce nouvel environnement. Une adaptation native restera distincte et non prête
tant que l'attribution, les horloges et la calibration ne sont pas qualifiées.

Les sources produit/dépendances sont inchangées : les 2 015 tests, types et lint
précédents sont réutilisés ; sept défauts historiques de formatage restent
ouverts. Les sources exécutées sont conservées, les versions formatées sont
équivalentes et l'assemblage navigateur est reconstruit pour comparaison.
Cinq espaces de travail préservés ; aucun push.

Preuves : `outputs/progressive-terrain/normal-bench-browser60-local-2026-10-21/`.
Archive compacte sans APK, pack, trace native, navigateur ou clé :
`experiments/bench-browser60-local-2026-10-21/manifest.json`.
