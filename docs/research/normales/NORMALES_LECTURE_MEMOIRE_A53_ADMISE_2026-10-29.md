# Mémoire Banc — lecture admise sur A53, 29 octobre 2026

Le contrôle de compatibilité mémoire passe sur la référence Banc installée :
22 commandes,3,56 secondes,42 041 octets de réponses. Le processus principal
et son renderer WebView sont attribués à Banc et restent identiques avant/après
les relevés. Cette étape du lecteur est close ; aucune comparaison du candidat
ou amélioration mémoire n'est encore établie.

## Vérifications natives

L'A53 est le modèle attendu, SDK36/utilisateur0, réveillé et déverrouillé à
l'entrée. La lecture compacte d'alimentation passe avec2502 octets transportés,
1827 octets binaires : système prêt, démarrage terminé, état éveillé stable.
Le blocage sur le rapport texte volumineux ne se reproduit pas.

L'APK correspond avant et après à la référence connue :
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
La commande MAIN/LAUNCHER réussit en reprise **HOT** : Android ramène la tâche
existante au premier plan. Ce n'est pas un démarrage à froid ni une vérification
indépendante du terrain affiché après le contrôle.

- Banc : PID31123, UID10276, même démarrage de processus avant/après.
- Renderer lié exclusivement à Banc : PID31155, UID99403, même démarrage et boot.
- Liaisons de services identiques avant/après ; température de service0 aux
  deux lectures, aucune alerte.

L'audit rejoue hors ligne les validateurs sur les22 réponses natives conservées,
en vérifiant arguments, hashes, bornes, fichiers, format mémoire et identités.
Ce rejeu n'exécute aucun ADB et ne constitue pas un second essai téléphone.

## Instantané descriptif, sans conclusion de gain

| Rapport sélectionné | PSS relevé |
| --- | ---: |
| Processus Banc |119869 Kio |
| Renderer WebView attribué |43602 Kio |
| Somme de ces deux rapports |163471 Kio, soit159,64 Mio |

Les rapports mentionnent séparément58071 Kio de SwapPss cumulés, non ajoutés
au PSS. Les estimations de textures ne sont pas additionnées à ces valeurs.
Ce sont deux rapports successifs :216,57 et169,38 ms de coût de commande,
dans un intervalle total de386,58 ms. La somme n'est pas une lecture simultanée.

Ce relevé chaud ne qualifie ni l'ensemble de la mémoire Android/GPU, ni un pic,
la rétention après cinq cycles ou l'égalité actuelle des images/caches entre
variantes. Aucun résultat du candidat n'a été mesuré. Aucun FPS ou gain d'énergie
n'est déduit. Les anciens refus de traces et de l'essai mémoire v1 sont conservés.

## État final et suite

Toutes les commandes et leurs processus locaux sont fermés. La terminaison
distante de chaque commande n'est pas vérifiée indépendamment ; aucune session
de mesure persistante ou redirection n'a été créée. Banc n'est pas arrêté.
Aucun APK installé, dessin commandé, trace, remise à zéro, réglage ou fichier
téléphone commandé écrit. Son ouverture normale peut initialiser ses caches ;
une intégrité globale octet par octet des données n'est pas revendiquée.

La prochaine étape est locale : préparer les phases comparatives de mémoire
référence/candidat, avec mêmes images/contenus/caches, lectures à phases identiques,
répétitions alternées, rétention après cinq cycles et retour à l'APK de référence.
Réutiliser cette acquisition admise tant que ses sources et hypothèses restent
valides. Il n'y a pas lieu de refaire un pilote identique d'admission du lecteur.
Le nouveau protocole comparatif et son autorisation restent à préparer.

Les29 tests locaux sont réutilisés par empreinte. Produit et cinq espaces Git
préservés, aucun push ou publication. Preuves compactes :
[manifest](experiments/memory-power-proto-a53-2026-10-29/manifest.json).
