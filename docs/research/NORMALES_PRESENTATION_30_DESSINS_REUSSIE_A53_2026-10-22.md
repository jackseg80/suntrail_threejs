# A53 : pilote de30dessins et progression de présentation réussis

État vérifié le 22 octobre 2026. HEAD entrant395b8a786eb325ca5d9d33e6951ae6f10ed7d05e.

Le pilote court réussit une seule fois :30dessins soumis, compteur renderer+30,
images exactes avant/après et24nouveaux horodatages effectifs dans l'historique de
la couche Android ciblée. La méthode observe une progression pendant l'essai.
Ce n'est ni une comparaison du candidat, ni une mesure FPS, ni une admission de
calibration. Three.js reste retenu ; aucun gain global de fluidité n'est démontré.

## Contrat accepté

L'utilisateur répond « Oui, accepte et teste » au changement de contrat préparé.
Le plan natif neuf conserve cet accord ; la proposition historique non autorisée
reste inchangée. Contrat surfaceflinger-draw30-progress-reference-v2 : relevés
complets avant/après hors dessins plafonnés à1000ms avec coûts publiés, garde
légère stricte5ms, image complète hors dessins10s,30dessins maximum en5s,
session60s et lectures Android16Kio/250ms. La fenêtre des deux lectures encadrant
le rendu a une enveloppe10s déclarée ; le plafond1s du contrôle statique précédent
n'est pas appliqué ni réinterprété. Pas de réessai, préchauffage ou installation.

Le runtime proposé et son bundle vérifié équivalent sont réutilisés sans changement.
L'accord est contrôlé avant toute opération native. Les anciens refus, dont le
snapshot12ms sous l'ancien contrat5ms, restent refusés et ne sont pas requalifiés.

## Identité et déroulement

A53 réveillé, déverrouillé, Banc déjà au premier plan. APK de référence identique
avant/après :7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde.
Processus, début de vie, fenêtre et propriétaire de la couche buffer recoupés avant
l'évaluation. Page exacte https://localhost/app.html?mode=test, loader/frame et
contexte unique liés ; le module d'état était déjà chargé. Pas de navigation,
reconstruction, lancement/arrêt d'application ou nouvelle variante.

Ordre : image avant, historique avant,30appels directs du renderer sur sa scène et
caméra existantes via RAF, pause250ms, historique après, image après, identité native
finale puis nettoyage. Aucun hook global renderer/RAF remplacé. Ressources, caméra,
fenêtres de mesure et signatures complètes demeurent identiques.

| Observation                                  | Valeur rapportée                            |
| -------------------------------------------- | ------------------------------------------- |
| Dessins soumis / compteur renderer           | 30 /+30, de14 à44                           |
| Séquence de dessins                          | 290,30000001192093ms, hors relevés complets |
| Métadonnées des images avant/après           | 0,699999988079071 /0,3999999761581421ms     |
| Images complètes avant/après                 | 76,10000002384186 /21,30000001192093ms      |
| Copie de pixels avant/après                  | 29,19999998807907 /6ms                      |
| Métadonnées immédiatement autour des dessins | 0,5 /0,09999996423721313ms, hors intervalle |
| Lectures Android avant/après                 | 115,5355 /115,3858ms                        |
| Écart entre fins des lectures                | 1052,9006ms, sous enveloppe10s du pilote    |
| Durée globale, nettoyage compris             | 5801,9313ms                                 |

Les deux images de640×480ont le hash exact attendu :
fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427.
Les contrôles d'image ne redessinent pas la scène ; le compteur+30correspond à la
séquence demandée. Les timings de soumission synchrone sont conservés sans les
présenter comme temps GPU ou benchmark représentatif. Le plafond5ms de la garde
légère n'a pas été dépassé selon le contrôle exécuté ; les durées individuelles de
cette garde ne sont pas journalisées, ne pas publier un maximum observé inventé.

Les relevés complets sont ici inférieurs à5ms, mais ce passage n'est pas un essai
A/B des deux observateurs et n'isole aucune cause de cette différence avec12ms.
Ne pas attribuer cette variation à une accélération du moteur ou effacer le refus
antérieur. Le coût des images reste nettement visible et sa perturbation non calibrée.

## Progression observée et limites

L'historique passe de8à32instants effectifs distincts, soit24nouveaux, sans valeur
non résolue utilisée pour fabriquer un résultat. Une vérification distincte
hors ligne reconstruit les ensembles depuis les textes bruts en entiers BigInt et
retrouve le même résultat ; les valeurs utilisées comme nombres JS sont exactement
représentables dans ce passage. Les15instants du précédent contrôle statique ne
servent pas de référence à cette nouvelle capture.

Cette progression est observée sur la couche propriétaire pendant l'essai de30dessins.
Sans jeton reliant chaque dessin à une présentation et sans mapping qualifié des
horloges JS/compositeur, on ne peut pas dire que24des30dessins ont été présentés,
ni compter6images perdues. Le taux de pertes, les FPS et le gain candidat ne sont
pas déterminés. La même image avant/après vérifie le
contenu terminal, pas le contenu de chaque présentation intermédiaire.

Le signal de présentation progresse désormais dans le pilote ; son indépendance
physique, son coût perturbateur, l'alignement des horloges et sa continuité sur60s
restent à qualifier. Le succès court ne rend pas les cinq paires de calibration
ou les comparaisons A/B automatiquement admissibles. La prochaine étape est la
calibration de méthode, avec ses prérequis d'horloge et de coût, avant candidat.
Aucune campagne longue ou autre essai téléphone lancé dans ce lot.

## Conservation

Client CDP fermé et seule redirection créée supprimée sans erreur. APK et identité
native finale identiques aux contrôles initiaux. Aucun fichier téléphone, réglage,
reset, installation ou app de production modifié. Les compteurs de diagnostic et
de dessins en mémoire de Banc évoluent comme prévu, sans effacement de données.

Les11tests locaux déjà validés sont réutilisés après empreintes inchangées ; le
pilote natif porte sur le bundle correspondant. Sources exécutées et formatées
vérifiées équivalentes, lint local passé. Sources produit, APK/pack et cinq espaces
préservés ;2 015tests produit et TS/lint réutilisés, sept défauts de format historiques
restent ouverts. Pas de check global produit vert revendiqué. Dumps globaux
étrangers à Banc conservés seulement localement avec empreintes ; preuves ciblées,
images sous forme de hash, reçus et sources archivés sans APK/pack/binaire. Commit
local seulement, aucun push.

Preuves : outputs/progressive-terrain/normal-presentation-split30-a53-2026-10-22/ ; archive compacte :
docs/research/experiments/presentation-split30-a53-2026-10-22/manifest.json.
