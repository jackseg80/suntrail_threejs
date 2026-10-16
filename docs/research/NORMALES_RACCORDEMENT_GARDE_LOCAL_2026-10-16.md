# Normales — raccordement local du garde caméra, 16 octobre 2026

**Le garde caméra allégé fonctionne maintenant dans les deux assemblages réels
de diagnostic, y compris dans leur application Web compilée et minifiée. Les
transitions 2D/3D, compteurs et restaurations passent. Aucun APK n'est construit,
aucun téléphone accédé et aucun nouveau gain de performance n'est mesuré.**

Ce lot part de `7d1f69a8` et raccorde le candidat du
[banc des gardes](NORMALES_COUT_HOOKS_RENDU_LOCAL_2026-10-16.md). Les 29 tests et
60 contextes de ce banc sont réutilisés par empreintes, sans nouveau benchmark.
Three.js reste le moteur, le produit est inchangé et RG/gardes reste expérimental.

## Raccordement réalisé

Le garde était auparavant injecté comme une fonction du pilote hôte. Le nouveau
plugin de laboratoire l'importe dans le véritable module `terrain.ts`, après les
contrôles de résidence/contenu/horloge existants. Le même garde est utilisé pour
la référence et le candidat RG/gardes : il ne devient pas une variable différente
entre les deux versions à comparer.

L'interface `__residencyDiagnostic.view` est créée seulement avec `mode=test`.
Elle est figée et porte la révision `camera-scratch-checks-v1`, avec les méthodes
`start` et `stop`. Une dépendance absente ou une interface déjà présente est
refusée. Le petit adaptateur hôte appelle cette interface et refuse une révision
absente ou incorrecte ; il n'injecte plus une deuxième copie du garde dans la page.

Le démarrage et l'arrêt du garde, les poses exposées, contrôles de propriétaires,
calculs caméra et callbacks d'horloge gardent les comportements déjà qualifiés.
Le helper candidat et le contrôleur d'horloge sont importés inchangés, vérifiés
par SHA. Les lecteurs `ready`, `snapshot` et `fingerprint` restent raccordés.
Le manifeste 5 ms et son contrat ne sont pas modifiés.

Il s'agit d'un assemblage isolé sous `outputs/`, pas d'un changement de `src/`,
de la production Android ou des anciennes APK/campagnes. Aucun lanceur natif
exécutable n'est ajouté et aucun ancien lanceur n'est réactivé.

## Vérifications acquises

| Contrôle                                                           | Résultat                                                                                         | Portée                                                                                                                           |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript complet avec les substitutions de diagnostic en mémoire | Zéro diagnostic dans les deux variantes ; 4 fichiers virtuels en référence, 11 en candidat       | Typage des vrais modules assemblés, sans réécrire le produit                                                                     |
| Tests d'intégration des vrais modules                              | 3 tests passent par variante                                                                     | Interface absente hors test, identité de révision, lecteurs conservés, 100 callbacks composés, refus 2D/révision et restauration |
| Compilation Web complète                                           | 55 fichiers par variante, environ 2,30 Mo chacun                                                 | Vraie entrée `app.html`, plugins RG/gardes et PWA existants, code minifié, sans copie de pack ni création d'APK                  |
| Démarrage du vrai Web compilé                                      | Les deux variantes démarrent sans erreur de page ; interfaces absentes hors `mode=test`          | Chromium installé, ANGLE/SwiftShader, profil isolé et réseau externe bloqué                                                      |
| Parcours d'interface                                               | 2D→3D→2D passe par les vrais boutons dans les deux variantes                                     | Zoom effectif 14 vérifié avant l'action ; bouton bas zoom jamais forcé                                                           |
| Caméra, horloge et restauration                                    | Un appel via l'adaptateur hôte, puis trois cycles par variante ; 12 rendus contrôlés par fenêtre | Comptages exacts, poses indépendantes, corruption détectée, caméra/matrices/demande/hooks restaurés et zéro erreur GL observée   |

Les tests de modules utilisent un conducteur de callbacks simulé et de vrais
objets Three.js. Le contrôle Web suivant utilise le véritable renderer, la scène,
la caméra, les contrôles et la boucle de l'application compilée. Les rendus de
ce contrôle sont forcés pour vérifier le raccordement : leurs comptes ne sont
pas des FPS de navigation ou des présentations Android.

