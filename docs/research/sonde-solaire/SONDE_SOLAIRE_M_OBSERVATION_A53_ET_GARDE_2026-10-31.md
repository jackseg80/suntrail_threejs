# Sonde solaire M — observations A53 et garde de validité du scénario

Actualisation de la restitution de la série gardée : les quinze préférences
sont maintenant vérifiées sur deux processus neufs lors d'un contrôle distinct.
Voir le [bilan](VERIFICATION_RESTITUTION_PREFERENCES_A53_REUSSIE_2026-10-31.md).
La série solaire reste limitée à quatre paires acceptées sur cinq.

Mise à jour après la série gardée : quatre paires acceptées, arrêt thermique
sur la cinquième, restitution des préférences encore non vérifiée. Voir le
[rapport de cette tentative](SONDE_SOLAIRE_M_GRINDELWALD_GARDE_A53_2026-10-31.md).
La restauration complète décrite ci-dessous concerne le diagnostic A/A
antérieur, pas cette nouvelle série.

Le 31 octobre 2026, **les deux passages de référence A autorisés réussissent et
la restauration est complète**. Ils ne reproduisent pas le retrait des 15 tuiles.
Une expérience contrôlée sur le bureau reproduit ensuite ce retrait et révèle
une condition du protocole qui n'était pas surveillée. Une garde est préparée
pour refuser cette condition invalide, sans modifier le moteur ou les APK.

## Résultat du diagnostic A53

| Passage A | Terrain avant / après | Appels observés | Transitions |
| --- | ---: | ---: | ---: |
| 1 | 80 / 86 tuiles | 8 708 | 9 |
| 2 | 80 / 86 tuiles | 8 652 | 8 |

Les deux relevés A/A ont exactement les mêmes données physiques, profils, poses,
valeurs solaires et compteurs. Aucun écart de rayon interne/géométrique n'est
relevé pendant les phases d'échauffement ou trajet. Un décalage transitoire est
capturé avant ces phases dans chaque passage ; la pile d'appel correspond à
l'auto-inclinaison, avant la mise à jour des contrôles, et non à une preuve de
sélection du terrain avec cet angle. Les appels sans transition ne sont pas tous
dotés d'une pile : la portée de cette observation reste limitée.

Le retrait du cas natif antérieur n'est pas reproduit. **Sa cause exacte reste
non démontrée**, sa paire reste exclue, aucun gain de cette paire n'est calculé.
Ce diagnostic A/A ne fournit pas de gain A/M supplémentaire.

L'APK entrant signé et quinze préférences sont restitués, avec deux démarrages
neufs de preuve. Autres SunTrail préservés, USB revenu à 0 après ajout temporaire
du bit 2, connexions et enfants fermés, aucune restitution en attente. Les deux
APK PC complets sont retirés : 1 308 582 472 octets temporaires. Les recettes et
packs restent conservés. 444 commandes instrumentées sans échec ; fenêtre
observée de 8 min 55 s, sous le plafond de quinze minutes. L'accord est consommé.

## Reproduction contrôlée dans l'application de bureau

Un nouveau cas local utilise le payload A existant et le pack partagé. À vingt
secondes du trajet, un événement `end` est injecté explicitement. Il fait passer
l'état prescrit `isUserInteracting` de vrai à faux. Le chemin de test continue
pourtant et **toutes ses anciennes gardes passent**, alors que le terrain final
tombe à 71 tuiles, exactement les mêmes clés que le cas A53 exclu.

L'application peut appliquer son auto-inclinaison quand cet état se termine,
tandis que l'adaptateur de test impose encore sa pose au rendu. Le rayon de
chargement peut alors ne plus correspondre à cette pose imposée. La stabilité
visuelle et les matrices ne suffisent donc pas à attester l'état prescrit du test.

Cette intervention démontre un mécanisme possible et une garde manquante. **Elle
ne prouve pas qu'un tel événement a eu lieu dans l'ancien passage A53** et
n'attribue pas le problème à une manipulation de l'utilisateur.

Ce cas a son propre critère GPU matériel D3D11 inchangé pendant le passage ; il
ne compare pas des vitesses de GPU. L'ancien refus du script attendant NVIDIA
mais exécuté sur Intel reste conservé dans son dossier, sans reclassification.

## Correction du protocole, pas du produit

Deux assertions exigent désormais que l'état actif prescrit soit encore vrai
au début du chemin et à chaque pas d'animation. Elles refusent le passage si
cet état se termine ; elles ne le réactivent pas et ne bloquent pas le geste.
Le chargeur, son rayon, les rasters, le calcul solaire, les seuils, les dates et
les signatures des APK restent inchangés.

Avec exactement le même événement local contrôlé, le nouveau chemin s'arrête
explicitement : `Prescribed active navigation ended`. Ce refus est le résultat
attendu de l'épreuve négative, conservé avec les relevés partiels. Le lecteur,
navigateur et serveur sont fermés. Ce n'est pas une validation d'un trajet complet
ni un gain de cadence.

**Neuf tests locaux passent**, notamment ancien scénario aveugle, chemin valide,
refus initial/intermédiaire, absence de réactivation forcée, restitution du
renderer et préservation des erreurs d'origine. Les tests vérifient aussi que
la caméra diffère de la source figée par ces deux assertions uniquement et que
le chemin natif n'injecte aucun événement synthétique. Le contrôleur des séries
et ses trente tests restent inchangés.

La copie conserve les trois refus de pose/nettoyage existants dans les blocs
`finally` ; l'exception locale de lint `no-unsafe-finally` est documentée, plutôt
que réécrire ce code qualifié dans un changement de garde. Les autres scripts
de ce lot passent syntaxe/lint. Aucun changement des sources produit.

## Suite prête, sous nouvel accord

Les sessions solaires Grindelwald, Zurich et Zermatt sont préparées avec cette
garde. Chacune prévoit cinq paires alternées, dix processus neufs et un plafond
de 55 minutes, dont dix réservées à la restauration. Les caches restent conservés,
les gardes de terrain et sorties exactes restent strictes, aucun passage refusé
n'est remplacé automatiquement. Les nouvelles sessions n'utilisent ni le lecteur
polaire ni le stimulus local `end`.

La prochaine session est Grindelwald uniquement, sur nouvel accord portant sur
ses installations A/M, les dix passages et la restitution de l'entrant et des
quinze préférences, avec éveil USB conditionnel puis restitué. Le téléphone doit
rester déverrouillé et sans manipulation pendant les passages. Aucun effacement,
guidage/REC ni autre SunTrail modifié ; les autres scènes ne démarrent pas seules.

La paire antérieure reste exclue. M reste **désactivé par défaut** ; couverture
visible, cadence calibrée, mémoire attribuée, gestes réels, hors ligne, solaire
pendant l'usage et S23 restent ouverts. Aucun APK ni pack n'est reconstruit dans
la préparation locale ; aucun push ou publication.

Capsules :
`outputs/progressive-terrain/solar-loader-observation-a53-2026-10-31/`,
`outputs/progressive-terrain/solar-input-end-repro-local-2026-10-31/`,
`outputs/progressive-terrain/solar-active-demand-guard-local-2026-10-31/`.
[Sources, résultats et plans compactés](experiments/solar-active-demand-guard-local-2026-10-31/manifest.json),
sans préférences, accords réels ni relevés natifs/navigateur bruts. Cinq espaces
Git et preuves antérieures préservés.
