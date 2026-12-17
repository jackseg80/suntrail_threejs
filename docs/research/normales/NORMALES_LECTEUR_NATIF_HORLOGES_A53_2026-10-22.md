# A53 : deux triplets d'horloges acquis, appel isolé trop lent pour les ancres

État vérifié le 22 octobre 2026, base `886b7f31`.

**L'essai unique autorisé réussit.** Le DEX de 4 772 octets fonctionne sur l'A53
SDK 36 sous UID shell 2000 et renvoie les deux triplets attendus. L'appel hôte
complet prend **1 745,3695 ms**, transport compris. Il ne convient donc pas, sous
cette forme, au budget historique de 250 ms par ancre. La disponibilité du lecteur
est acquise dans ce périmètre ; l'alignement natif et la calibration restent ouverts.

## Périmètre réellement exécuté

Accord direct : « Oui, copie et lance l'essai ». Douze commandes, une seule
invocation du lecteur, aucune nouvelle tentative. Le conducteur préparé est
réutilisé sans modification après vérification de ses empreintes et de celle du
DEX. Le plan historique demeure une préparation non autorisée ; l'accord reçu
est enregistré séparément dans les preuves de ce passage.

Vérifications d'entrée : A53 `SM-A536B`, SDK 36, UID 2000, identité de boot.
Un dossier neuf et privé sous `/data/local/tmp/suntrail-clock-<nonce>` est créé,
le DEX y est copié puis rendu non modifiable. Empreinte exacte vérifiée avant et
après l'exécution :
`ad18aebbc3adba3321cbef5e774cff38cacc0290a0df2fbb5c91cf8c6e123c91`.
Nonce, boot et PID propre au lecteur sont vérifiés dans sa réponse. La sortie
standard du lecteur fait 471 octets ; aucune erreur sur son flux d'erreurs.
Le message de transfert ADB réussi est conservé sur son flux d'erreurs et la
copie est admise par son statut puis par l'empreinte distante exacte.

Le processus du lecteur termine avec le code 0. La commande est supervisée par
le timeout appareil de 5 s prévu ; aucun dépassement n'est observé. Le passage
complet dure **2 593,1885 ms**, sous le budget partagé de 60 s. Les fichiers
temporaires sont conservés, comme autorisé. Les éventuels caches créés par le
runtime Android ne sont pas inventoriés. Aucune commande d'installation APK,
de lancement/arrêt/dessin SunTrail, de réglage ou d'accès aux données applicatives
n'est exécutée. L'état des applications n'a pas été audité séparément dans ce lot.

## Résultats bruts et limites

| Observation                                 | Résultat                                   |
| ------------------------------------------- | ------------------------------------------ |
| Enveloppe BOOTTIME du premier triplet       | 9 346 ns, soit 9,346 µs                    |
| Enveloppe BOOTTIME du second triplet        | 1 384 ns, soit 1,384 µs                    |
| Intersection brute MONOTONIC moins BOOTTIME | `[-770604678913195 ; -770604678911811]` ns |
| Largeur de cette intersection brute         | 1 384 ns                                   |
| Écart entre les valeurs des deux compteurs  | Environ 770 604,679 s, soit 8,9 jours      |

Une vérification distincte hors ligne reconstruit les intervalles en entiers
BigInt depuis la sortie brute et retrouve ces valeurs. Elle vérifie les douze
reçus, leurs flux et empreintes, les ordres d'appel, l'accord et les contrôles
d'identité/fichier finaux. Les 17 tests locaux précédents sont réutilisés après
vérification du montage scellé et de l'artefact exécuté.

L'écart observé confirme que la simple égalité des valeurs BOOTTIME/MONOTONIC
ne pourrait pas être utilisée pour ces lectures. Il ne prouve pas encore leur
relation avec le domaine exact de SurfaceFlinger Samsung ou du navigateur.
La largeur brute de 1 384 ns n'est pas une précision physique qualifiée : résolution,
quantification, namespace, dérive et encadrement de toute une fenêtre restent à
traiter. Deux triplets adjacents ne remplacent pas les quatre à huit triplets
prévus autour d'une fenêtre complète. Aucune conversion native ancienne n'est faite.

Le temps hôte de 1,75 s inclut démarrage du processus, vérifications, lecture,
sérialisation et transport. Il n'isole pas la contribution de chacun. Les quelques
microsecondes des enveloppes internes ne rendent pas l'appel hôte admissible
sous 250 ms. Le plafond de 10 s de ce pilote de disponibilité ne remplace pas
le plafond de 250 ms des futures ancres ; aucune garde n'est assouplie après coup.

## Décision et suite

Conserver ce passage réussi comme preuve de disponibilité. Ne pas utiliser ce
lanceur à chaque ancre ou pendant un rendu : son coût hôte est incompatible avec
le montage prévu. La prochaine préparation locale doit permettre de démarrer
le lecteur une seule fois hors fenêtre et d'obtenir ensuite des réponses bornées,
sans anticiper que cela suffira à respecter les budgets réels.

Il restera à qualifier ce transport, les domaines/précisions physiques et le
raccordement navigateur avant les fenêtres longues puis la calibration. Aucun
nouveau lecteur ou pilote n'est exécuté automatiquement dans ce lot. Les succès
et refus antérieurs sont conservés. Three.js reste retenu ; ni FPS, ni gain
candidat, ni PSS, ni comparaison moteur ne sont ajoutés.

Sources produit et dépendances inchangées ; contrôles produit réutilisés, sept
écarts de formatage historiques persistants, aucun check global vert revendiqué.
Cinq espaces et travaux étrangers contrôlés avant commit local. Aucun push.

Preuves : `outputs/progressive-terrain/normal-native-clock-reader-a53-2026-10-22/` ;
originaux du conducteur et du passage conservés dans
`outputs/progressive-terrain/normal-native-clock-reader-local-2026-10-22/native-pilot/`.
Archive compacte : `experiments/native-clock-reader-a53-2026-10-22/manifest.json`.
