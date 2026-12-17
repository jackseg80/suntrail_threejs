# Sonde solaire M — première paire fonctionnelle actuelle réussie sur A53

Le 30 octobre 2026, la tentative autorisée `pair-a53-20261030-two`, plan v3,
réussit dans SunTrail Diagnostic sur le Galaxy A53. **Les APK A/M actuels sont
comparés, puis l'APK entrant et les quinze préférences sont restaurés.**
Le contrôle d'espace libre corrigé passe sur le téléphone. L'essai est clos,
sans réessai automatique ni autre installation autorisés.

## Résultat fonctionnel

A puis M accomplissent les cinq étapes de préparation, vingt secondes
d'échauffement et un trajet prescrit de soixante secondes à Grindelwald.
Les contrôles passent pour les deux : file de chargement calme, profil stable,
positions réelles de chaque rendu conformes, hooks retirés et aucune erreur
JavaScript. Les fenêtres durent respectivement 60 027,8 et 60 004,9 ms.

La comparaison complète retrouve **80 tuiles avant et 86 après**, exactement les
mêmes données physiques, profils et composantes de caméra, et des sorties
solaires identiques. Le résultat de comparaison est aussi rejoué localement sur
les deux relevés capturés. Le nombre de tuiles seul n'est pas utilisé comme preuve.

## Temps solaires observés dans cette paire

Chaque phase comporte trois lots de trois sondes ponctuelles, calculés hors
déplacement. Toutes les valeurs sont conservées, y compris le premier lot M à
18,5 ms. Les médianes descriptives sont :

| Phase | A, médiane | M, médiane | Réduction du temps |
| --- | ---: | ---: | ---: |
| Avant le trajet | 80,7 ms | 7,8 ms | 90,3 % |
| Après le trajet | 88,1 ms | 7,9 ms | 91,0 % |

Ces observations confortent l'intérêt de **M pour la sonde solaire ponctuelle**.
Elles viennent d'une seule paire dans l'ordre A puis M : aucune admission
statistique de performance ni amélioration générale de fluidité n'est conclue.
Ce lot ne mesure pas les FPS présentés, la mémoire attribuée ou l'autonomie.
Le scénario solaire pendant le déplacement reste distinct.

## Restauration et clôture

L'APK entrant est réinstallé et son SHA-256 signé exact est contrôlé. Les quinze
préférences sont restituées avec trois écritures dont la pause Debugger est
attestée ; leur persistance exacte est vérifiée sur **deux démarrages neufs de
la WebView A53**. Ce mécanisme est donc vérifié pour cet entrant et ce protocole,
sans constituer une sauvegarde complète CE/DE/IndexedDB/caches.

Les identités et chemins des autres SunTrail restent inchangés. Seul le chemin
Android de l'APK Diagnostic peut être déplacé ; son UID, sa première installation,
sa version et son hash restaurés sont exigés. Le réglage de veille USB initial
est restitué, les connexions possédées et enfants locaux sont fermés, sans
restauration en attente. Les trois copies complètes temporaires des APK PC sont
retirées après succès ; recettes compactes et binaires sources restent conservés.

Les préférences réelles, identités privées du téléphone et relevés natifs bruts
restent hors Git. Les sources produit et cinq espaces Git sont préservés.
Les compteurs, hashes, temps exacts et limites sont conservés dans la capsule
`outputs/progressive-terrain/solar-current-functional-pair-a53-2026-10-30/` et ses
[sources et preuves compactes](experiments/solar-current-functional-pair-a53-2026-10-30/manifest.json).

## Décision et suite

La première paire fonctionnelle avec le code actuel et sa restauration est
**validée**. Les anciens blocages du lecteur d'espace et de la préparation de
ce pilote ne justifient plus de répéter les bancs génériques déjà clos.

M reste intégré en option et **désactivé par défaut**. La campagne répétée de
quinze paires sur trois scènes, avec ordre alterné, ainsi que les autres critères
(gestes réels, solaire pendant l'usage, hors ligne, couverture visible à 95 %,
cadence calibrée, mémoire attribuée et S23) restent ouverts. Cette paire
fonctionnelle n'est pas comptée comme une répétition de performance de la campagne.
La suite immédiate peut être préparée en local avec le coordinateur maintenant
fonctionnel ; le périmètre natif suivant devra être concret et nouvellement autorisé.

La [préparation locale des trois sessions solaires répétées](SONDE_SOLAIRE_M_SERIES_REPETEES_LOCAL_2026-10-30.md)
est désormais disponible : cinq paires alternées par scène, dix processus neufs,
accord distinct et restauration par session. Elle ne clôt pas les autres critères
de qualification et ne crée aucune nouvelle observation native.
