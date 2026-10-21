# Normales — alignement 60 secondes pour Banc, préparation locale du 21 octobre

Une version distincte de l'alignement temporel traite maintenant des fenêtres
d'au plus **60 secondes nominales**, avec le comptage de présentations propre à
**SunTrail Banc**. **28 tests locaux passent. Aucun accès A53, APK ou changement
produit.** Cette préparation retire deux incompatibilités locales ; les bornes
physiques des horloges et la calibration native restent inconnues.

Base : `9c4257afd1988fe76bd14bbbc4e7188368e74331`, après le pilote visuel séparé
réussi sur la référence A53. Three.js reste retenu.

## Écarts trouvés et correction prospective

L'alignement historique du 12 octobre refuse toute enveloppe de fenêtre au-delà
de 35 s ; les collecteurs et l'analyseur du 16 octobre le réutilisent encore.
La calibration prescrite demande cinq paires de fenêtres de 60 s par question.
Le comptage historique accepte uniquement le package Diagnostic et sa
`MainActivity`, tandis que le petit banc utilise le package Benchmark et
`BenchActivity`. Le pilote visuel réussi ne retire pas ces incompatibilités.

Les nouveaux fichiers sont séparés des helpers anciens, vérifiés par SHA-256 :

- `alignment.py` reprend l'arithmétique entière et ajoute le contrat explicite
  `bench-clock60-v1`. Les marqueurs nominaux sont bornés à 60 000 ms ; leur
  enveloppe conserve la précision déclarée, bornée à 10 ms par extrémité.
- Les plafonds de huit à seize ancres, 250 ms par lecture, 70 s pour leur
  couverture globale, 100 ms d'incertitude et 1 000 ppm maximum déclaré restent
  inchangés. Un contrat de dérive déclaré peut donc être refusé sur 60 s s'il
  produit trop d'incertitude. Aucune borne physique n'est mesurée ici.
- `frames.py` accepte uniquement le package `com.suntrail.threejs.benchmark`
  et sa `BenchActivity`. Les contrôles des tokens, processus, couche, liens
  compositeur, pertes, frames ouvertes et marges sont conservés.
- `frame_window.py` vérifie l'empreinte de son helper avant import et exige le
  nouvel identifiant de contrat. Les deux enveloppes produisent des bornes de
  comptage et de débit conditionnelles aux hypothèses fournies.

Les anciennes sources et leurs limites ne changent pas. Les tests vérifient
explicitement que l'ancien helper refuse toujours 60 s. Aucun ancien résultat
ou essai refusé n'est réanalysé. Le plafond de 5 ms des lectures d'état et le
contrat visuel accepté le 21 octobre ne sont pas modifiés.

## Vérifications et exemple synthétique

Les 28 tests comprennent les vingt contrôles hérités, adaptés au nouveau
contrat, et huit nouveaux contrôles : limite exacte de 60 s, dépassement même
infime refusé, ancien helper inchangé, enveloppe d'ancres toujours bornée à 70 s,
incertitude excessive refusée et identité Diagnostic jamais renommée en Banc.

Un oracle indépendant de deux horloges affines couvre **105 combinaisons** de
dérive, phase de quantification et décalage hôte, dont des nanosecondes au-delà
de la précision entière JavaScript. Les bornes extérieures contiennent toujours
la vraie fenêtre synthétique ; les bornes intérieures y restent incluses.
Un second oracle énumère neuf fenêtres possibles et vérifie les bornes de
présentations et de débit avec déduplication des tokens. Les entrées sont
préservées. Ces oracles vérifient le calcul sous le modèle, pas sa validité physique.

L'exemple sauvegardé utilise huit ancres, une fenêtre nominale de 60 s et
3 600 frames entièrement synthétiques. Il raccorde le nouvel alignement au
comptage Banc et conserve les hypothèses et résultats. Aucun rythme simulé
n'est présenté comme une vitesse du téléphone. Les p95 éventuels des enveloppes
restent descriptifs et ne constituent pas les bornes du p95 de la vraie fenêtre.

Les nouveaux modules passent la compilation syntaxique Python ; les scripts
de préparation et conservation passent syntaxe, ESLint et formatage à code
exécutable équivalent. Les sources produit et dépendances restent identiques,
donc les 2 015 tests, types et lint précédents sont réutilisés. Les sept défauts
historiques de formatage restent ouverts ; aucun check global vert ajouté.

## Reste à faire avant comparaison

Ce lot ne raccorde pas encore ces helpers au lecteur de trace ni au conducteur
du banc. L'ancien analyseur reste limité à Diagnostic/35 s ; il ne devient pas
compatible par la simple présence de ces nouveaux fichiers. L'origine déclarée
de la trace, les processus/couches réels, la complétude, les horloges et leurs
bornes physiques nécessitent leurs propres preuves.

La prochaine action locale est le nouvel adaptateur hors ligne Banc/60 s :
requêtes bornées, empreintes, refus des traces incomplètes et raccordement des
deux helpers. Ensuite seulement, préparer le conducteur et un indicateur commun
indépendant pour chaque question de calibration. Le coût d'une trace ne peut
pas être qualifié en utilisant uniquement cette même trace comme référence.

Le [protocole d'admission](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md)
reste applicable : aucune étape globale A/B/C, neutralité de préparation,
attribution totale du PSS, présentation réelle ou amélioration candidat n'est
admise. Le plan de calibration précédent reste désactivé. Aucun nouveau test
téléphone n'est demandé ou autorisé par cette préparation.

Preuves : `outputs/progressive-terrain/normal-bench-clock60-local-2026-10-21/`.
Archive compacte sans APK, pack, trace native ou clé :
`experiments/bench-clock60-local-2026-10-21/manifest.json`.
