# A53 — attente préalable refusée et revue du contrat, 21 octobre 2026

**Le pilote autorisé s'arrête au contrôle d'image : 12,8 ms de travail actif
pour un plafond de 5 ms. Aucune fenêtre de rendu n'a commencé.** La connexion
est fermée et sa seule redirection supprimée. Aucun réessai ou lecture du
téléphone après le refus ; aucun APK ni réglage changé.

Base : `415522c56b13c20bdb5e2a1eae3189325b605942`. Accord direct conservé :
« Oui, lance ; l’A53 est prêt », pour le même profil référence avec la nouvelle
capture, une minute maximum et arrêt au premier refus. Un seul lancement du
collecteur scellé, terminé après environ 1,89 seconde.

## Résultat natif

Précontrôle réussi : référence attendue, A53 SM-A536B/SDK 36, utilisateur 0,
déverrouillé et Banc au premier plan. Batterie 89 %, température lue 23,5 °C.
Le PID est le même que lors de l'essai précédent : aucun démarrage froid ni
nouveau contexte GPU n'est revendiqué. Le banc est prêt avec quatre tuiles,
quatre maillages et zéro fenêtre antérieure ; le cache initial est admis.

| Élément observé                         |   Durée |
| --------------------------------------- | ------: |
| Instantané d'état                       |  1,4 ms |
| Soumission de la première clôture       |  0,2 ms |
| Sondages de cette clôture               |  1,2 ms |
| Préparation de la copie                 |  1,0 ms |
| Soumission de la lecture de pixels      |  1,1 ms |
| Nettoyage, contrôles de fin compris     |  6,6 ms |
| Cumul actif, travail JavaScript compris | 12,8 ms |

La première attente différée dure environ 19,8 ms et finit après deux sondages.
La garde active refuse ensuite avant le premier sondage de la seconde clôture.
La copie finale et le hachage ne sont pas atteints. Le nettoyage ne signale
aucune erreur, mais dépasse à lui seul 5 ms. Le journal ne sépare pas chaque
appel de ce nettoyage et ne permet pas d'attribuer ce coût à une instruction
précise.

La capture complète n'est donc pas admise. Il n'y a ni image complète validée
par cette méthode native, ni mesure de soumission de rendu, ni postcomparaison
des caches. Ne pas présenter 29,8 → 12,8 ms comme un gain de performance : les
étapes atteintes, la méthode et l'état de départ diffèrent. Ce ne sont pas deux
mesures complètes appariées du même travail.

## Origine des deux plafonds de 5 ms

La revue des contrats établit deux objets distincts :

- Le [contrat du 13 octobre](NORMALES_CAPTURE_PC_LOCAL_2026-10-13.md)
  limite la capture synchrone brute des **métadonnées** du cache et de ses
  propriétaires. Les empreintes de contenu sont hors fenêtre de performance.
  Cette limite et ses anciens refus restent conservés.
- Le [banc du 20 octobre](NORMALES_BANC_WEB_LOCAL_2026-10-20.md) puis la
  [préparation du 21 octobre](NORMALES_PREPARATION_MESURE_FLUIDITE_2026-10-21.md)
  ont ajouté un budget distinct à la **capture de l'image complète**, en plus
  du budget d'instantané d'état. C'est cette garde supplémentaire qui refuse
  les deux dernières méthodes, pas une limite mesurée du moteur de rendu.

Les instantanés de ce petit banc respectent le plafond (1,4 ms ici) ; ils ne
qualifient toutefois pas le lecteur exhaustif de métadonnées de l'application
complète. Aucune confusion de périmètre ne permet de déclarer ses anciens
tests passés.

## Décision et prochaine action locale

Cette variante est close, avec son plafond et son refus intacts. Je ne prépare
pas une troisième optimisation de la copie complète pour chercher un chiffre
inférieur à 5 ms. Il faut revoir le protocole de mesure lui-même.

La proposition suivante doit être explicite et distincte : validation visuelle
complète avant/après, avec coût intégral publié et délai borné, puis mesure des
dessins dans une fenêtre séparée où aucun contrôle lourd n'entre. Le budget
de métadonnées à 5 ms reste inchangé. La copie d'image aurait son propre
contrat hors fenêtre, sans être requalifiée sous l'ancienne garde active.
Une stabilisation d'état documentée entre contrôle d'image et chronométrage,
ainsi que la vérification du coût de l'observateur de rendu, sont nécessaires.

Ce serait un **changement de contrat du contrôle d'image** ; aucun essai ancien
ne deviendrait un succès et aucun nouveau lancement Android n'est autorisé
par ce compte rendu. La prochaine étape est de préparer et vérifier cette
proposition en local, puis de la présenter avant un nouvel essai. Le simple
fait qu'un contrôle d'image soit hors fenêtre ne prouve pas l'absence de
perturbation : la calibration et la stabilité devront être démontrées.

Le moteur Three.js reste retenu. La compatibilité fonctionnelle du candidat
sur quatre tuiles et les 2 Mio de textures estimées restent des preuves
distinctes ; aucun gain de fluidité, de mémoire totale ou d'autonomie n'est
établi par ces pilotes. Aucun nouveau code produit ni observateur dans ce lot.

Preuves : `outputs/progressive-terrain/normal-bench-prefence-a53-2026-10-21/`.
Archive : `experiments/bench-prefence-a53-2026-10-21/manifest.json`.
