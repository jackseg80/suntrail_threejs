# Mémoire des normales — comparaison A53 partielle, 29 octobre 2026

**Trois paires complètes sur cinq. Le candidat n'est pas prêt pour une adoption
sur la base de ces mesures : moins de mémoire au chargement, mais davantage
après les cycles de cache.** La campagne est arrêtée au premier refus ; les
cinq paires requises ne sont pas remplacées par les trois disponibles.

## Résultat observé

La référence et le candidat rendent les mêmes quatre tuiles physiques Suisse,
avec les images et les contenus de cache contrôlés. Trente relevés mémoire ont
réussi : trois paires complètes, un passage candidat supplémentaire et les deux
premiers états de la référence suivante. Les identités des processus restent
stables dans chaque passage et changent entre passages ; température normale.

Les différences suivantes sont **candidat moins référence**, en Mio de TOTAL
PSS application + processus de rendu lié. Une valeur positive signifie plus
de mémoire pour le candidat. Aucune moyenne ou médiane globale n'est calculée
sur cette campagne incomplète.

| État | Paire 1 | Paire 2 | Paire 3 |
| --- | ---: | ---: | ---: |
| Quatre tuiles chargées | -7,87 | -4,38 | -11,32 |
| Après cinq retours depuis le cache | -8,73 | -4,83 | -10,72 |
| Après cinq évictions/rechargements | +0,92 | +42,44 | +42,41 |
| Après retrait/éviction final | +4,08 | +40,12 | +44,61 |

L'excédent après les cycles vient principalement du processus de rendu lié :
environ +49 et +48 Mio après rechargement dans les paires 2 et 3, tandis que le
processus principal reste plus léger. Ces mesures ne prouvent pas une fuite :
elles peuvent aussi refléter des objets encore retenus, une libération différée
ou le comportement de l'allocateur. Le contrôle ne force pas le ramasse-miettes
et mesure des instantanés après une attente fixe de deux secondes.

Les lectures sont successives, pas simultanées ; ni SwapPss ni estimations
graphiques ne sont additionnés au PSS. Aucun pic absolu, gain FPS, autonomie,
restauration de contexte WebGL ou gain mémoire sur toute l'application acquis.

## Arrêt et restauration

Après 237,36 secondes, au quatrième couple, référence/après évictions, la lecture
du modèle dépasse son délai : commande 940, arrêt local à 5 013,48 ms. Le relevé
31 est refusé avant toute mesure mémoire. Aucun réessai de mesure n'est lancé.
Ce délai isolé ne permet pas d'attribuer la cause au téléphone, à ADB ou au moteur.

Neuf installations ont eu lieu : huit passages puis retour à l'APK entrant.
La restauration réinstalle avec succès l'APK `7bb2dd5c…` ; les reçus suivants
confirment son empreinte, l'image attendue, les caches, le même UID et la date
de première installation. Les identités des quatre autres SunTrail correspondent
à l'entrée. Aucune remise à zéro ou modification de réglage commandée.

La première suppression de la dernière redirection dépasse aussi cinq secondes
(commande 990). L'automate conserve donc `restorationPending: true` et son erreur
d'origine. Sa clôture finale obtient ensuite l'acquittement de cette suppression
(commande 991). **L'audit des reçus confirme la restauration de l'APK et la
fermeture des dix redirections créées**, sans modifier le résultat brut ni
lancer de nouvelle commande téléphone. La fin distante des commandes interrompues
n'est pas indépendamment prouvée ; leurs sous-processus locaux sont clos.

## Vérifications et décision de travail

Les 991 reçus sont contrôlés par empreinte. Les 30 collectes réussies sont
rejouées hors ligne avec leurs réponses et budgets enregistrés, sans nouvelle
qualification native issue de ce rejeu. Les 150 observations de scène sont
revalidées : profil, images, cache, générations, formats, ressources et témoins.
Le refus, les deux délais dépassés et le drapeau conservateur de restauration
restent intacts. Les sources, APK et cinq espaces Git sont préservés.

La suite utile est **locale** : examiner le cycle de vie des normales compactes,
des buffers transférés et de leur libération dans le processus de rendu, avant
de décider d'une correction ou d'un nouvel essai. Une lecture ciblée retrouve
la création d'un nouveau tableau RG dans `packTerrainNormalRG` et son utilisation
par `DataTexture`, mais ne démontre pas à elle seule une référence oubliée.
Le moteur de production reste Three.js et le candidat n'est pas intégré.
Le lecteur mémoire déjà admis n'a pas besoin d'un nouveau pilote identique.

Preuves privées locales :
`outputs/progressive-terrain/normal-memory-five-pairs-fixed-a53-2026-10-29/`.
Voir aussi les [preuves compactes](experiments/memory-five-pairs-fixed-a53-2026-10-29/manifest.json).
Aucun APK ou reçu brut privé archivé dans Git ; aucun push ou publication.
