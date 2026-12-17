# Présentations et fenêtre : validation locale du modèle — 24 octobre 2026

Le collecteur local est raccordé au modèle d’horloges précédent. Ce lot valide le logiciel sur des données synthétiques ; aucune acquisition A53, installation ou modification du téléphone n’a eu lieu. Three.js reste retenu, sans nouveau gain de performance admis.

## Résultats vérifiés

- 29 tests réussis : 17 Node et 12 Python, dont 432 cas indépendants de bornes d’intervalle.
- Fenêtre virtuelle de 60 secondes, 243 lectures, 7 200 instants de présentation connus dans l’oracle synthétique. Aucun délai réel de 60 secondes n’est revendiqué.
- Le raccordement au calcul d’horloges existant encadre ces instants entre 7 197 et 7 203. La fixture avec bornes manuelles donne 7 199 à 7 201. Ce sont des bornes conditionnelles sur des instants simulés, pas des FPS mesurés.
- Les horodatages supérieurs à 2^53 restent des entiers exacts, transmis en chaînes. PID du lecteur et PID de l’application sont distincts.
- Le décodeur v2 historique est inchangé. Son ancien relevé natif de 15 enregistrements est relu pour vérifier le format ; il ne constitue pas une nouvelle fenêtre native. Les 243 reçus synthétiques sont décodés de façon concordante par Node et Python.
- Le premier échec Python provenait d’une fixture qui retirait des lignes déjà vides. La fixture retire maintenant un enregistrement complet ; le contrôle de perte d’historique reste strict. Échec initial et corrections sont conservés.

## Garanties du logiciel et limites physiques

Le collecteur n’expose qu’un callback de lecture injecté : aucun ADB, choix de couche ou remise à zéro implicite. Il conserve les réponses et leurs empreintes, contrôle les identités avant/après et impose 250 ms et 16 Kio par lecture, 512 lectures et 8 Mio au total, 70 secondes globales et au plus une seconde entre fins de lectures. Un appel terminé trop tard est refusé. Un fournisseur qui ignore le signal d’arrêt ne permet pas de prouver l’arrêt d’une commande distante.

Les relevés en attente sont conservés mais exclus de la chaîne de couverture stabilisée. Chaque succession stabilisée doit partager exactement le suffixe précédent et le préfixe suivant ; un simple élément commun ne suffit pas. Retrait précoce d’enregistrements, incohérence, changement d’identité, trou ou réinitialisation détectable ferment le lot. La première lecture stabilisée doit précéder la fenêtre et la dernière commencer après sa fin. Départ manquant, fin seulement en attente ou signal figé ne produisent aucun comptage utilisable.

La conclusion repose explicitement sur des hypothèses encore non qualifiées sur l’appareil : FIFO de 127 entrées, enregistrements complets stables, ordonnés et uniques, absence de reset, correspondance des enregistrements aux présentations. La précision et la dérive utilisées par le modèle restent des politiques conditionnelles. Un historique partagé ne prouve pas seul l’exhaustivité physique du flux Android ou le contenu WebGL présenté.

`nativeAdmission`, `nativeIdentityVerified`, `clockDomainQualified`, `historyCompleteForSixtySeconds`, `WebGLContentVerified`, `independentIndicatorQualified`, `calibrationQualified` et `performanceQualified` restent faux ; aucun FPS ni gain candidat n’est publié.

## Conservation et suite

Sources, reçus, replay final, tests et empreintes : `outputs/progressive-terrain/normal-presentation-window-local-2026-10-24`. Archive compressée : `docs/research/experiments/presentation-window-local-2026-10-24`. Le replay final reproduit les reçus initiaux à l’identique. Les cinq espaces Git et les modifications étrangères sont contrôlés à la clôture. Aucune copie d’APK ou pack, aucun push.

Les sources produit sont inchangées depuis `246576253c74b5b60306a1b41424551107e232d4` : les 2 015 tests / 172 fichiers précédents sont réutilisés par identité des sources. Sept défauts historiques de formatage restent ouverts ; aucun contrôle produit globalement vert n’est revendiqué.

La suite locale est l’assemblage du conducteur conjoint : transport réel des présentations, lecteur d’horloges, fenêtre et contrôles du propriétaire natif et du domaine d’horloge. Ce lot ne contient pas ce lanceur. Le plan natif précédent conserve `nativeStreamReader:false` ; il ne doit pas être élargi silencieusement. Les autorisations des essais natifs clos ne sont pas réutilisables pour ce futur essai.
