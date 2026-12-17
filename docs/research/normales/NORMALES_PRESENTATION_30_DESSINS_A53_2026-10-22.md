# A53 : pilote de progression arrêté avant dessin

État vérifié le 22 octobre 2026. HEAD entrant 375ff20b7c70ed9c03130e477f28839e8b9444f6.

Le pilote de 30 dessins n'a pas été exécuté. Après confirmation du réveil du
téléphone par l'utilisateur, le premier contrôle d'image a refusé les métadonnées.
Zéro dessin demandé, zéro lecture --latency ouverte, aucune image complète produite.
Connexion CDP fermée et seule redirection créée supprimée, sans erreur de nettoyage.
Le succès des deux lectures statiques du lot précédent reste acquis, mais la
progression des horodatages pendant un rendu n'est pas qualifiée.

## Question et contrat

Contrat nouveau surfaceflinger-draw30-progress-reference-v1. Référence déjà installée,
30 appels directs du renderer sur la scène et caméra existantes, un par callback
RAF, au plus 5 s. Image complète et historique Android avant/après ; comparaison
de propriétaires, caméra, fenêtres de mesure et compteur renderer. Pas d'ancien
pilote 60/120 rejoué. Les fonctions renderer/RAF ne sont pas remplacées.

Les images restent hors des dessins, budget complet 10 s ; la garde de métadonnées
reste à 5 ms. Lecture Android limitée à16Kio/250ms ; nouvelle enveloppe de progression
10 s déclarée car les deux lectures encadreraient cette fois les dessins. La limite
1 s du précédent contrôle statique n'est ni modifiée ni réinterprétée. Budget global
60 s avec réserve de nettoyage 2 s. Arrêt au premier refus, pas de réessai automatique.
Aucun APK, reset, lancement/arrêt d'application ou réglage.

## Tentatives conservées

Première vérification : refus avant connexion au rendu, condition Awake non satisfaite,
en996,8711ms. Les lignes brutes de power n'ont pas été conservées par l'adaptateur
réutilisé ; ne pas attribuer un état d'alimentation précis au-delà du refus Awake.
Aucun dessin ou redirection ouvert. L'utilisateur a ensuite confirmé :
« A53 réveillé, Banc affiché ». Ce changement d'état précède une tentative neuve,
sans réutilisation du dossier consommé et avant toute fenêtre de dessin.

Deuxième passage : référence APK installée vérifiée SHA-256
7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde,
SM-A536B/SDK36, batterie57%, température déclarée23,4°C. Banc au premier plan,
PID5039/UID10276 et couche buffer21269 recoupés. Page exacte
https://localhost/app.html?mode=test, loader/frame et uniqueContextId liés avant
évaluation ; le module d'état est déjà chargé, aucune navigation ou reconstruction.

Arrêt à image-before en3993,4052ms :

Metadata capture exceeds 5 ms or clock invalid

Ce message exprime une disjonction : durée au-delà de5ms, non finie ou négative.
La durée exacte n'est pas disponible dans le résultat conservé. Il serait faux
de publier une valeur ou de conclure que le dépassement de durée est prouvé.
L'adaptateur a perdu les champs d'erreur détaillés à la sérialisation ; le pixel
readback et les30dessins n'ont pas été atteints. Le snapshot peut avoir mis à jour
son compteur de diagnostic en mémoire ; aucune donnée persistante ou réglage n'a
été visé. Pas de postflight applicatif ni autre lecture téléphone après le refus,
hormis fermeture du client et suppression de sa redirection dans le nettoyage.

## Correction locale du diagnostic

La garde native et le runtime exécutés restent intacts. Nouveau failures.mjs,
serializer autonome qui conserve snapshotMs, activeMs, readPixelsMs, fullControlMs,
phase, stage et état partiel. Les nombres non finis sont distingués de null et
d'un champ absent. Le résultat historique sans durée n'est pas complété rétroactivement.

Cinq tests passent, dont expression injectée testée dans une VM, durées et étapes,
NaN/Infinity, état partiel, absence de durée dans le vrai refus sauvegardé et bornes
de texte/source. Les sept tests du runtime de dessin passent en simulation :
30soumissions, conservation des fonctions/fenêtres et nettoyage, refus de rendu,
propriétaire/caméra, visibilité, délai et horloge. Ils ne prouvent pas30dessins A53.

run-next-template.txt est un modèle local analysé syntaxiquement, dont le seul
changement est cette sérialisation d'erreur. Il n'a pas été exécuté sur téléphone.
Les plafonds5ms/10s/30dessins sont identiques. Aucune tentative supplémentaire,
préchauffage ou optimisation destinée à effacer ce refus n'a été effectuée.

Le recours à uniqueContextId et les champs du protocole sont décrits dans la
[spécification primaire CDP Runtime](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/js_protocol.json) ;
les réponses réelles conservées constituent la preuve de liaison de ce passage.
L'usage d'un contexte unique n'établit pas une calibration d'horloges physiques.

## Suite et décision

Le blocage observé concerne le préalable de mesure. Sa cause précise est inconnue ;
ni régression du moteur, ni coût de rendu, ni gain candidat n'en découlent.
La prochaine tentative, dans un dossier neuf et après vérification du téléphone,
pourra conserver la valeur et l'étape exactes de ce préalable avec le modèle corrigé.
Un nouveau refus devra arrêter l'essai sans relever5ms, sans préchauffer/recommencer
pour obtenir un passage favorable. Aucune comparaison A/B avant progression du
signal, correspondance d'horloges/contenu et qualification du montage. Three.js retenu.

## Conservation

Cinq espaces et travaux étrangers préservés. Sources produit et artefacts inchangés,
2 015 tests produit et TS/lint antérieurs réutilisés après preuve d'identité ;
sept défauts de format historiques restent ouverts. Sources exécutées et mises
en forme vérifiées équivalentes, lint local vérifié. Aucun check global vert.
Dumps globaux étrangers à Banc conservés seulement localement avec empreintes ;
reçus, refus, extrait de propriétaire, source du runtime et tests archivés sans APK,
pack ou binaire. Commit local, aucun push.

Preuves : outputs/progressive-terrain/normal-presentation-draw30-awake-a53-2026-10-22/ ; premier précontrôle :
outputs/progressive-terrain/normal-presentation-draw30-a53-2026-10-22/ ; archive compacte :
docs/research/experiments/presentation-draw30-a53-2026-10-22/manifest.json.
