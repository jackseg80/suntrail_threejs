# Normales compactes — préparation de la mesure, 21 octobre 2026

La méthode de chronométrage et le contrôle d'image différé passent en Chromium
local, sur les constructions référence/candidat existantes. Aucun accès au
téléphone, APK reconstruit ou fichier produit modifié. **Aucun gain de vitesse
sur A53 n'est établi par ce lot. Three.js reste retenu.**

Base : `aab7ff57910fed6cdfa3114614620accfe8e4047`. Le lot précédent a qualifié
sur A53 la reprise référence → candidat → référence, l'égalité des pixels et
la conservation logique des caches sur le profil fixe de quatre tuiles. Son
écart de 2 Mio concerne une estimation applicative des textures de tuiles,
pas la mémoire totale du téléphone.

## Méthode préparée et limites

Les APK existants savent dessiner un nombre borné d'images mais ne donnent
aucun temps de rendu. Un observateur extérieur chronomètre donc chaque appel
réel à `renderer.render`, avec deux lectures d'horloge et des tableaux
préalloués. Il conserve les durées de soumission synchrones et les intervalles
entre débuts d'appels. Ces valeurs ne mesurent ni l'exécution GPU asynchrone,
ni les présentations à l'écran, ni des images/s du produit.

Chaque passage du pilote final contrôle l'image, effectue 60 dessins de
préparation, contrôle encore l'image, mesure 120 dessins puis contrôle
l'image et les compteurs de ressources. Les deux fenêtres sont instrumentées
de la même façon. Chaque fenêtre dure au maximum dix secondes. Le pilote
refuse un document masqué, un dépassement de délai, un chargement ou une
réponse worker pendant la fenêtre. Les méthodes de rendu et de programmation
des callbacks sont restaurées exactement ; les callbacks détenus par
l'observateur sont annulés en cas d'arrêt. Un banc interrompu n'est pas réutilisé.

Le temps des appels de rendu contient le coût de l'observateur et peut
contenir une attente du pilote graphique. Ce coût n'est pas calibré sur le
rendu Android réel et ne doit pas être soustrait à l'aide d'une valeur locale
inventée. Les distributions brutes, y compris les zéros dus à la résolution
d'horloge, sont conservées. Ce pilote vérifie la méthode ; il ne décide pas
de l'adoption du candidat, ni de sa fluidité dans la carte en mouvement.

## Contrôle de l'image : refus conservé, lecture différente vérifiée

La lecture synchrone complète de 640 × 480 pixels a été refusée en local :
5,6 ms après la fenêtre référence, puis 6,4 ms au contrôle précédant la
fenêtre candidat dans un cas local indépendant. La fenêtre candidat n'a pas
été ouverte. Ces observations restent archivées ; aucune comparaison de
vitesse n'est admise depuis cet essai.

La nouvelle méthode utilise un tampon WebGL2 et une clôture GPU. L'attente de
la clôture est différée hors des fenêtres de dessin ; les mêmes 1 228 800
octets sont ensuite copiés et hachés. L'allocation, les opérations WebGL,
le travail JavaScript actif et la libération sont inclus dans un budget actif
cumulé de 5 ms, distinct de l'attente différée et du hachage. L'instantané
d'état possède aussi son propre plafond de 5 ms. Aucun découpage ne permet
d'admettre une capture active dont le cumul dépasse 5 ms.

Ce contrat décrit ce nouveau banc. Il **ne qualifie pas** l'ancien lecteur
complet de métadonnées du Diagnostic : ses refus à 5,6/5,9 ms et son contrat
historique restent clos. Le coût complet de bout en bout est conservé et
n'est pas présenté comme inférieur à 5 ms.

Une première version mesurait les appels WebGL seuls. Une seconde inclut
aussi le reste du travail actif ; ses preuves et les sources de la première
sont conservées séparément. Le pilote final emploie cette seconde version.

## Résultats locaux

- 15 contrôles de l'observateur et sept de la lecture différée passent :
  bornes, perte de visibilité, horloge, erreur de rendu, transport imprévu,
  délai, clôture GPU refusée, allocation/copie en erreur et libération des
  seuls objets détenus par le contrôle.
- Le pilote final passe référence → candidat → référence, avec 60 dessins
  préparatoires et 120 dessins mesurés par passage, soit 540 dessins au total.
  Les neuf contrôles d'image sont strictement égaux à l'empreinte locale déjà
  qualifiée ; aucun chargement, réponse ou opération lourde du banc pendant
  les fenêtres mesurées. Les méthodes originales sont restaurées.
- Sur ces neuf contrôles finaux : travail actif de capture de 1,8 à 2,8 ms,
  attente différée de 16,1 à 17,9 ms, hachage de 0,7 à 1,2 ms. Chaque passage
  complet dure environ trois secondes. Ces valeurs concernent Chromium avec
  GPU logiciel, pas l'A53 et pas la vitesse relative des normales.

Les deux constructions Web et les APK existants sont réutilisés sans copie.
Les 2 015 tests produit, les types et le lint du lot précédent sont réutilisés
après vérification de l'identité des sources ; aucun nouveau succès global
de `npm run check` n'est revendiqué. Les sept défauts de formatage étrangers
préexistants restent ouverts. Les scripts propres à ce lot sont contrôlés
séparément, et les octets exécutés avant formatage sont conservés.

## Suite bornée

Le premier essai Android utile est un **pilote de méthode sur la référence
déjà installée**, sans nouvel APK ni comparaison de vitesse entre variantes :
vérifier l'identité actuelle de SunTrail Banc, son origine/cache et le rendu,
puis les trois contrôles d'image autour des deux fenêtres de 60/120 dessins.
Une minute maximum, arrêt au premier refus, sans réessai favorable, aucun
effacement, changement de réglage ou action sur les quatre autres SunTrail.
Le contrôle d'origine avant/après reste nécessaire ; le transport et le
délai global Android devront être raccordés et vérifiés avant ce lancement.

Si ce pilote passe, préparer une comparaison alternée avec mêmes entrées,
température et caméra, en conservant les résultats bruts et le coût de
l'observateur. Si le profil fixe ne permet pas de départager les variantes,
ne pas prolonger les passages à l'aveugle : la décision doit ensuite inclure
une charge représentative de la carte et sa mémoire totale. Aucun changement
de moteur ni intégration supplémentaire des normales n'est décidé ici.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-timing-local-2026-10-21/`.
Archive : `experiments/isolated-bench-timing-local-2026-10-21/manifest.json`.
