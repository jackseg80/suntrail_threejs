# Normales — contrôle local du cache résident, 12 octobre 2026

**Le contrôle des identités résidentes et du travail en attente est préparé et
validé en local pour référence et candidat. Il n'a pas été exécuté sur A53.
Aucun gain de RAM ou de fluidité n'est acquis par cette étape. Three.js reste
le moteur ; les sources produit et les APK existants sont inchangés.**

Le [pilote précédent](NORMALES_METHODE_MESURE_A53_2026-10-12.md) a admis le même
cadrage rendu, les mêmes 60 rasters visibles finaux et 100 % de couverture.
Le cache contenait toutefois 105 entrées en référence, contre 84 puis 104
en candidat. Les clés inactives et plusieurs files privées n'étaient pas exposées.
Cette préparation répond à cette limite des étapes 1/4/7 du plan mémoire/rendu.

## Ce que le nouvel observateur vérifie

- Chaque entrée du vrai cache : clé, épinglage, ordre LRU, dimensions, format et
  type des textures, relations de partage, présence des hauteurs CPU et taille
  de leurs buffers. Les normales RG/bitmap restent distinguées dans la preuve.
- Tuiles actives/en fondu, profil et origine ; clés du préchargement en attente.
- File de chargement, compteur de charges déjà lancées, file de construction
  des meshes et indicateurs privés de traitement.
- Workers : tâches, demandes en attente, requêtes dédoublonnées en vol,
  associations aux workers et nombre de workers occupés. Aucune URL ni clé
  d'accès n'est retournée.

L'assemblage de laboratoire ajoute quatre petits accès dans les modules réels.
Le bridge global existe seulement avec `mode=test`. Le produit ne reçoit aucun
export nouveau : les ajouts sont fournis par un plugin de diagnostic isolé.
Le résultat ne contient que des valeurs copiées ; aucune texture, image, tuile,
Promise ou liste de tâches n'est conservée par l'observateur.

L'observation parcourt les entrées sans appeler `getFromCache()` : cette fonction
modifierait l'ordre LRU. Aucun cache vidé, chargement forcé, texture fermée,
lecture de pixels GPU ou attente injectée dans le moteur. Limites : 512 entrées,
128 tuiles/épingles, 256 éléments par file ; dépassement rejeté sans troncature.
Le coût de l'observation doit rester sous 5 ms. Ce plafond est protégé localement
mais **son respect sur A53 reste à vérifier**.

## Admission structurelle, bornée et distincte de la mémoire

Le comparateur demande de 3 à 16 relevés monotones couvrant au moins une seconde.
Chaque relevé doit avoir des files et workers vides, des tuiles actives chargées,
aucun fondu/préchargement et un indicateur global de traitement inactif. Les
entrées, l'ordre LRU, les partages, la résidence des hauteurs CPU et le profil
doivent rester identiques pendant chaque préparation, puis entre variantes.
Le changement volontaire de format/bytes des normales n'est pas utilisé pour
refuser l'expérience ; leur présence, dimensions et partages restent comparés.

Le comparateur retourne toujours `contentMatched=false`,
`memoryComparisonAdmitted=false` et `performanceAdmitted=false`.
Les identités et dimensions ne prouvent pas l'égalité du contenu des rasters.
Les pixels des entrées inactives ne sont pas hashés ici, notamment quand leurs
hauteurs CPU ont déjà été purgées. Ces empreintes devront être qualifiées en
préparation, hors fenêtre, avant toute attribution d'un gain mémoire.

Une seconde sans changement dans les relevés ne prouve pas une immobilité
continue ni l'absence d'un futur timer. Le contrôle sera réappliqué aux bornes
des mesures ; les fenêtres réelles, leurs horloges et la présentation Android
restent des contrôles séparés. Les requêtes hors pipeline terrain, les caches
WebView/OPFS et les allocations GPU ne sont pas couverts par ce manifeste.

## Preuves locales

**32 tests passent sur chacun des deux assemblages**, référence et candidat
RG avec pool borné et gardes GPU révision 2. Les tests chargent les vrais modules
du projet avec les ajouts de diagnostic ; aucune copie simplifiée du cache ou
de la logique des workers n'est substituée.

Les cas couvrent les différences de clés inactives, LRU, hauteurs CPU,
dimensions, partage et profil ; chaque catégorie de travail en attente ;
l'évolution pendant la stabilisation ; les horloges incorrectes ; le dépassement
du budget ; les épingles orphelines ; les données manquantes et les bornes.
Les intégrations vérifient vingt observations successives sans changer le cache
ou l'éviction réelle, la file privée de meshes, la sélection réelle de voisins,
la saturation d'un worker (4 tâches lancées et 1 attente), puis son retour à zéro.
Le worker est un transport simulé pour éviter réseau/timers réels ; ses compteurs
et sa logique de répartition sont ceux du projet. Le lancement du chargement
terrain est neutralisé dans le test de sélection, dont la file réelle est lue.

Les deux assemblages passent TypeScript complet en mémoire : quatre modules
observés en référence, onze fichiers virtuels au total en candidat, zéro diagnostic.
La syntaxe, le lint des nouveaux fichiers et la conservation sémantique après
formatage sont contrôlés. Les sources et empreintes d'assemblage sont archivées.

Le premier lancement Vitest s'est arrêté avant tout test à cause d'un refus de
renommage dans le dossier temporaire du bac à sable Windows ; la preuve est
conservée. Les tests ont ensuite été exécutés hors de cette restriction. Une
première insertion inline a passé les tests ; la version finale importe le même
observateur pour conserver un typage TypeScript vérifiable, puis a été retestée.

La relecture vérifiée par SHA de l'archive du pilote A53 confirme le refus d'une
admission mémoire rétroactive. Son admission de cadrage/couverture reste acquise.
Aucun accès téléphone, installation, nouveau pack, build APK, push ou publication.
Le disque D dispose de **16,07 Gio libres** au contrôle de ce tour.

## Suite concrète

Qualifier les empreintes des ressources résidentes, y compris inactives, et les
contrôles aux bornes des fenêtres. Utiliser ce manifeste au départ 2D puis après
la transition 3D pour contrôler l'historique de préchargement ; refuser une paire
dont les entrées restent différentes, sans vider son cache pour la faire passer.
Les deux assemblages devront recevoir l'observateur dans de nouveaux APK avant
son pilote A53 ; aucune installation nouvelle n'est autorisée par ce lot local.
Les horloges, la présentation Android et la PSS restent ensuite à mesurer.

[Archive des preuves](experiments/normal-residency-local-2026-10-12/manifest.json).
