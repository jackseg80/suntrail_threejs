# Présentations Android : distinguer les deux horloges avant calibration

État local vérifié le 22 octobre 2026, base `5dc585a0`.

Le raccordement prévu entre l'alignement du banc et le lecteur SurfaceFlinger
nécessite une conversion supplémentaire. Un nouveau helper local la traite sous
un modèle explicite ; **11 tests passent**. Il n'est pas encore raccordé à une
acquisition native. Aucun accès téléphone, APK ou changement produit dans ce lot.

## Écart trouvé

L'alignement `bench-clock60-v1` utilise des lectures de `/proc/uptime` pour ses
ancres `boot` et produit donc une fenêtre BOOTTIME. Le lecteur de latence Android
extrait les `actualPresentTime`. Le code AOSP consulté remplit ce champ depuis
la fence de présentation, dont le domaine est MONOTONIC. Il ne faut donc pas
comparer directement les deux séries numériques.

Sources primaires consultées le 22 octobre :

- [FrameTracker, révision AOSP 8c9cd3c5](https://android.googlesource.com/platform/frameworks/native/+/8c9cd3c537f7d4781862e2d95b32247fa5bb3d66/services/surfaceflinger/FrameTracker.cpp) : remplissage du champ et ordre des trois colonnes du dump.
- [Fence, révision AOSP f9439589](https://android.googlesource.com/platform/frameworks/native/+/f9439589f40d29b5a8e0935783f5e3508f68e413/include/ui/Fence.h) : temps de signal monotone.
- [/proc/uptime, noyau Android 0a9bbef6](https://android.googlesource.com/kernel/common/+/0a9bbef6a51199761eaa1ed5e9fcf0a3b2f04857/fs/proc/uptime.c) : lecture BOOTTIME, avec prise en compte du namespace et sortie au centième de seconde.
- [SystemClock](https://developer.android.com/reference/android/os/SystemClock) : distinction entre les horloges qui incluent la veille profonde et celles qui l'excluent.

Ces sources établissent le risque dans le montage envisagé. Elles ne constituent
pas une inspection du code Samsung installé sur l'A53. Ni la valeur du décalage,
ni sa stabilité native, ni une précision physique ne sont acquises. Un téléphone
actuellement réveillé ne suffit pas à annuler l'écart accumulé depuis son démarrage.

## Traitement local préparé

Le nouveau `domain_bridge.py` conserve l'ancien alignement intact. Il refuse un
pont absent, un autre domaine, un changement de boot ou d'horloge hôte. Le pont
proposé consiste en deux triplets avant et deux après la fenêtre complète :
BOOTTIME avant, lecture MONOTONIC bornée, BOOTTIME après. Les valeurs devront
inclure la précision d'acquisition ; aucune lecture de ce type n'a été faite ici.

Chaque triplet encadre MONOTONIC moins BOOTTIME par soustraction d'intervalles.
Le helper intersecte ces intervalles avec une variation maximale déclarée, puis
compose la fenêtre extérieure et la fenêtre intérieure existantes. Il conserve
la limite globale d'incertitude de 100 ms, un triplet de 250 ms au maximum et
une couverture de 70 s maximum. Une fenêtre intérieure vide est refusée.

La variation déclarée reste une hypothèse du modèle. Le résultat porte toujours
`nativeAlignmentQualified: false`, `physicalClockBoundsQualified: false` et
`calibrationQualified: false`. Il ne peut pas servir seul d'admission native.
Le helper ne remplace aucun lecteur ou lanceur historique et ne convertit aucun
résultat natif ancien. Il n'expose pas de commande téléphone.

Les 11 tests couvrent notamment un décalage synthétique de 30 secondes, les
identités/domaines incorrects, un saut incompatible avec la variation déclarée,
des ancres insuffisantes ou hors couverture, les limites de précision et les
entiers au-delà de la précision JavaScript. Un oracle énumère 1 089 fenêtres
possibles et vérifie les inclusions intérieure/extérieure. L'exemple synthétique
60 s déjà conservé est raccordé au nouveau helper, sans changer sa source.

## Ce que les preuves A53 permettent encore

Le pilote précédent reste réussi : 30 dessins soumis, images exactes et
24 nouveaux instants de présentation. Il ne comparait pas une fenêtre BOOTTIME
à des événements MONOTONIC pour fabriquer un débit ; ce constat de progression
n'est donc pas invalidé par l'écart découvert.

L'audit hors ligne des reçus retrouve 318,0805 ms pour la requête hôte de dessins
et 290,300000012 ms entre les marqueurs navigateur sérialisés. Leur différence,
27,780499988 ms, comprend des travaux et transports différents. Ce n'est pas
une borne physique d'erreur d'horloge. Ni FPS, ni six pertes, ni gain candidat
ne sont calculés. Les refus antérieurs restent inchangés.

## Suite concrète

Choisir puis préparer une acquisition bornée de MONOTONIC et BOOTTIME dans le
contexte A53, avec provenance, précision et identité conservées. Qualifier ce
pont et sa relation au domaine de présentation Samsung avant de le raccorder au
conducteur. Les coûts, la continuité 60 s et la calibration alternée restent
ouverts ; aucune campagne longue ne devient autorisée par ce lot local.

Sources produit et dépendances inchangées : les contrôles produit précédents
sont réutilisés, sans check global vert revendiqué. Les sept écarts de formatage
historiques restent ouverts. La première vérification locale a rencontré une
clé `completed` inexistante au sommet de `result.json` ; le vérificateur utilise
désormais `passed`. Sa version initiale et ses sorties sont conservées. Aucun
essai A53 n'a été relancé. Les cinq espaces de travail et travaux étrangers sont
contrôlés avant commit local ; aucun push.

Preuves : `outputs/progressive-terrain/normal-presentation-clock-domain-local-2026-10-22/`.
Archive compacte : `experiments/presentation-clock-domain-local-2026-10-22/manifest.json`.
