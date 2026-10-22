# A53 : deux lectures de présentation v2 réussies

État vérifié le 22 octobre 2026, HEAD entrant 52fef3d46a7758e3abdd57ca5eea95a8307e8875.

Le contrôle court a réussi une fois sur l'A53 : deux lectures ciblées sous les
budgets, même couche Banc, même période, 15 lignes terminées reconnues dans chaque
réponse. C'est une validation d'accès et de format, pas une mesure de fluidité.
L'historique est identique ; aucune nouvelle présentation n'est observée entre
ces lectures. Aucun dessin ou geste de test n'a été déclenché.

## Périmètre et identité

Contrat surfaceflinger-latency-actual-present-probe-v2, lecteur corrigé du lot
précédent réutilisé sans modification, avec ses huit tests et leurs empreintes.
Le refus v1 reste conservé, aucune admission rétroactive. L'autorisation de
continuer couvre ce contrôle en lecture seule, sans installation, reset,
lancement/arrêt d'application, écriture de fichier téléphone ou réglage.

A53 SM_A536B reconnu seul, déverrouillé, Banc déjà repris au premier plan.
Processus PID5039/UID10276 et début de vie recoupés via paquet, gestionnaire
d'activité et /proc ; propriétaire de la fenêtre et métadonnées de la couche
buffer visible vérifiés avant capture. Couche ciblée :

com.suntrail.threejs.benchmark/com.suntrail.threejs.benchmark.BenchActivity$_5039#21269

Les autres couches (activité, input sink, fenêtre conteneur) ne sont pas utilisées
comme source de présentation. L'epoch décrit la vie du processus, pas le document
WebView. L'identité de document et l'empreinte de l'APK installé restent inconnues.
L'identité n'a pas été suivie continûment après le relevé initial ; aucune
qualification native de bout en bout n'en découle.

## Résultat réel

- Lecture 1 : 110,5073 ms, 1 516 octets, commande réussie, stderr vide.
- Lecture 2 : 117,2963 ms, 1 516 octets, commande réussie, stderr vide.
- Écart entre fins de lecture : 711,0119 ms, sous la limite de 1 seconde.
- Dans chaque réponse : 127 lignes, 112 vides, aucune en attente et 15 terminées,
  dont une sans horodatage souhaité ; 15 instants effectifs distincts.
- 15 lignes terminées communes et zéro nouvel instant dans le second relevé.
- Période annoncée identique : 8 333 333 ns, sans déduction de FPS applicatifs.
- SHA-256 identique des deux réponses :
  ea3538ff66cc80a9a519d2055e4e61aa1d9ea1ba692a79b1ad95a27dee7a83b8.

Les textes correspondent aussi à l'historique capturé au lot précédent. Il ne faut
pas compter deux fois ces 15 instants comme 30 images nouvelles. Aucun nouveau
rendu n'a été demandé ; cette observation est compatible avec un banc statique,
sans établir à elle seule pourquoi l'historique n'a pas changé.

Les plafonds restent 16 Kio et 250 ms par lecture, deux lectures maximum, une seconde
entre leurs fins ; arrêt au premier refus et aucun réessai. Le contrôle s'est
terminé sans refus. Les réponses et leurs bornes hôte sont sauvegardées séparément,
puis analysées hors ligne. Le champ phoneAccess=false du helper pur décrit
uniquement son absence de transport : l'enveloppe capture-result/quality déclare
correctement phoneAccess=true pour ces lectures A53.

## Ce qui reste à prouver

Il faut maintenant vérifier que cet historique avance pendant une séquence connue
de dessins du terrain, avec identité de document et contrôle d'image. Un petit
pilote de progression du signal suffit avant d'envisager une session longue ;
répéter les deux mêmes lectures d'un historique inchangé ne répondrait pas à cette
question. Les nouveaux dessins ne font pas partie du présent contrôle en lecture
seule et n'ont pas été déclenchés.

Le lien avec le contenu WebGL, le domaine d'horloge, la couverture continue sur
60 s, le coût perturbateur et l'indépendance physique du canal restent ouverts.
La calibration de méthode puis la comparaison A/B du candidat suivent seulement
si ces contrôles passent. Aucun gain de fluidité, de mémoire ou de batterie n'est
admis. Three.js reste retenu. Pas de nouvelle comparaison de moteurs dans ce lot.

## Validation et conservation

Le lecteur, ses huit tests déjà passés et tous les helpers antérieurs restent
identiques par empreinte. Les trois nouveaux adaptateurs de collecte sont validés
sur ce passage réel et leurs sources exécutées sont conservées. Mise en forme/lint
locaux et équivalence après mise en forme vérifiés. Les 2 015 tests produit et
TS/lint antérieurs sont réutilisés après preuve d'identité du produit ; sept
problèmes de format historiques restent ouverts. Aucun check global produit vert
revendiqué. Cinq espaces et les artefacts entrants sont préservés.

Les dumps globaux contenant du contexte étranger à Banc restent seulement dans
les sorties locales ignorées, avec leurs empreintes ; l'extrait propriétaire,
les deux textes ciblés, reçus, résultats et sources sont archivés. Pas de copie
d'APK, pack ou binaire. Commit local uniquement, aucun push.

Preuves : outputs/progressive-terrain/normal-presentation-latency-v2-a53-2026-10-22/ ; archive :
docs/research/experiments/presentation-latency-v2-a53-2026-10-22/manifest.json.
