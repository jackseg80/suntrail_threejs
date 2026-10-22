# Lecteur local des historiques de présentation Android

État vérifié le 22 octobre 2026, HEAD entrant a82d40ef2e678c5e52ba7e2e2ce8e1e18d136c92.

Le lecteur hors ligne est prêt pour un contrôle de compatibilité court sur A53.
Aucun accès téléphone, commande ADB, installation, collecte de trace ou passage de
60 secondes n'a été exécuté dans ce lot. Les six tests et leurs sous-cas passent.
Trois refus synthétiques supplémentaires sont conservés sans réessai.
Three.js reste retenu ; le candidat n'est pas encore qualifié en vitesse/mémoire.

## Ce qui est préparé

Contrat distinct surfaceflinger-latency-format-probe-v1. Le lecteur attend les
réponses brutes d'une lecture ciblée de l'historique SurfaceFlinger. Il ne lance
aucun outil, ne sélectionne pas automatiquement une couche, n'efface pas les
statistiques et ne contient aucun transport téléphone.

La commande de consultation et celle d'effacement sont distinctes dans le
[source AOSP de SurfaceFlinger](https://android.googlesource.com/platform/frameworks/native/+/refs/heads/android13-release/services/surfaceflinger/SurfaceFlinger.cpp).
Le relevé ciblé commence par une période de rafraîchissement, puis délègue à la
couche dont le nom correspond exactement ; l'absence de correspondance peut donc
laisser seulement l'en-tête. Une liste de noms ne prouve pas le propriétaire PID/UID.

Le [format FrameTracker](https://android.googlesource.com/platform/frameworks/native/+/cb31cabec0411d3647be742d9be0605a4dcf6622/services/surfaceflinger/FrameTracker.cpp)
place les trois champs dans l'ordre : présentation souhaitée, présentation effective,
image prête. Les entrées encore en attente peuvent contenir INT64_MAX. La boucle
exporte la taille du tampon moins une entrée ; la taille 128 est documentée dans
[l'en-tête AOSP](https://android.googlesource.com/platform/frameworks/native/+/dc3d6af97d521678981c773ad9f4e1da088d7870/services/surfaceflinger/FrameTracker.h).
Ces références expliquent le profil de 127 lignes accepté. Elles ne prouvent pas
que le firmware Samsung présent le fournit ni qu'il existe une couche exploitable.

Le parseur refuse un relevé hors profil, vide, trop volumineux, non ASCII,
mal formé ou incohérent. Il distingue entrées nulles, en attente et terminées ;
il compte séparément les horodatages effectifs uniques, sans compter deux fois
un même instant partagé. Il ne remplace pas une entrée invalide par zéro.

Le contrôle de deux réponses exige même identité déclarée Banc/couche/processus/
démarrage/document, même horloge hôte et période de rafraîchissement. Limites :
16 Kio par réponse, 250 ms par lecture complète et au plus une seconde entre
les fins des deux lectures. Une réponse en erreur, stderr non vide, empreinte
incorrecte, changement d'identité ou absence de ligne terminée commune refuse le
contrôle. Les valeurs de PID/UID/boot/epoch sont des déclarations d'entrée ; ce
lecteur ne les transforme jamais en identités matériellement vérifiées.

## Résultats et limites

Exemple entièrement synthétique : deux relevés, trois instants effectifs uniques,
une ligne terminée partagée et un nouvel instant dans le second relevé. Ce sont
des valeurs construites, pas des résultats A53. Un historique identique peut être
analysé mais signale zéro nouvel instant ; il ne prouve pas un écran fluide.

Six tests couvrent format/colonnes, entrées vides/en attente, doublons d'instant,
12 charges invalides, cas valide, absence de progression, 13 défauts de reçus et
six défauts d'identité. Le scénario conservé produit aussi trois refus : erreur
sur stderr, changement d'epoch et lecture au-delà du budget.

Le petit historique circulaire ne couvre pas à lui seul une session de 60 secondes.
Même une ligne commune ne prouve pas l'absence de reset, de perte ou de trou entre
lectures. Aucune continuité complète, cadence FPS ou quantile de session n'est
calculé. L'horloge Android de ces valeurs reste non qualifiée ; aucune conversion
vers performance.now ou BOOTTIME n'est effectuée. Les données ne contiennent ni
jeton d'image ni preuve de contenu WebGL permettant un raccordement exact aux
frames de la trace.

Ce canal peut fournir un relevé distinct de la collecte de trace, avec et sans
trace, mais il partage le compositeur sous-jacent. Son indépendance physique,
son coût perturbateur, le lien avec le terrain et sa disponibilité Samsung restent
à établir. Tous les indicateurs de qualification native, d'indépendance,
de calibration et de performance restent faux. Ce lot ne débloque pas l'A/B.

## Prochaine action concrète

Sur l'A53 branché et déverrouillé, vérifier en lecture seule l'appareil, SunTrail
Banc actif et le propriétaire de sa couche, puis consulter cette couche deux fois,
à environ 500 ms d'intervalle. Conserver textes bruts, empreintes, erreurs et bornes
hôte. Aucun APK, lancement/arrêt d'application, reset de statistiques ou changement
de réglage. Au premier échec, conserver le refus et arrêter, sans essayer d'autres
noms ni relancer un ancien pilote clos. Si les 127 lignes ne sont pas disponibles,
la méthode restera refusée : pas de campagne de 60 secondes avec un indicateur vide.

Il faudra ensuite seulement juger la méthode de mesure (horloges, présentation et
coût de trace), avant les comparaisons A/B pertinentes du plan. Le branchement du
téléphone ne doit pas être confondu avec une autorisation d'installation.

## Conservation

Les sources produit, APK, pack, anciens collecteurs et preuve Web du lot précédent
restent inchangés. Les 2 015 tests produit et TS/lint antérieurs sont réutilisés après
contrôle de cette identité ; les sept défauts de format historiques restent ouverts.
Préservation des cinq espaces vérifiée. Commit local seulement, aucun push.

Preuves : outputs/progressive-terrain/normal-presentation-latency-local-2026-10-22/ ; archive :
docs/research/experiments/presentation-latency-local-2026-10-22/manifest.json.
