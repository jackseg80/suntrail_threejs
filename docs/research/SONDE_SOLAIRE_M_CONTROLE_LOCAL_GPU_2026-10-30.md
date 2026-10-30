# Sonde solaire M — contrôle local actuel avec GPU

Le contrôle fonctionnel des artefacts A/M actuels est réussi le 30 octobre 2026
avec le GPU du PC. **Aucune modification du moteur ou des APK n'a été nécessaire.**
Le refus de préparation documenté dans le lot précédent est levé pour ce nouvel
environnement local ; il reste conservé et n'est pas reclassé comme succès.
M demeure désactivé par défaut, sans nouvelle qualification A53 ou publication.

## Diagnostic du refus

Les traces existantes de A montraient 94 tuiles actives chargées, mais une file
agrégée encore occupée par le préchargement. Les 37 clés de préchargement étaient
distinctes : elles ne prouvaient pas une boucle de rechargements.

Une observation distincte de la première étape, limitée à la référence, utilise
un plafond diagnostic de 90 secondes, sans comparaison M ni chronométrage
solaire. La file devient calme et le reste plus de trois secondes en
**22,26 secondes**, donc avant le délai initial de 45 secondes. Tous les
adaptateurs de test sont retirés et le navigateur fermé. Le plafond diagnostic
n'est ni un nouveau critère de qualification, ni la raison d'une admission.

Cette observation relève explicitement **SwiftShader**, un rendu graphique
logiciel. Une vérification séparée sur page vide confirme que le navigateur
peut utiliser la **NVIDIA GeForce RTX 4080 Laptop GPU**, via l'argument de
lancement local `--use-angle=d3d11`. Aucun réglage Windows, pilote, préférence
produit ou fichier APK n'est modifié.

Ces faits écartent un blocage permanent dans le passage observé. Ils ne prouvent
pas que SwiftShader explique à lui seul chaque refus antérieur : les passages
et la charge du PC ne constituent pas une comparaison causale contrôlée.

## Vérification fonctionnelle A/M

Les sorties web exactes déjà vérifiées dans les deux APK signés sont servies
localement, avec le même pack Suisse réel, sans copie du pack ni accès externe.
Les deux variantes utilisent explicitement le GPU identifié, vérifié dans les
captures avant et après. Le protocole de préparation et de trajet reste celui
du contrôle historique : cinq étapes communes, file calme trois secondes,
délai de 45 secondes inchangé à chaque attente, échauffement de 20 secondes,
puis trajet prescrit de 60 secondes. Les calculs solaires restent **hors** de
la fenêtre de déplacement.

| Contrôle | Résultat |
| --- | --- |
| Variante A désactivée / M activée | Conforme |
| Cinq étapes, file calme à chacune | Réussi pour A et M |
| Terrain physique avant / après le trajet | Identique : 80 puis 86 rasters, empreintes et métadonnées appariées |
| Profil, origine et poses prescrites | Identiques entre A/M ; poses de rendu contrôlées |
| Altitudes des trois points solaires | Exactement identiques |
| Résultats solaires avant et après | Exactement identiques entre A et M, lots répétés stables |
| Erreurs JavaScript et bornes des lectures du pack | Aucun défaut relevé |
| Adaptateurs, contextes navigateur et serveur | Retirés ou fermés |

Les captures montrent la carte réelle et le relief de Grindelwald. Elles ne
constituent pas une validation visuelle exhaustive ou sur téléphone.
Les sources produit, données et artefacts signés restent inchangés ; leurs
empreintes sont contrôlées. Les suites de 2 033 tests par mode, TypeScript et
lint du lot d'intégration restent réutilisables, sans relance gratuite ni
nouvelle déclaration de format global vert.

## Décision et suite

Le contrôle local actuel permet de poursuivre la préparation du complément
appareil A/M avec ces mêmes artefacts. **Il ne décide pas de l'activation générale
de M.** Une seule paire locale est exécutée, sous une caméra prescrite. Les
temps de soumission CPU/RAF conservés ne sont pas des FPS présentés, ni une
mesure d'autonomie, de mémoire native ou de fluidité tactile sur A53.

La suite est de lier le protocole complémentaire aux nouveaux artefacts, à
l'identité de l'application entrante et à sa restauration vérifiée. Le runner
appareil n'est pas encore préparé et aucun nouvel essai appareil n'est autorisé.
Les anciens accords et le runner RG ne valent pas pour ce complément. Les
répétitions/scènes, interactions solaires pendant l'usage, gestes réels, hors
ligne, contrôles mémoire applicables et périmètre S23 restent ouverts selon le
rapprochement du plan. Aucun critère historique n'est abaissé par ce contrôle.

Capsule : `outputs/progressive-terrain/solar-envelope-preload-diagnosis-local-2026-10-30/`.
Observation `browser-attempt-1/diagnosis.json`, détection `gpu-check.json`,
contrôle apparié `hardware-browser-attempt-1/browser-quality.json` et deux
captures. Les [preuves compactes](experiments/solar-envelope-preload-diagnosis-local-2026-10-30/manifest.json)
conservent les scripts et les résultats ; aucun pack, APK ou segment binaire
n'est ajouté à Git.

Suite locale : le [complément A53](SONDE_SOLAIRE_M_PREPARATION_A53_2026-10-30.md)
reprend les quinze paires prévues et prépare le contrôle d'identité entrant en
lecture seule. Le coordinateur de campagne complète reste à préparer ; aucun
accord d'installation n'est déduit de ce contrôle local.
