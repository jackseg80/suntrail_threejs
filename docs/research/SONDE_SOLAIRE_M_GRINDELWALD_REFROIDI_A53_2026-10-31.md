# Grindelwald A53 — cinq paires solaires refroidies réussies

Le 31 octobre 2026, la série autorisée **réussit intégralement** : cinq paires
alternées, dix passages acceptés, mêmes données physiques et résultats solaires.
L'APK entrant, les quinze préférences et le maintien éveillé USB sont restitués ;
Diagnostic et les connexions possédées sont fermés. Aucun point de restitution
n'est en attente.

## Résultat solaire

Les durées sont les médianes de trois lots de sondes par phase, en millisecondes.
La réduction compare M à A au sein de chaque paire. Les phases avant et après
le trajet sont conservées séparément ; elles ne sont pas dix observations
indépendantes. L'unité de comparaison demeure la paire, soit cinq unités.

| Paire | Ordre | A avant / après | M avant / après | Réduction avant / après |
| --- | --- | ---: | ---: | ---: |
| 1 | A/M | 76,9 / 81,7 | 10,3 / 7,3 | 86,6 % / 91,1 % |
| 2 | M/A | 70,3 / 74,9 | 9,2 / 9,4 | 86,9 % / 87,4 % |
| 3 | A/M | 82,0 / 85,3 | 13,3 / 9,9 | 83,8 % / 88,4 % |
| 4 | M/A | 75,3 / 78,2 | 8,4 / 8,6 | 88,8 % / 89,0 % |
| 5 | A/M | 74,0 / 79,5 | 14,1 / 7,5 | 80,9 % / 90,6 % |

**Les cinq paires sont favorables à M dans les deux phases.** Réduction médiane
des cinq réductions appariées : **86,6 % avant le trajet**, étendue 80,9–88,8 % ;
**89,0 % après le trajet**, étendue 87,4–91,1 %. Résumés descriptifs appariés,
sans inférence d'indépendance pour les trois lots internes ni pour les phases.

Les quatorze contrôles fonctionnels passent. Les données physiques, profils,
poses, valeurs solaires et compteurs correspondent exactement dans chaque paire
et entre les cinq paires. Terrain : 80 tuiles avant et 86 après sur tous les
passages. Les appariements et résumés sont rejoués localement depuis les dix
références brutes, avec vérification des tailles et empreintes. Dix captures
distinctes sont conservées en privé. Aucun événement `end` synthétique ni
observateur polaire ; la garde de navigation active reste imposée à chaque pas.

## Conditions et clôture

Dix pauses fixes de 60 secondes sont réalisées avant les sélections, sans boucle
d'attente pour faire disparaître une alerte. Leurs durées observées vont de
60 000,3 à 60 015,0 ms. **Les 59 relevés de statut thermique sont tous à 0**.
Cela prouve le respect de la garde de cette tentative, pas l'égalité exacte des
températures ou fréquences matérielles, ni une causalité générale de la pause.

Processus neufs à chaque passage, caches conservés : condition chaude, pas cache
froid. 1 276 commandes instrumentées sans échec, sept installations vérifiées
(six changements A/M puis APK entrant), quatre réutilisations d'APK identique
avec processus neuf. Fenêtre observée : **45 min 13 s**, restauration comprise,
sous le plafond total de 55 minutes. Les pauses sont incluses dans le budget
de mesure ; aucune prolongation ou tentative supplémentaire.

L'APK entrant est celui attendu :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Les quinze préférences sauvegardées avant installation sont réécrites une fois
sous pause attestée, avec dix secondes d'attente, puis retrouvées exactement
sur deux processus neufs, deux lectures stables chacun. Aucune réécriture après
ces preuves. Les identités des autres installations SunTrail sont préservées.
Le maintien éveillé USB passe de 0 à sa valeur temporaire puis revient exactement
à 0. Les enfants locaux et connexions possédées sont fermés.

Aucune donnée effacée, aucune modification produit, aucune activation générale
de M, publication ou push. Les trois APK PC partagés restent intacts en lecture
seule ; aucun nouvel APK complet n'est créé ou retiré sur PC. Les valeurs
personnelles, consentements et traces brutes du téléphone restent hors Git.

## Décision et suite

**La répétabilité du gain de calcul solaire de M est validée à Grindelwald sur
cet A53 dans cette condition chaude et refroidie.** M reste le candidat à
qualifier pour cette fonction. Cette série ne prouve pas une application
globalement plus fluide, un gain de FPS, mémoire, énergie ou chargement ; les
sondes sont mesurées hors mouvement. La couverture visible à 95 %, les gestes
réels, le hors ligne, le solaire pendant le mouvement et le S23 restent ouverts.

C'est une scène solaire complète sur les trois prévues : **5 paires sur les
15 prévues pour cette série A53**. Les quatre paires de l'ancienne tentative
thermique restent descriptives et ne sont pas ajoutées à cet agrégat. Les refus
antérieurs et les preuves de restitution restent immuables.

Prochaine scène proposée : **Zurich**, avec son plan déjà préparé et qualifié
pour la restitution. Nouvel accord explicite avant toute installation ou mesure.
Zermatt reste séparé. Il n'est pas nécessaire de répéter gratuitement cette
même série Grindelwald ; un changement de code, données ou hypothèses pourrait
justifier un nouveau contrôle. M demeure désactivé par défaut en attendant la
qualification restante.

Sources et plan figés au commit `532afab5`, plan SHA-256
`fc5c3e22a304597bfbe07f598550c90b25ba536487fd242b1ba8cedc8f418b90`.
Preuves privées :
`outputs/progressive-terrain/solar-cooled-qualified-local-2026-10-31/runs/cooled-a53-grindelwald-20261031-one`.
Rapport et archive compacte :
`docs/research/experiments/solar-cooled-grindelwald-a53-2026-10-31`.
