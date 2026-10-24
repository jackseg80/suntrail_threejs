# Normales — fenêtre Android de 60 secondes préparée localement

État du 24 octobre 2026. Lot local poursuivi après le pilote de lecture A53
du commit `bff25b727850dc32bccfd064834af24395ecd98d`. Aucun accès au téléphone,
installation, fichier téléphone ou code produit modifié dans ce lot.

## Résultat

La fenêtre de dessin destinée au document Android est implémentée séparément
de l'ancien banc Web. Les **23 tests unitaires passent**. Un Chromium local réel
exécute une fenêtre nominale de **60 000 ms**, avec **3 601 appels de rendu**
retournés et autant d'incréments du compteur du renderer. Le callback de fin
est observé 7,1 ms après la borne nominale ; les deux valeurs sont conservées.

L'image 640 × 480 reste identique avant/après :
`876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912`.
Cette empreinte appartient au navigateur local et ne remplace pas l'empreinte
native A53. Les ressources, la caméra et les fenêtres historiques du banc
restent stables ; les méthodes du renderer et de RAF ne sont jamais remplacées.
Le rejeu est refusé, le contexte et le navigateur possédés sont fermés.

Le terrain et ses ressources sont réutilisés après vérification des empreintes,
sans copie d'APK ni de pack. Seules les requêtes locales admises sont servies.
Les indicateurs Capacitor/Android sont **simulés après le démarrage du terrain** :
cet essai ne démontre pas une exécution Android.

## Coût et limites des contrôles

Le relevé complet reste hors des dessins, limité à 1 seconde. Il prend ici
0 ms avant et environ 0,2 ms après selon l'horloge du document ; un zéro mesuré
ne prouve pas un coût nul. La copie d'image reste hors fenêtre, sous son contrat
distinct de 10 secondes, avec son coût publié.

La garde légère reste limitée à 5 ms par contrôle : maximum observé environ
0,2 ms, cumul environ 67,4 ms sur cette exécution locale, contrôles de bord inclus.
Les durées synchrones de `render()` excluent les gardes. Ces gardes et les lectures
d'horloge restent présentes dans le déroulement de la fenêtre : leur neutralité
n'est pas acquise.

Les tests couvrent notamment les changements de caméra, propriétaire, méthodes,
horloge, visibilité, contexte, dimensions et compteur, les erreurs de dessin,
le dépassement des budgets, l'annulation et la conservation des callbacks tiers.
Une annulation déclenchée dans un dessin ne programme aucun callback supplémentaire.
Un appel tenté qui lève une exception reste distinct d'un appel retourné.

Le premier lancement local s'est arrêté avant tout dessin : le sandbox cherchait
Chromium dans un répertoire absent. Le refus est conservé. L'essai suivant utilise
le Chromium déjà installé, sans téléchargement ; aucun refus natif n'a été rejoué.

**Aucun gain candidat, FPS présenté, temps GPU, précision physique, alignement
JS/compositeur ou calibration n'est qualifié.** Les 3 601 appels ne constituent
pas un décompte de frames effectivement présentées à l'écran d'un téléphone.

## Suite nécessaire

Raccorder cette fenêtre aux ancres d'horloge et à un transport natif distinct,
avec conservation des résultats et nettoyage possédé. Le transport actuel
`OwnedClockTransport` reste inchangé et limité à une expression fixe en lecture
seule : il n'autorise ni injection ni dessin et ne transporte pas cette fenêtre.
Les tableaux de soumissions demanderont aussi un retour compatible avec les
limites de taille du futur canal, sans perte silencieuse de mesures.

Le pilote de lecture précédent avait un budget global de 60 secondes. Il ne peut
pas englober une fenêtre de 60 secondes plus préparation, images et nettoyage.
Un futur plan natif devra publier son propre budget global et être vérifié avant
un essai A53 autorisé. Aucun lanceur natif de cette nouvelle fenêtre n'est prêt.
Les accords des deux essais natifs précédents sont consommés.

Ensuite seulement : fiabilité native et coût d'observation, pont avec les frames
présentées/calibration, puis comparaison référence/candidat. Three.js reste le
moteur retenu ; ce lot ne change pas la décision sur le candidat normales.

## Vérification et conservation

Formatage et ESLint ciblés passent. La reconstruction du bundle est identique.
Les sources produit sont identiques à
`246576253c74b5b60306a1b41424551107e232d4` ; les résultats existants des 2 015 tests
produit dans 172 fichiers sont réutilisés. Aucun nouveau check produit global
vert n'est revendiqué : sept défauts historiques de formatage restent ouverts.
Les cinq espaces Git et les modifications étrangères sont contrôlés séparément.

Sources, tests, reçus, empreintes et relais :
[archive compacte](experiments/native-window60-local-2026-10-24/manifest.json).
Les sorties locales de travail sont sous
`outputs/progressive-terrain/normal-native-window60-local-2026-10-24`.
Commit local autorisé après validation ; aucun push ou publication.
