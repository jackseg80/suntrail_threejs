# A53 : réponse de présentation capturée, lecteur v1 refusé et v2 vérifié hors ligne

État vérifié le 22 octobre 2026. HEAD entrant f74acc724ee76565443d89f7f086215794a36f42.

L'A53 fournit le format attendu : période et 127 lignes, 1 516 octets reçus en
118,5997 ms, commande réussie sans erreur standard. Le contrôle v1 n'a cependant
pas passé : une ligne a un temps souhaité nul. Arrêt après cette première lecture ;
seconde lecture non lancée, aucune répétition sur téléphone. Un lecteur v2 distinct
est maintenant testé hors ligne sur la réponse conservée, sans requalifier le v1.
Ce résultat ne compare pas les moteurs ni la fluidité et ne débloque pas encore l'A/B.

## Appareil et identité constatés

Appareil ADB unique R5CT309CGAV, SM_A536B. Banc installé : versionName
5.92.2-benchmark, versionCode 920. Au début Banc était fermé et l'écran d'accueil
était actif ; pidof a retourné 1, sans résultat. Ce refus de précondition est conservé.
L'utilisateur a ensuite confirmé avoir ouvert SunTrail Banc ; aucun lancement
automatique, installation, arrêt d'application ou réglage n'a été effectué.

Après cette action utilisateur : téléphone déverrouillé et Banc repris au premier
plan, PID 5039, UID 10276. Identité recoupée dans le gestionnaire d'activité,
le paquet, /proc via run-as, la fenêtre visible et les métadonnées du compositeur.
La couche buffer visible identifiée est :

com.suntrail.threejs.benchmark/com.suntrail.threejs.benchmark.BenchActivity$_5039#21269

Son propriétaire déclaré par le compositeur est ownerPID:5039, ownerUID:10276.
Le début de vie du processus a été relevé ; l'epoch conservé décrit seulement
boot/PID/startTicks. Il ne prouve pas un document WebView, l'empreinte de l'APK
installé ou sa variante. La liste de couches seule n'a pas servi de preuve de propriété.
Les données brutes n'ont pas été relues sur téléphone après le refus de la capture.

## Résultat de l'unique lecture de présentation

Commande ciblée --latency, un seul nom de couche entre guillemets shell explicites,
aucun --latency-clear. Budget initial conservé : 16 Kio et 250 ms par lecture,
deux lectures maximum, arrêt dès la première erreur. La commande a réussi sous
budget ; le refus provient ensuite du parseur local v1.

La réponse contient : 112 lignes nulles, aucune en attente, 14 lignes satisfaisant
la règle v1 et une ligne avec les valeurs suivantes (souhaité / effectif / prêt) :

0 / 342489335211792 / 342489316914792

La période annoncée est 8 333 333 ns ; ce n'est pas une mesure de FPS applicatifs.
SHA-256 du texte brut : ea3538ff66cc80a9a519d2055e4e61aa1d9ea1ba692a79b1ad95a27dee7a83b8.

Deux problèmes de lecture purement locaux sont également conservés : le test de
fin de nom de couche ne supprimait pas le retour chariot CRLF et le premier
vérificateur traitait deux vues du dump comme deux propriétaires. Le premier a été
corrigé avant toute lecture --latency ; le second a été corrigé sur les fichiers
sauvegardés après la collecte, en isolant les paragraphes et métadonnées de couche.
Aucune de ces corrections n'a déclenché une répétition téléphone.

## Contrat v2 prospectif, vérifié seulement hors ligne

Le [code AOSP FrameTracker](https://android.googlesource.com/platform/frameworks/native/+/cb31cabec0411d3647be742d9be0605a4dcf6622/services/surfaceflinger/FrameTracker.cpp)
exporte les trois horodatages avec dumpStats ; son prédicat de présentation valide
se fonde sur un temps effectif positif et inférieur à INT64_MAX. Le temps souhaité
nul ne suffit donc pas à effacer un horodatage effectif résolu dans ce relevé.
L'API getStats suit un autre filtrage : ce lot ne prétend pas leur équivalence.

Nouveau contrat surfaceflinger-latency-actual-present-probe-v2, fichier séparé
latency_v2.py. Le v1 et son refus restent inchangés. Le v2 accepte un souhaité nul
si effectif et prêt sont strictement positifs, résolus et cohérents. Il continue
à refuser effectif/prêt nuls, valeurs négatives, incohérences, format non conforme,
erreurs de commande, dérive d'identité, de période ou dépassements de budgets.
Les entrées entièrement nulles restent vides et les sentinelles restent en attente.

Huit tests passent, dont les cas ciblés de temps souhaité manquant et de temps
effectif/prêt nul. La relecture hors ligne de l'unique réponse A53 retrouve 15 lignes
terminées et 15 instants effectifs distincts, dont un sans temps souhaité. Ce sont
les données de l'historique, pas 15 frames d'une nouvelle fenêtre chronométrée.
Aucune seconde réponse native ni test v2 sur téléphone n'est présent.

## Limites et suite

L'identité du processus et de sa couche est recoupée au moment des lectures ;
identité du document, correspondance avec le contenu WebGL, domaine d'horloge,
continuité sur 60 s, indépendance physique du canal, calibration et coût perturbateur
restent non qualifiés. Aucun FPS, quantile de session, gain de mémoire, de batterie
ou de fluidité n'en découle. La comparaison finale reste ouverte, Three.js conservé.

Suite utile : un nouveau contrôle court de deux réponses sous le contrat v2, avec
identité fraîche, sans reset/installation ni répétition au premier refus. Ne pas
rejouer capture.mjs, preflight.mjs ou active.mjs : leurs tentatives sont consommées.
Il faudra ensuite qualifier la méthode avant la comparaison A/B pertinente, sans
multiplier des fenêtres Web identiques.

## Conservation

Les dumps globaux de fenêtre/activité/compositeur contiennent du contexte sans
rapport avec Banc : ils restent seulement dans les sorties locales ignorées, avec
empreintes dans le manifeste. L'archive conserve l'extrait propriétaire ciblé,
la réponse --latency, les reçus, refus, sources exécutées, tests et relecture.
Pas d'APK, pack, clé ou binaire supplémentaire. Aucun push.

Les cinq espaces de travail, sources produit et artefacts entrants sont préservés.
Les 2 015 tests produit et TS/lint antérieurs sont réutilisés après identité vérifiée ;
sept défauts de format historiques restent ouverts. Les contrôles spécifiques du
lot ne constituent pas un check global produit vert.

Preuves : outputs/progressive-terrain/normal-presentation-latency-a53-2026-10-22/ ; archive compacte :
docs/research/experiments/presentation-latency-a53-2026-10-22/manifest.json.
