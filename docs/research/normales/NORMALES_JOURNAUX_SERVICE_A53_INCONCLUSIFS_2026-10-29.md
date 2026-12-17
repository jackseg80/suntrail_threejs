# Lecture A53 des journaux existants — 29 octobre 2026

La lecture autorisée a réussi : cinq commandes en lecture seule, 861,77 ms,
identité exacte du service `traced` identique avant et après. Elle ne permet pas
d'expliquer le rejet de la collecte. Cette piste est close, sans nouveau rendu.

## Ce qui a été observé

Les 397 octets retournés contiennent deux messages d'information :

- à 09:57:19.811, configuration de la session 6, deux sources, durée maximale
  de 70 secondes, un tampon de 8 Mio ; son nom correspond exactement à l'essai
  MAIN/LAUNCHER déjà clos ;
- à 09:58:20.560, fin de cette même session, avec zéro session annoncé alors.

Aucun message retourné ne précise l'origine du rejet global `3 → 4` observé
pendant l'essai précédent. Cela ne prouve pas l'absence d'erreur : certains
messages peuvent ne pas être produits ou ne plus être conservés. La lecture
ne constitue ni une observation continue du service ni une nouvelle vérification
de l'absence actuelle de session.

## Limites et conservation

Aucune application ouverte, aucun rendu ou session de mesure démarré, aucun
APK installé, fichier téléphone écrit ou réglage modifié. Les cinq commandes
se terminent avec succès et leurs processus locaux sont fermés. Aucun nettoyage
en attente. Un seul essai, aucun réessai ; les autorisations et résultats bruts
sont conservés uniquement sur le PC et référencés par empreinte.

Les refus des anciens essais demeurent intacts. La relecture locale des
6 015 images enregistrées reste une avancée du lecteur, pas une qualification
de vitesse ni une validation rétroactive de la collecte. Les 18 tests de ce
lecteur et du contrôle de journaux sont réutilisés par leurs empreintes.
Le produit et les cinq espaces de travail sont conservés.

## Décision de suite

Ne pas relancer le même essai de 60 secondes, ne pas prolonger la recherche
de messages absents et ne pas ignorer le compteur qui a refusé la mesure.
La prochaine étape est locale : choisir une méthode de comparaison indépendante
qui réponde au coût du candidat retenu, avec ses critères de validité et une
limite d'essais explicites, avant de proposer une nouvelle exécution A53.
Ce lot ne prépare ni n'autorise un nouveau plan natif.

L'objectif du projet reste la qualification des optimisations utiles avant
intégration ; aucune conclusion nouvelle en faveur d'un moteur, d'un candidat
ou d'une publication. Aucun push.

Preuves compactes : [manifest](experiments/existing-service-log-a53-2026-10-29/manifest.json).
Voir également la [relecture locale précédente](NORMALES_TRACE_RELECTURE_LOCALE_2026-10-29.md).
