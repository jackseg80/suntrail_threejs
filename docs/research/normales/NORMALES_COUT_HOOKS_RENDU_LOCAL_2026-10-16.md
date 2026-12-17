# Normales — coût local des gardes de rendu, 16 octobre 2026

**Une réduction des temporaires du garde caméra passe les contrôles locaux et
diminue le coût médian du garde composé avec l'horloge dans les deux bancs.
Elle est retenue pour un raccordement expérimental local, sans nouvel APK ni
admission A53. Aucun gain de fluidité ou de RAM de SunTrail n'est établi.**

Ce lot répond à [l'audit de méthode](NORMALES_AUDIT_METHODE_MESURE_2026-10-15.md),
depuis `f686317f`. Les sources produit, Three.js, les campagnes closes, leurs
budgets et leurs résultats restent inchangés.

## Changement précisément testé

Le garde actuel convertit position, cible et quaternion en nouveaux tableaux à
chaque vérification de pose. Le candidat dispose de trois petits tableaux privés
réutilisés pour ces seules vérifications. Il retire aussi les tableaux de paires
et callbacks temporaires de la boucle de comparaison. Les conversions standard
de Vector3/Quaternion reçoivent un tableau cible ; un convertisseur personnalisé
conserve son appel sans argument et son résultat.

Les calculs `lookAt` et `updateMatrixWorld` restent exécutés à chaque rendu, avec
les deux vérifications : dans le callback de scène puis après le rendu. Aucun
champ, composant de matrice, test de finitude ou propriétaire n'est retiré.
La projection et l'origine conservent leurs gardes. Les poses exposées restent
des instantanés indépendants : le candidat ne réutilise pas leur stockage.
Le contrôleur d'horloge est importé inchangé et n'est pas optimisé dans ce lot.

Cela réduit certaines allocations explicitement identifiables dans le code ;
ce n'est pas une mesure du tas, de collecte des déchets ou du PSS. Des copies de
pose et d'autres temporaires subsistent à chaque rendu. Les propriétaires et
leurs descripteurs, la demande active et les hooks sont restaurés à la fin.

## Contrôles fonctionnels

**29 tests passent.** Trois suites existantes du garde et de l'horloge sont
réutilisées avec le candidat ; cinq tests différentiels complètent leur portée.
Les contrôles couvrent notamment :

- les 58 composants position/cible/quaternion/matrices, chacun avec cinq
  corruptions, sur référence et candidat ;
- 2 000 soumissions composées, sorties et compteurs identiques, conservation
  des poses historiques, mutations entre rendus ;
- convertisseurs personnalisés, arguments et `this` des callbacks ;
- corruption dans le hook ou après celui-ci, callback manquant, mauvais
  propriétaires, projection/origine changées et restauration après erreur ;
- composition de l'horloge, annulation, descripteurs hérités/propres et refus
  d'écraser un hook étranger.

La vérification du cadrage après le rendu reste nécessaire : le compteur
d'horloge peut avoir crédité un callback avant qu'une corruption ultérieure
fasse refuser le rendu par le garde extérieur. Le protocole ne traite jamais
ce compteur isolé comme une preuve de rendu valide ou de présentation Android.

Les fixtures utilisent les vrais objets Three.js avec un conducteur de callbacks
simulé ; les tests ne remplacent pas une qualification de la vraie application.
Les objets standard et les convertisseurs personnalisés testés passent ; aucune
compatibilité universelle avec des objets arbitraires à accesseurs n'est déduite.

## Méthode de chronométrage

Le [contrat fixé avant mesure](experiments/normal-render-hooks-local-2026-10-16/PROTOCOL.md)
définit six modes : pose seule, pose avec horloge, garde actuel avec/sans horloge,
garde candidat avec/sans horloge. Le témoin de pose fait le même calcul de caméra,
sans les validations et les copies d'observation ; ce n'est pas SunTrail normal.

Deux scénarios, cinq répétitions par mode et scénario, soit **60 contextes neufs** :

1. Callbacks simulés avec les vrais objets Three.js : cinq lots de 10 000 appels.
2. Soumissions WebGL réelles : scène synthétique de 16 patches, cible hors écran
   160×128, cinq lots de 40 rendus. Chromium utilise **ANGLE/SwiftShader**.

Le premier appel est chronométré séparément avant les vingt soumissions de
chauffe annoncées. Les lots suivants mesurent le régime répété. L'ordre des modes
est fixé par rotations et inversions, pas choisi après les temps : dans la
comparaison composée, deux répétitions placent l'actuel avant le candidat et
trois l'inverse. Ce n'est pas une alternance stricte A/B à chaque répétition.
Les données gardent l'ordre réel et toutes les durées, sans exclusion pour lenteur.

Le rendu WebGL émet de vraies commandes et fournit les mêmes pixels et matrices
dans tous les modes/répétitions. Leur vérification est hors chronométrage.
Le temps mesuré est celui des appels de soumission JavaScript ; sans attente de
fin GPU par rendu, il ne mesure ni le temps GPU ni la cadence présentée. Aucun
pack, cache terrain, chargement 2D/3D ou geste humain n'est reproduit.

Le premier lancement échoue avant toute mesure : le bac à sable ne voit pas
le navigateur installé. L'arrêt et sa provenance sont conservés. Le seul banc
mesuré utilise ensuite ce Chromium installé, sans téléchargement. Aucun résultat
chronométré n'a été relancé pour rechercher une amélioration.

## Résultats et dispersion

Les chiffres suivants sont les médianes des cinq différences appariées entre
les médianes des lots, et des cinq rapports appariés. Un rapport de médianes
globales peut donc donner une autre valeur.

| Comparaison en régime répété               | Callbacks                                  | Soumission WebGL locale                    |
| ------------------------------------------ | ------------------------------------------ | ------------------------------------------ |
| Horloge seule contre pose seule            | +0,0945 µs ; +31,1 % ; 4/5 plus lents      | +1,375 µs ; +4,7 % ; 3/5 plus lents        |
| Actuel + horloge contre pose seule         | +0,619 µs ; +220,3 % ; 5/5 plus lents      | +7,875 µs ; +26,8 % ; 5/5 plus lents       |
| Candidat + horloge contre actuel + horloge | **−0,082 µs ; −11,2 % ; 4/5 plus rapides** | **−5,500 µs ; −14,9 % ; 5/5 plus rapides** |

Une paire de callbacks du candidat est **47,9 % plus lente** ; elle est conservée.
Les rapports appariés vont d'environ 0,840 à 1,479 en callbacks et de 0,659 à
0,856 en WebGL. La variation des modes sans instrumentation est visible dans les
données ; ces différences courtes ne donnent pas une décomposition additive
universelle du coût, ni une calibration de neutralité sur A53.

Les médianes descriptives du premier appel composé sont 0,165 ms actuel contre
0,150 ms candidat en callbacks, et 7,145 ms contre 6,950 ms en WebGL. En WebGL,
elles incluent notamment la première préparation du rendu ; elles ne représentent
pas le coût isolé du hook et ne servent pas au critère de sélection.

Le critère préalable est satisfait : différence composée médiane négative et
au moins quatre paires négatives sur cinq dans chacun des deux scénarios.
**Le candidat est retenu uniquement pour la préparation locale suivante.**
Une baisse relative d'un petit coût de mesure ne devient pas un gain global
de fluidité, et aucune économie de mémoire native n'a été mesurée.

## Décision et suite

Le banc local est clos. L'étape suivante est le raccordement isolé de ce garde
au véritable assemblage de diagnostic, avec les mêmes interfaces et contrôles,
puis sa qualification fonctionnelle. **Aucun APK n'est justifié par ce seul lot.**
Il ne résout pas le refus du manifeste 2D à 5,6 ms, ne qualifie pas la préparation
d'empreinte, son retour mémoire ou les horloges physiques, et ne raccorde ni PSS
ni comptage des présentations. Ces points restent explicitement ouverts avant
une comparaison mémoire/fluidité native. Les campagnes A53 déjà consommées et
le plafond 5 ms restent intacts ; aucune relance demandée au téléphone.

Les sources mesurées et les résultats individuels, y compris l'arrêt initial,
sont conservés avec empreintes dans
[l'archive](experiments/normal-render-hooks-local-2026-10-16/manifest.json).
Les cinq espaces Git sont préservés ; aucun pack, APK ou donnée privée n'y est
ajouté. Syntaxe, lint et conservation sémantique après formatage sont vérifiés.
Les suites produit inchangées ne sont pas relancées et aucun check global
nouvellement vert n'est annoncé. Commit local seulement, sans push/publication.
