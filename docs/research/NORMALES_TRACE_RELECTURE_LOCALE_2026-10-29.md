# Relecture locale des traces et diagnostic restant — 29 octobre 2026

Deux défauts du lecteur sont identifiés sur une trace A53 déjà conservée. Aucun
accès au téléphone, changement du produit ou nouveau rendu dans ce lot. Cette
avancée concerne la mesure : aucun gain de vitesse supplémentaire n'est établi.

## Résultat vérifié

La trace du 27 octobre contient 6 015 lignes d'images de Banc, avec l'argument
`Is Buffer? = Yes`, et 6 020 lignes du compositeur système. Son empreinte est
`c508df952d448115eb6b7b75b66977f6bef4211b320535a06336a5bb67b44a88`.

Le lecteur ancien cherchait un jeton de surface égal à `0` pour sélectionner
les images du compositeur. Le processeur de cette trace expose `NULL` : la
requête ancienne trouve zéro lien, la requête adaptée en trouve 6 015, sans
doublon ni ambiguïté. La couche de Banc porte aussi le préfixe exact `TX - `.
Le lecteur local exige une correspondance explicitement déclarée entre cette
couche et la couche dont l'identité avait été relevée ; il ne sélectionne pas
une couche sur son volume d'images. Les valeurs brutes sont conservées.

La [documentation officielle FrameTimeline](https://android.googlesource.com/platform/external/perfetto/+/show/refs/heads/main/docs/data-sources/frametimeline.md)
illustre des couches préfixées `TX - `. Son exemple SQL ne remplace pas la
vérification du format réellement produit par cette trace et ce processeur.

Dix tests du lecteur utilisent les lignes réelles conservées : identité, couche,
liaisons, doublons, lignes incomplètes et images abandonnées. Ils passent.
La correction est isolée dans le lecteur d'analyse local ; le lecteur historique
et ses verdicts restent intacts. La correspondance observée ne prouve ni la
couverture complète de la fenêtre chronométrée, ni un nombre d'images par seconde.

## Refus conservés et limites

La trace du 27 octobre reste refusée : compteur global augmenté et succès du
dernier vidage non confirmé. L'essai du 29 octobre reste également refusé :
compteur global `3 → 3 → 4`, sans trace lue après ce refus. Les relevés bruts
montrent une session et un tampon aux trois instants observés, sans histogramme
de rédacteur ni identité de l'émetteur du rejet. Ce ne sont pas des observations
continues. Les statistiques ne permettent pas d'attribuer ce rejet à Banc.

La source de référence du service distingue plusieurs motifs de rejet ; certains
peuvent être journalisés. Cette source n'est pas une preuve du comportement exact
du binaire Samsung installé. Ajouter un lecteur d'histogrammes ne fournirait pas,
à lui seul, l'identité du bloc rejeté.

Les premières requêtes exploratoires contenaient une collision d'alias SQL et
une colonne inexistante ; leurs sorties sont conservées mais exclues des
conclusions. Le premier assemblage synthétique d'identité reproduisait les fins
de ligne des anciennes lectures ADB individuelles ; le test utilise une version
normalisée explicitement étiquetée comme synthétique, jamais comme lecture native.

## Prochaine action bornée

Un contrôle des journaux **existants** du service `traced` est préparé : cinq
lectures maximum, 30 secondes au total, identité exacte du service vérifiée
avant et après, arrêt au premier refus, aucun réessai. Il n'ouvre pas Banc,
ne lance aucun rendu ou session de trace et n'écrit aucun fichier sur le téléphone.
Il peut rester sans conclusion si les messages sont absents ou déjà expirés.
Dans ce cas, clore ce diagnostic et décider localement de la méthode de mesure ;
ne pas relancer automatiquement le même essai de 60 secondes.

Huit tests simulés du contrôle passent, dont les arrêts sur identité différente,
erreur, dépassement de taille et absence d'autorisation. Le total du lot est de
18 tests locaux. L'exécution réelle n'est ni effectuée ni autorisée par ce lot.

Les améliorations candidates du moteur restent à qualifier selon le bilan du
plan : cette relecture ne les intègre pas et ne constitue pas une nouvelle
optimisation. Les suites produit inchangées sont réutilisées ; aucune déclaration
de contrôle global vert, installation, publication ou push.

Preuves compactes : [revue](experiments/global-discard-forensics-local-2026-10-29/review.json.gz)
et [manifest des empreintes](experiments/global-discard-forensics-local-2026-10-29/manifest.json).
Les traces et les grands tableaux restent dans `outputs/`, sans copie supplémentaire.
