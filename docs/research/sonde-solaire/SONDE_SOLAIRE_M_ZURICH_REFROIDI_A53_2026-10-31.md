# Zurich A53 — cinq paires solaires refroidies réussies

Le 31 octobre 2026, la série Zurich autorisée **réussit intégralement** : cinq
paires alternées, dix passages acceptés, mêmes données physiques et résultats
solaires. L'APK entrant, les quinze préférences et le maintien éveillé USB sont
restitués ; Diagnostic et les connexions possédées sont fermés. Aucun point de
restitution n'est en attente. Zermatt n'a pas été lancé.

## Résultats solaires appariés

Durées en millisecondes, médianes de trois lots de sondes par phase. Chaque
réduction compare M à A dans la même paire. Les deux phases restent séparées ;
les lots internes et les phases ne sont pas des paires supplémentaires. Aucune
indépendance statistique entre les cinq paires n'est démontrée.

| Paire | Ordre | A avant / après | M avant / après | Réduction avant / après |
| --- | --- | ---: | ---: | ---: |
| 1 | A/M | 87,4 / 88,9 | 10,5 / 11,0 | 88,0 % / 87,6 % |
| 2 | M/A | 82,9 / 82,0 | 9,9 / 8,2 | 88,1 % / 90,0 % |
| 3 | A/M | 82,7 / 81,9 | 8,4 / 7,9 | 89,8 % / 90,4 % |
| 4 | M/A | 79,3 / 79,3 | 10,5 / 8,0 | 86,8 % / 89,9 % |
| 5 | A/M | 80,9 / 80,6 | 12,7 / 9,0 | 84,3 % / 88,8 % |

**Les cinq paires sont favorables à M dans les deux phases.** Réduction médiane
des cinq réductions appariées : **88,0 % avant le trajet**, étendue 84,3–89,8 % ;
**89,9 % après le trajet**, étendue 87,6–90,4 %. Ce sont des résumés descriptifs,
sans prétention d'inférence générale ni de gain de FPS.

Les quatorze contrôles fonctionnels passent. Les données physiques, profils,
poses, valeurs solaires et compteurs correspondent exactement au sein des
paires et entre les cinq paires de Zurich. Terrain : **81 tuiles avant et 81
après** sur les dix passages. Cela ne prouve pas la couverture visible à 95 %.
Les dix références brutes sont contrôlées par taille et empreinte, puis les
appariements et résumés sont rejoués localement. Dix captures distinctes sont
conservées en privé. Garde de navigation active à chaque pas, aucun observateur
polaire ou événement `end` synthétique.

## Conditions et restitution

Dix pauses fixes de 60 secondes, application arrêtée avant les sélections, sans
boucle d'attente d'un retour thermique favorable. Durées observées : 60 001,5 à
60 016,9 ms. **Les 59 relevés de statut thermique sont tous à 0** ; cela ne prouve
pas une température ou une fréquence matérielle exactement constante.

Processus neufs, caches conservés : condition chaude, pas cache froid. 1 276
commandes instrumentées sans échec, sept installations vérifiées (six changements
A/M puis APK entrant), quatre réutilisations d'APK identique avec processus neuf.
Fenêtre observée : **45 min 01 s**, restauration comprise, sous le plafond de
55 minutes. Aucun passage remplacé et aucune prolongation.

L'APK entrant est exactement celui attendu :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Les quinze valeurs sauvegardées avant installation sont réécrites une fois sous
pause acquittée et attestée, avec attente de dix secondes. Deux processus neufs
les retrouvent exactement, chacun sur deux lectures stables, sans réécriture de
preuve. Le maintien éveillé USB revient à sa valeur initiale **0**. Les identités
des autres SunTrail sont préservées ; enfants locaux et connexions possédées sont
fermés. Ce contrôle n'est pas une sauvegarde complète des données utilisateur.

Aucune donnée effacée, aucun nouvel APK complet créé ou retiré sur PC : les trois
entrées partagées restent intactes en lecture seule. Aucune modification produit,
activation générale de M, publication ou push. Les snapshots personnels,
consentements réels et traces brutes du téléphone restent hors Git.

## Décision et place dans le plan

**La répétabilité du gain de calcul solaire de M est validée à Zurich sur cet A53
dans cette condition chaude et refroidie.** C'est la deuxième scène complète de
la série solaire prévue : **10 paires sur les 15 prévues**, réparties entre deux
scènes et sans agrégat mélangeant les scènes.

| Scène A53 | Paires complètes | Réduction médiane avant / après |
| --- | ---: | ---: |
| Grindelwald | 5 | 86,6 % / 89,0 % |
| Zurich | 5 | 88,0 % / 89,9 % |
| Zermatt | 0 | Non mesuré |

Les anciennes quatre paires de la tentative thermique et les refus antérieurs
restent conservés séparément, sans les ajouter aux statistiques actuelles.
La qualification générale demeure ouverte : cadence/FPS, mémoire attribuée,
couverture visible à 95 %, gestes, hors ligne, solaire pendant le mouvement et
confirmation S23 ne sont pas prouvés par ces sondes hors mouvement. M demeure
désactivé par défaut.

Prochaine scène proposée : **Zermatt**, avec son plan préparé et le même protocole
de restitution qualifié. Nouvel accord explicite avant toute installation ou
mesure ; l'accord Zurich est consommé. Pas de répétition gratuite de cette série
Zurich achevée tant que code, données et hypothèses restent inchangés.

Plan figé SHA-256 :
`aae1151c8efacd9418886448c2640b9131e1d0319cb9bb8e3d65b904db5c567e`.
Preuves privées :
`outputs/progressive-terrain/solar-cooled-qualified-local-2026-10-31/runs/cooled-a53-zurich-20261031-one`.
Rapport et archive compacte :
`docs/research/experiments/solar-cooled-zurich-a53-2026-10-31`.
