# Normales — pilote visuel séparé réussi sur A53, 21 octobre 2026

Le pilote technique de la **référence seule** passe en **5,47 s** : trois images
complètes exactes, 60 dessins préparatoires puis 120 dessins chronométrés,
trois états stables sur 1 105,1 ms. Chaque instantané d'état reste sous 5 ms.
Ce résultat valide le passage du nouveau contrôle sur ce petit banc natif ;
la calibration et le gain du candidat restent inconnus. Three.js reste retenu.

## Contrat et appareil

Accord direct : « Oui, j’accepte ; l’A53 est prêt », question
`call_01b7aeba752846d4b6ea1b3aa065b636`. Il accepte explicitement que la copie
d'image dépasse 5 ms, hors dessins chronométrés, avec coût publié et délai de
10 s. Le lecteur d'état conserve son plafond de 5 ms. Une seule tentative,
budget global de 60 s, aucun réessai. Les anciens refus ne sont pas requalifiés.

Base locale : `018c105568fa07490d399f5de52aecd4cc79ca61`. Plan scellé :
`0a96928dd78bf54a27542627a6ebca67cc2327d93ceafb5537e39c108719fda1`.
Le collecteur vérifié en local est exécuté sans modification.

A53 SM-A536B, Android SDK 36, SunTrail Banc au premier plan ; batterie à 89 %,
température initiale 22,7 °C. APK référence reconnu par SHA-256
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
PID `21942`, identique aux derniers essais : aucune revendication de départ froid.
Quatre tuiles, quatre maillages, treize textures et une géométrie.

## Résultats bornés

| Contrôle                           | Résultat                                                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Images aux numéros 14 / 74 / 194   | Trois SHA-256 exacts, 640 × 480 × 4 octets chacune                                                                  |
| Coût actif des images              | 13,9 / 9,2 / 10,4 ms                                                                                                |
| Lecture de pixels seule            | 6,2 / 5,5 / 7,3 ms                                                                                                  |
| Hachage                            | 4,2 / 2,0 / 2,0 ms                                                                                                  |
| Coût complet des contrôles d'image | 18,4 / 12,3 / 12,4 ms, hors fenêtres de dessin                                                                      |
| Instantanés d'état                 | Maximum 2,8 ms, budget 5 ms conservé                                                                                |
| Série de stabilité                 | Trois lectures sur 1 105,1 ms, mêmes signatures de ressources                                                       |
| Fenêtres de dessin                 | 60 puis 120, aucun delta d'opération lourde, chargement ou réponse                                                  |
| Origine/cache                      | Empreintes admises identiques avant et après                                                                        |
| Sortie                             | Méthodes de rendu/rAF restaurées exactement ; identité APK/PID/premier plan identique ; redirection détenue retirée |

SHA-256 commun des images :
`fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427`.
Empreinte du cache :
`0c76c1501e024bd3af5bbd0c2795f3e1b84f55be3992c66d97940a4af328d9c4`.
Aucun dessin n'est ajouté par la copie d'image ; les numéros correspondent
exactement aux deux fenêtres. Le traitement distant dure environ 2,83 s ;
5,47 s incluent les contrôles hôte et la fermeture du transport.

Le JSON brut contient des listes partagées par les instantanés du banc : les
champs `initial.windows` et les listes analogues dans les contrôles montrent
les deux fenêtres au moment de la sérialisation finale. Ils ne décrivent pas
la liste historique à l'entrée. L'absence de fenêtre préalable est une garde
du collecteur scellé exécutée avant les dessins. Les signatures figées,
la séquence des phases et les échantillons distincts sont contrôlés séparément.
Les données brutes sont conservées sans correction rétrospective.

## Ce que ce succès ne qualifie pas

La stabilité des métadonnées ne prouve ni neutralité de la copie d'image,
ni retour du PSS à son niveau initial. Les lectures de pixels synchronisent
du travail graphique et peuvent modifier la fenêtre suivante malgré leur
exclusion du chronométrage. La calibration indépendante reste nécessaire.

Les durées de soumission et la cadence JavaScript brutes ne sont ni un temps
GPU, ni des images réellement présentées, ni une mesure admise de fluidité.
Aucune comparaison candidat, mémoire totale, autonomie ou étape globale A/B/C
n'est acquise par ce pilote. Les refus antérieurs à 29,8 et 12,8 ms restent
des refus sous leur ancien contrat, sans comparaison de vitesse entre méthodes.

La suite utile est locale : préparer les indicateurs indépendants et les bornes
d'horloge requis par le [protocole de calibration](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md),
puis rendre exécutable sa calibration de cinq paires alternées de 60 s par
question. Le plan existant reste désactivé : aucune comparaison de vitesse
du candidat ne doit précéder cette admission. Le présent accord est consommé ;
aucune nouvelle campagne téléphone n'est lancée dans ce lot.

## Conservation et vérifications

Aucune installation, ouverture forcée, relance, écriture de fichier téléphone
ou modification de réglage. Les autres applications ne sont pas ciblées ;
aucune intégrité exhaustive de leurs données n'est revendiquée.
Les contrôles locaux vérifient les preuves brutes, leurs empreintes, le plan
scellé et la conservation des cinq espaces de travail. Les sources produit
restent identiques : réutilisation des 2 015 tests, types et lint antérieurs,
avec sept défauts historiques de formatage toujours ouverts.

Preuves : `outputs/progressive-terrain/normal-bench-separated-a53-2026-10-21/`.
Archive compacte, sans APK, pack ou clé :
`experiments/bench-separated-a53-2026-10-21/manifest.json`.
