# A53 : lecteur persistant disponible, deux demandes sous 250 ms

État vérifié le 22 octobre 2026, base `4e47a37f`.

**Le pilote autorisé réussit une fois.** Après un démarrage unique de
**630,0363 ms**, les deux demandes complètes prennent **3,1074 et 2,3119 ms**,
sous le plafond de 250 ms chacune. L'arrêt est acquitté, l'enfant ADB termine
avec le code 0, le flux d'erreurs reste vide et les contrôles finaux passent.
Cette disponibilité et ce budget sont établis pour ce passage ; aucune
calibration, précision physique ou amélioration de SunTrail n'en découle.

## Déroulement et conservation

Accord direct enregistré : « Oui, copie et lance le pilote ». Le conducteur et
le DEX préparés sont exécutés sans modification après contrôle des empreintes.
Le plan de préparation antérieur reste non autorisé dans son historique ; le
nouvel accord est conservé séparément pour ce seul passage.

L'A53 `SM-A536B` répond en SDK 36 sous UID shell 2000. Le boot est conservé.
Onze commandes auxiliaires ADB vérifient les entrées, créent un dossier privé
neuf, copient le DEX, le rendent non modifiable et vérifient les sorties. Un seul
processus ADB supplémentaire porte le flux `shell -T`, avec timeout appareil
configuré à 15 s. Un seul lecteur est démarré ; il répond à deux commandes de
relevé puis à l'arrêt. Son PID déclaré reste 8618 dans les quatre réponses.

Le DEX de 8 132 octets garde son empreinte avant et après :
`3d31f63a6e9a3f0cad61a06386ea0b7b15652a6a44b60e8297c0a00f88c9413b`.
Le dossier conservé est
`/data/local/tmp/suntrail-clock-stream-50b8e427fc240089cdae616401c8d736`.
La commande de transfert ADB réussie écrit son message sur stderr ; celui-ci
est conservé, le statut et l'empreinte de la copie sont vérifiés. Le flux propre
au lecteur demeure sans erreur. Aucun réessai, nettoyage ou nouvelle commande
téléphone n'est exécuté après ce passage.

Le passage complet dure **2 406,3136 ms**, sous les 60 s prescrites. Les réserves
avant copie et avant démarrage passent. Aucun APK, réglage, accès aux données
applicatives ou commande de lancement/arrêt/dessin SunTrail n'est envoyé. Les
éventuels caches propres au runtime Android ne sont pas inventoriés et l'état
des applications n'est pas audité séparément.

## Mesures vérifiées

| Observation                             | Résultat                                    |
| --------------------------------------- | ------------------------------------------- |
| Démarrage jusqu'à disponibilité         | 630,0363 ms, hors relevés                   |
| Première demande complète               | 3,1074 ms                                   |
| Seconde demande complète                | 2,3119 ms                                   |
| Acquittement d'arrêt / enfant ADB       | Reçu / code 0, aucune sortie supplémentaire |
| Enveloppes BOOTTIME des quatre triplets | 2 846, 1 077, 1 808 et 192 ns               |
| Durée globale                           | 2 406,3136 ms                               |

Les coûts des demandes sont pris autour de leur appel complet par le conducteur,
avec décodage et conservation du client ; le démarrage n'y est pas caché. Le
contrôle des 250 ms demeure strict, sans réessai favorable ni préchauffage des
lectures. Deux demandes courtes n'établissent pas encore une distribution de
coûts, la stabilité sur 60 s ou la neutralité de cette instrumentation.

Une vérification distincte hors ligne recalcule les quatre triplets en BigInt,
compare les valeurs exactes aux résultats Python et vérifie les séquences
0/1/2/3, nonce, boot, PID déclaré, SDK, UID et monotonie. Elle contrôle les onze
reçus auxiliaires, les empreintes de leurs flux et les contrôles finaux de boot
et fichier. La source du conducteur et le client scellé restent identiques ;
les 50 cas locaux précédents sont réutilisés sans répétition.

L'intersection brute MONOTONIC moins BOOTTIME est
`[-770604678912618 ; -770604678912426]` ns, largeur 192 ns. Cette largeur n'est
pas une précision physique qualifiée : résolution, quantification, namespace,
dérive et relation au domaine SurfaceFlinger/navigateur restent inconnus. Les
quatre triplets adjacents n'encadrent pas une fenêtre de rendu de 60 s.

Le reçu générique `closed.json` conserve `nativeAndroidVerified: false` car le
client de tuyaux ne qualifie pas lui-même son environnement. Le résultat du
conducteur natif et les reçus ADB établissent ici le passage réel du protocole ;
aucun ancien drapeau n'est modifié pour inventer une qualification physique.

## Décision et suite

Le lecteur maintenu ouvert respecte le budget de demande dans ce pilote. Il
retire l'incompatibilité pratique constatée pour l'appel isolé à chaque ancre.
Aucun facteur d'accélération, effet causal sur les coûts de démarrage ou gain
de fluidité n'est calculé depuis ces deux essais de portée différente.

La prochaine préparation locale est le raccordement des réponses au collecteur
d'ancres, avec identité d'horloge hôte commune, domaines/précisions explicites,
et refus tant que leurs bornes physiques ne sont pas qualifiées. Les futures
ancres devront entourer une vraie fenêtre et ne pas réutiliser ces quatre valeurs
comme si elles provenaient d'un autre instant. La stabilité/coût, la continuité
longue et la calibration restent ensuite nécessaires avant la comparaison.
Aucune nouvelle fenêtre, nouvelle demande native ou campagne n'est lancée ici.

Three.js reste retenu. Aucun FPS, PSS, présentation appariée par dessin ou gain
candidat ajouté. Sources produit et dépendances inchangées, contrôles produit
réutilisés et sept écarts historiques de formatage conservés. Les cinq espaces
et travaux étrangers sont vérifiés avant commit local ; aucun push.

Preuves : `outputs/progressive-terrain/normal-clock-stream-pilot-a53-2026-10-22/` ;
originaux dans `outputs/progressive-terrain/normal-clock-stream-pilot-local-2026-10-22/native-pilot/`.
Archive compacte : `experiments/clock-stream-pilot-a53-2026-10-22/manifest.json`.
