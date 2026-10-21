# Normales — conducteur navigateur intégré, 21 octobre 2026

Le conducteur Web relie maintenant les adaptateurs déjà vérifiés : ouverture,
images hors fenêtre, quatre ancres navigateur, rendu de 60 s, vérification finale
du contexte et fermeture de sa connexion. **14 tests et un passage réel dans
Chromium passent. Aucun accès A53, APK ou code produit modifié.** Ce résultat
qualifie l'enchaînement Web local ; aucune performance Android n'est admise.

Base : `3df5cc3746de37615a2c0b12cc6056d329176572`. Three.js est conservé.

## Contrat Web distinct

Le nouveau `session.mjs` sélectionne explicitement le contrat
`owned-browser-session60-v1` et l'environnement `owned-browser-fixture`.
Son identité comporte URL, epoch, origine temporelle et empreinte visuelle ;
les champs PID/UID/package/boot Android sont refusés au lieu d'être simulés.
Frame, loader et contexte par défaut unique sont conservés séparément.

L'ancien conducteur simulé du 21 octobre reste inchangé et n'accepte toujours
aucun mode natif. Le champ hérité `coordinatorModeUnchanged: simulation` du plan
concerne cet ancien conducteur ; `coordinatorIntegrated: true` et le nouveau
contrat décrivent le raccordement Web réalisé ici. Le bundle navigateur et les
18 fichiers du terrain de référence sont réutilisés sans copie ni reconstruction.

Une seule horloge hôte, celle de l'adaptateur CDP, encadre toute la session.
Les quatre ancres sont uniquement des lectures de `performance.now`, deux avant
et deux après la fenêtre. Une cinquième lecture vérifie encore le même contexte
après le contrôle visuel final. **Aucune ancre BOOTTIME ou correspondance avec
une trace Android n'est fabriquée.**

Séquence : ouverture → image avant → deux ancres → fenêtre de 60 s → deux
ancres → image après → lecture finale de contexte → fermeture détenue.
Une image invalide, un changement de contexte ou un compteur incohérent arrête
avant l'étape suivante, avec conservation des faits déjà obtenus.

## Budgets et contrôle des réponses

Le budget partagé est de 90 s, dont 2 s réservées à la fermeture de la connexion
déclarée détenue. Plafonds de phase : ouverture 1 s, contrôle d'image 10 s,
lecture d'horloge complète 250 ms et fenêtre 62,2 s. Les coûts de copie et du
callback de conservation sont contrôlés au retour, sans nouveau délai complet
accordé à chaque étape. Les plafonds ne peuvent être augmentés par l'appelant.

Le conducteur vérifie les reçus sur cette seule horloge, les epochs, l'ordre
des échantillons et les ancres après la fin observée. Chaque intervalle de
soumission doit être fini, ordonné et contenu dans les 60 s prescrites.
Nombre de dessins, taille des séries, compteur renderer, propriétaires et
indicateurs d'admission sont contrôlés. Une revendication native/GPU/présentation
déjà acquise est refusée.

Une instance est consommée à son premier appel. Les erreurs primaire, fermeture
et conservation restent distinctes. Seule la connexion fournie comme détenue
est fermée ; le conducteur ne recherche, n'installe ni n'arrête d'application.
Un délai dépassé ne prouve pas l'annulation du travail distant. La fermeture
du contexte et du navigateur appartenant au test relève ensuite du harness.

## Résultats du passage unique

Environnement observé : Chromium `151.0.7922.34`, SwiftShader, Node `v22.22.3`.
Les versions sont celles du passage présent, sans attribution rétroactive aux
anciens essais.

| Contrôle                                       | Observation                                      |
| ---------------------------------------------- | ------------------------------------------------ |
| Fenêtre prescrite                              | 60 000 ms                                        |
| Dessins soumis / delta renderer                | 3 601 / 3 601                                    |
| Retard du callback de fin                      | 2,8 ms, conservé distinct de la borne prescrite  |
| Temps hôte avant dernière conservation         | Environ 60 043,8 ms                              |
| Lectures complètes d'horloge                   | 2,60 / 1,42 / 2,72 / 2,26 / 1,78 ms              |
| Snapshots aux bornes du rendu                  | Environ 0,1 / 0,1 ms, sous le plafond de 5 ms    |
| Images avant/après                             | Deux images exactes, coûts complets 3,6 / 2,8 ms |
| Ancres                                         | Quatre navigateur ; zéro BOOTTIME                |
| Contexte et fermeture                          | Même liaison contrôlée ; fermeture acquittée     |
| Erreurs de page/fermeture et requêtes externes | Zéro observé                                     |

Empreinte commune des images Chromium :
`876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912`.
Les séries brutes restent disponibles ; aucun débit affiché à l'écran ou temps
GPU n'est déduit des 3 601 appels de rendu.

Les 14 tests couvrent notamment : contrat sans identité Android, reçus incohérents,
retour d'horloge, conservation trop lente, dessins malformés ou traversant la fin,
contexte changé, budget global, panne de stockage, fermeture en erreur, callback
qui ne répond pas et absence de rejeu. Le test réel est unique ; il vérifie
l'intégration nouvelle et ne constitue pas une répétition statistique du précédent.

Le journal des étapes contient des empreintes et tailles ; les valeurs brutes
correspondantes restent dans le résultat final, dont la cohérence est vérifiée.
Ce journal est d'abord en mémoire puis enregistré avec le résultat. Il ne fournit
pas une garantie de conservation après arrêt brutal du processus. Le callback
synchrone n'est pas préemptible s'il bloque ; les délais sont contrôlés au retour.

## Ce qui reste ouvert

Le conducteur Web est raccordé et clos localement. La prochaine pièce utile est
la capture de trace détenue, avec preuve de son origine, arrêt/transfert bornés,
et refus des pertes. Elle doit garder sa nature Web distincte de FrameTimeline
Android. Ce lot n'a capturé aucune trace, présentation indépendante ou mémoire.

La qualification physique des horloges, la neutralité des contrôles et la
calibration A/B restent nécessaires avant comparaison du candidat. Aucune mesure
A53, PSS total, gain de fluidité, GPU ou autonomie. Les valeurs du navigateur
logiciel ne permettent pas de choisir une représentation sur téléphone.

Sources produit/dépendances inchangées : les 2 015 tests, types et lint précédents
sont réutilisés après contrôle d'identité ; sept défauts historiques de formatage
restent ouverts. Sources exécutées préservées, nouveaux modules vérifiés par
syntaxe/ESLint/formatage à code exécutable équivalent. Cinq espaces conservés ;
aucun push ni copie de gros artefact.

Preuves : `outputs/progressive-terrain/normal-bench-web-session60-local-2026-10-21/`.
Archive compacte sans APK, pack, trace native, navigateur ou clé :
`experiments/bench-web-session60-local-2026-10-21/manifest.json`.