Le réseau externe est bloqué et aucun pack n'est installé dans ce profil local.
La couverture terrain, les rasters finaux, les chargements et le comportement
hors ligne avec un pack complet ne sont donc pas qualifiés par ce smoke test.
La PWA est compilée ; les service workers sont bloqués dans le contexte de test.
Les assets publics ne sont pas recopiés dans les sorties locales. Cette compilation
n'est pas une préparation de release ou une validation de son packaging.

## Corrections du banc et arrêts conservés

Les premiers essais restent dans l'archive ; aucun n'est présenté comme passé.

- Le premier lancement Vitest s'arrête avant tout test sur un renommage temporaire
  refusé par le sandbox. Les essais suivants utilisent l'environnement local autorisé.
- Un premier renderer de test était un objet simple : l'état réactif du produit
  l'enveloppait, mais le test appelait sa référence brute. Le garde refusait donc
  correctement le mauvais propriétaire. Le banc utilise désormais une instance
  de classe et les propriétaires de l'état, avec nettoyage en `finally`.
  Aucun garde n'a été affaibli. Les premiers résultats 2/3 par variante sont conservés.
- Une configuration de compilation minimale omettait le plugin PWA requis par
  `virtual:pwa-register`. La compilation qualifiée fusionne la configuration
  complète existante ; cet arrêt ne venait pas du garde caméra.
- Le premier profil frais reste au zoom éloigné par défaut : l'interface refuse
  intentionnellement la 3D au LOD ≤ 10. Ajouter des clés individuelles de réglages
  n'a pas changé ce profil, car ce n'est pas leur format de stockage réel.

### Point de préparation à reprendre avant tout futur pilote natif

`loadSettings()` lit **un objet JSON `suntrail_settings`**, avec la version
`5.10.0`, `MAP_SOURCE` et `PERFORMANCE_PRESET`. Les valeurs `LAST_ZOOM`, `LAST_LAT`,
`LAST_LON` et `IS_2D_MODE` appartiennent à cet objet. Les écrire comme des clés
localStorage séparées ne garantit pas le profil chargé par l'application.

Le contrôle Web final crée cet objet dans son propre profil et exige que le
**zoom réellement chargé soit 14** avant d'actionner la 3D. Il n'active pas un
mode Pro, ne force pas un bouton désactivé et ne modifie pas le code produit.

L'ancien conducteur natif possède lui aussi une préparation par clés séparées.
Elle devra être réauditée avant une future utilisation. Cela ne réécrit ni ne
réhabilite les anciennes campagnes : leurs snapshots enregistrés restent les
preuves de leur profil réellement observé. Le prochain conducteur devra préparer
le JSON structuré, puis vérifier les valeurs effectives de la scène, sans
dépendre silencieusement des réglages présents à l'entrée.

## Décision et suite

**Le raccordement fonctionnel local est acquis. L'assemblage n'est pas prêt pour
une nouvelle comparaison mémoire/fluidité A53.** Le gain local précédent du coût
du garde reste limité à son banc ; il n'est pas remesuré ou extrapolé ici.

La prochaine action locale justifiée est de fiabiliser la préparation des réglages
et leur vérification effective pour un futur conducteur, tout en préservant
l'entrant. Le refus historique à 5,6 ms contre 5 ms reste clos. Préparation des
empreintes, retour mémoire, coût/horloges natifs, collecte PSS et présentations
attribuées restent ouverts. Un nouveau protocole appareil ne sera justifié que
par une question et des critères définis avant l'essai, pas par ce raccordement seul.

Sources, résultats individuels et corrections du banc sont conservés dans
[l'archive](experiments/normal-render-hooks-wiring-local-2026-10-16/manifest.json).
Les sorties compilées restent locales et sont décrites par leurs empreintes ;
aucun APK, pack, donnée utilisateur ou contenu d'environnement n'est archivé.
Syntaxe, lint et conservation sémantique après formatage sont vérifiés. Les cinq
espaces Git et les travaux étrangers sont préservés. Aucune suite produit globale
inchangée relancée, aucun push ou publication.
