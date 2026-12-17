# Normales — préparation locale des horloges et du PSS, 16 octobre 2026

**Les lecteurs injectables et le contrôle de plateau sont prêts pour une intégration
locale. Ils ne qualifient encore ni les horloges physiques, ni l'attribution complète
de la mémoire, ni le coût de la mesure sur A53.** Base `34829a2c`.

Le [protocole d'admission](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md)
et le [comptage des présentations](NORMALES_ANALYSE_PRESENTATIONS_LOCALE_2026-10-16.md)
restent inchangés. Aucun accès au téléphone, APK, build ou code produit dans ce lot.

## Préparation réalisée

`collectors.py` ne lance aucun processus et ne contient aucun accès ADB. Il reçoit
des fonctions de lecture, d'horloge hôte, d'attente et d'enregistrement. Les essais
de ce lot utilisent uniquement des fonctions synthétiques et des fichiers archivés.
L'environnement d'un futur lecteur fourni par l'appelant reste inconnu du helper ;
son résultat ne prétend pas avoir vérifié cet environnement.

Le collecteur d'ancres prend deux lectures navigateur et deux lectures BOOTTIME
avant, puis après la fenêtre. Chaque lecture garde son encadrement hôte. Une durée
supérieure à 250 ms, un retour d'horloge, une identité de document/boot différente,
un domaine incorrect ou un format d'uptime ambigu provoquent un arrêt. Une lecture
échouée garde son début connu, sans inventer une fin ou une durée nulle.

Les huit ancres sont raccordées au vrai helper `alignment.align`, dont l'empreinte
est vérifiée avant import. Les identités doivent correspondre aux marqueurs.
L'alignement reste conditionnel aux bornes fournies ; **2 ms/100 ppm ne deviennent
pas des caractéristiques mesurées du téléphone**. Sa limite actuelle de 35 s est
conservée ; une fenêtre de 60 s reste refusée.

La préparation PSS fournit :

- un lecteur strict de `TOTAL PSS`, avec identité PID/nom dans l'en-tête et accord
  avec la ligne `TOTAL` lorsqu'elle existe ; RSS, swap, texte absent, doublon ou
  total contradictoire ne sont pas pris pour du PSS ;
- un ensemble déclaré de processus, avec un principal Diagnostic et au moins un
  renderer, PID/UID/nom/instant de création stables avant et après chaque tour ;
- des lectures séquentielles à cadence cible de 1 s, avec durées réelles, textes
  bruts envoyés au callback de conservation et empreintes dans les métadonnées ;
- au moins six tours couvrant cinq secondes entre leurs débuts ; étendue ≤1 % de
  la médiane positive, calculée exactement sur la somme **et chaque processus** ;
- arrêt après 60 s/60 tours si aucun plateau n'est trouvé, au premier changement
  de processus ou à la première erreur ; tours terminés et tour partiel conservés.

Le contrôle par processus évite qu'une hausse et une baisse se compensent dans
une somme stable. Un processus n'est jamais compté deux fois.

## Bornes et limites explicites

La préparation fixe aussi deux gardes locales : début de tour au plus 100 ms après
sa date cible, fin avant la date cible suivante. Ce sont des choix de préparation,
**pas une calibration acquise sur A53**. Il n'y a pas de rattrapage en rafale après
un tour trop lent. Les métadonnées et le callback d'enregistrement sont inclus
dans le temps écoulé contrôlé. Maximum : 16 processus et 64 Kio par texte meminfo.

Les callbacks synchrones doivent imposer leur propre délai d'entrée/sortie :
le helper vérifie le temps au retour, mais ne peut pas interrompre une fonction
qui ne rend jamais la main. Le futur adaptateur réel devra donc borner ses appels
et assurer la persistance des événements bruts. Aucun tel adaptateur n'est exécuté
ou qualifié ici.

L'ensemble déclaré ne prouve pas le rattachement réel des renderers à l'application.
Les services de liaison, processus partagés et ressources GPU/compositeur restent
à contrôler. La somme est celle des **processus sélectionnés**, pas un total mémoire
complet de SunTrail. Les dates de création empêchent une simple réutilisation de PID
de passer inaperçue dans les instantanés fournis.

Les relevés sont séquentiels. Leur maximum est un maximum échantillonné ; ni pic
continu garanti, ni rétention après cinq cycles. Le plateau n'atteste pas un retour
au niveau sans préparation. Aucun GC forcé, purge ou arrêt d'application n'est ajouté.
Attribution indépendante, neutralité de préparation, coût d'échantillonnage et
comparaison mémoire restent tous non qualifiés.

## Preuves locales

**16 tests Python passent** : ancres raccordées au vrai alignement, limites et
identités invalides refusées, lecture échouée conservée, copies protégeant les
preuves contre une mutation par l'appelant ; parsing PSS, réutilisation de PID,
plateau exact au seuil de 1 %, changements compensés, échéances et erreurs refusés.
Les dépassements de délai arrêtent les lectures suivantes dès leur détection.

Un passage local conserve une série synthétique de six tours et huit ancres.
Le nouveau parser relit aussi **quatre textes meminfo archivés** et retrouve les
sommes déjà enregistrées : 1 164 244 et 1 156 030 Kio. C'est une compatibilité de
lecture, sans réanalyse de plateau ou réhabilitation d'une campagne historique.

La suite produit passe : **2 015 tests / 172 fichiers**, TypeScript passe.
Le contrôle global reste bloqué sur les mêmes sept fichiers non formatés ;
la preuve ESLint déjà acquise est réutilisée après vérification des sources inchangées.
Les cinq espaces de travail et les anciennes preuves sont préservés.
Les [sources et résultats sont archivés](experiments/normal-clock-pss-local-2026-10-16/manifest.json).

## État et suite

Cette préparation locale est close. Elle ne justifie pas un nouvel APK : le dernier
manifeste A53 à 5,6 ms reste refusé sous le plafond de 5 ms. Restent l'adaptateur réel
avec délais et conservation, le raccordement au futur conducteur, puis les preuves
physiques et la calibration prévues avant toute comparaison du candidat.
