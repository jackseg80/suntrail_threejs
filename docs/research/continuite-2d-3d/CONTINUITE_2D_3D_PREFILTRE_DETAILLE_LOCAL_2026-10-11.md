# Continuité 2D→3D — attribution locale du contrôle préalable

Lot local validé le 11 octobre 2026. Aucun accès au téléphone, aucun changement
du moteur ou des APK. La référence reste retenue ; le candidat n'est pas adopté.

## Problème précis

La campagne A53 `native-v1-phase-summary` est close. Son passage de référence
s'est terminé normalement, avec un contrôle maximal de 4,3 ms. Le candidat a
dépassé le budget à 19,1 ms avant sa transition et avant toute lecture compacte.
Le stade `tile-prefilter` regroupait trop d'opérations pour attribuer ce temps.
Dix départs ont été rejetés par un contrôle grossier, sans motif détaillé.

Les preuves ne permettent pas de conclure à un défaut du lecteur compact,
à un problème de concurrence de chargement ou à une régression du candidat.
Elles ne distinguent pas travail CPU, accès, ordonnancement ou préemption.

## Modification du diagnostic, sans modification du produit

Le contrôle injecté sépare maintenant ces étapes : population des tuiles,
classification chargement/images, validité des meshes, tri des identifiants,
profil, pose de caméra et comparaison grossière des départs. Les étapes de
lecture compacte, validation des phases, disposition du bouton et admission
restent distinguées. Douze noms d'étapes fixes au total, disponibilité comprise.

Les rejets grossiers sont comptés séparément : profil, grille, images opaques
ou pose différents. Les autres attentes disposent de motifs fixes, par exemple
UI occupée, grille vide, images partielles absentes, préparation non active,
cadence, phases différentes ou bouton couvert. Aucune nouvelle lecture de
phase compacte ou disposition du bouton n'est ajoutée pour expliquer un rejet.

Une seule fiche du contrôle le plus lent est conservée : durée totale, durées
des étapes de ce contrôle, nombre de tuiles opaques/en chargement et motif de
retour. Les statistiques cumulées restent disponibles. Aucune liste par frame
ou copie de l'historique des traces n'est ajoutée. La préparation de cette fiche
est effectuée avant la mesure finale du budget ; son coût est inclus.

Ce découpage situe un délai dans le code. Ses durées restent des temps écoulés,
pas une attribution CPU ni une preuve de cause système. Les horloges peuvent
être quantifiées ; l'écart entre somme des étapes et total est conservé.
Cette instrumentation supplémentaire pourrait elle-même dépasser 5 ms sur
l'A53 ; aucun coût natif ni gain de rendu n'est revendiqué.

## Validation effectuée

- `npm run check` du laboratoire : syntaxe, formatage et lint passent.
- `npm test` du laboratoire : 34 contrôles passent, aucun échec.
- Les 27 contrôles antérieurs sont conservés. Les ajouts vérifient les décisions
  identiques sur 15 scénarios, les quatre motifs grossiers, le court-circuit des
  comparaisons, les ralentissements simulés dans six étapes, la taille bornée
  de la preuve et le respect du budget avant clic.
- Le nouveau coordinateur refuse les noms et autorisations des campagnes closes
  avant la préparation ou tout appel appareil.
- Chromium réel : 12 contrôles passent sur des tuiles et un statut natif simulés.
  Les deux nouveaux scénarios identifient un rejet d'images opaques avec zéro
  lecture compacte/disposition, et attribuent un ralentissement de pose simulé
  tout en arrêtant avant le clic. Ces scénarios ne sont pas des mesures A53.

Le premier contrôle de style du laboratoire a signalé deux variables dans la
fixture recopiée : minuterie inutilisée et collection à déclarer constante.
La minuterie est désormais observable et la déclaration corrigée. Le contrôle
final et les tests passent ; le passage initial reste conservé. Aucun défaut
du produit n'a été corrigé sur cette base.

Les sources produit et APK sont inchangés ; les vérifications de compilation,
types et tests applicatifs antérieures restent applicables. Il n'y a pas eu de
nouvelle exécution globale du projet. Ses sept défauts de formatage historiques
restent présents ; ne pas annoncer un `npm run check` global vert.

## Conservation et prochaine campagne

Racine locale : `outputs/progressive-terrain/loading-prefilter-attribution-local-2026-10-11/`.
Qualification : `qualification-prepared.json`. Protocole : `protocol.json`.
Archive : `docs/research/experiments/prefilter-attribution-2026-10-11/`.
Les cinq espaces Git, leurs travaux sans rapport et les preuves de la campagne
close ont été vérifiés et préservés.

Les deux APK appariés existants sont réutilisés sans reconstruction :

| Variante | SHA-256 |
| --- | --- |
| Référence compacte | `fb553018774465e715407879ac892ad2989abfb961a566a121599ad7a8ff2b44` |
| Candidat continuité compact | `a5b342849c57172947610918fb110d634fe9f3956466406478edce77875c09fa` |

Le nouveau coordinateur préparé est `native-v1-prefilter-profile`, autorisation
distincte `--authorized-prefilter-profile-comparison`. Il prévoit deux passages
naturels de 30 secondes, référence puis candidat. Les budgets restent 5 ms et
20 secondes, cadence détaillée 100 ms. Les états partiels de départ doivent
correspondre exactement, sinon arrêt. Pas de relance, assouplissement, purge,
préchauffage, retard artificiel ni substitution à chaud.

Capture, mémoire et restauration reprennent le coordinateur déjà vérifié,
inchangé : APK Diagnostic entrant exact connu, réglages bruts durables sur deux
redémarrages, production/Progressive SHA/UID/première installation, redirections,
luminosité et cinq espaces Git préservés, Diagnostic arrêté à la fin.

Une autorisation humaine nouvelle est requise avant installation/comparaison.
La qualification locale ne permet pas d'adopter le candidat. Le prochain résultat
doit soit fournir une comparaison appariée valide, soit préciser le motif et
l'étape d'arrêt ; aucune durée de contrôle ne sera présentée comme un gain de rendu.
