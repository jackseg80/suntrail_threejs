# Pilote A53 du lecteur persistant préparé et vérifié localement

État vérifié le 22 octobre 2026, base `e17d6d4c`.

**Le pilote est prêt localement : 14 nouveaux tests passent.** Les 36 cas du
lecteur et du client sont réutilisés après contrôle des empreintes. Aucun ADB
n'est exécuté et aucun téléphone contacté dans ce lot. Le nouveau DEX de
8 132 octets est inchangé ; il n'a pas encore été copié sur l'A53.

## Essai concret préparé

Le conducteur exige un accord explicite lié au périmètre
`one-native-clock-stream-pilot-v1`, à l'A53 `R5CT309CGAV` et au DEX :
`3d31f63a6e9a3f0cad61a06386ea0b7b15652a6a44b60e8297c0a00f88c9413b`.
L'accord est contrôlé avant la création du dossier d'essai et avant toute action
sur le téléphone. Les sources d'exécution et le binaire sont vérifiés avant usage.
Le plan courant reste `prepared-not-authorized` et conserve l'accord vide.

Le passage proposé suit cet ordre :

1. État ADB, modèle `SM-A536B`, SDK 36, UID shell 2000, identité de boot.
2. Vérification du temps restant, dossier neuf privé sous
   `/data/local/tmp/suntrail-clock-stream-<nonce>`, copie du DEX et permission 444.
3. Contrôle de l'empreinte, puis un seul flux `adb shell -T` sans pseudo-terminal,
   supervisé par le timeout appareil configuré à 15 s.
4. Réponse `ready` en 10 s au maximum, hors relevés. Deux demandes de relevé,
   chacune bornée à **250 ms**, décodeur et conservation locale compris. Chaque
   réponse contient deux triplets BOOT/MONO/BOOT, soit quatre dans le passage.
5. Commande d'arrêt acquittée, PID déclaré constant, sortie du processus hôte 0,
   flux d'erreurs vide et absence de sortie supplémentaire.
6. Identité de boot et empreinte du DEX vérifiées après la fermeture réussie.

Le budget partagé reste 60 s. Avant copie et avant démarrage, 18 s au moins doivent
rester pour le processus et la réserve hôte. Une erreur termine le passage ;
aucune demande supplémentaire, contrôle final ou tentative de récupération n'est
envoyé sur le téléphone après un refus. Le fichier et le dossier sont conservés.

Aucun APK, lancement/arrêt/dessin SunTrail, réglage, accès aux données applicatives
ou effacement n'est prévu. Banc n'a pas besoin d'être affiché. Les caches propres
au runtime Android restent possibles. La lecture d'état du pilote ne constitue
pas une qualification thermique, énergétique ou d'absence de veille.

## Délais, sorties et arrêt

Le client et le décodeur validés sont repris identiques. Le conducteur vérifie
aussi le temps complet de chaque demande jusqu'à son retour ; une valeur au-delà
de 250 ms refuse le passage. La durée de démarrage, les coûts des deux demandes
et la durée totale seront publiés séparément. Un dépassement ne sera pas rattrapé
par un réessai ou un préchauffage.

Les commandes ADB auxiliaires conservent leurs sorties avec une limite cumulée
de 64 Kio par commande ; le lecteur conserve ses limites de 4 Kio. Les reçus
portent les arguments, bornes d'horloge hôte, empreintes, statut et erreur.
Une sortie trop grande conserve seulement son préfixe reçu. Les écritures locales
ne sont pas préemptibles ; un contrôle au retour n'est pas une garantie absolue
de durée du disque. Le délai de création du processus hôte ne devient pas une
propriété physique qualifiée par ces tests.

En cas d'échec, seul l'enfant hôte créé par le conducteur est terminé. Cela ne
prouve pas, à lui seul, l'arrêt Android. Le timeout de 15 s vise uniquement le
nouveau processus lecteur ; son comportement réel, notamment à travers une veille
système, n'est pas encore qualifié. Après succès, l'acquittement et la sortie 0
devront être observés dans ce montage ADB, pas supposés depuis la JVM locale.

## Tests locaux

Dix tests de conducteur utilisent un appareil simulé : chaîne complète avec une
vraie JVM locale, refus d'autorisation avant toute action, mauvais SDK, dossier
déjà présent, transfert échoué, empreinte incorrecte, relevé tardif, sortie après
acquittement, boot final changé et réserve insuffisante. Les appels simulés et
les preuves de flux sont conservés ; leurs résultats natifs restent faux.

Quatre tests supplémentaires exercent l'adaptateur de processus : sortie normale,
statut non nul avec stderr conservé, dépassement des 64 Kio et délai dépassé.
L'appel à ADB est intercepté avant création du processus et remplacé par un enfant
Python local. Les fichiers `execution-kind.json` identifient explicitement ce
remplacement : aucun de leurs reçus ne constitue une observation téléphone.

Les 14 tests passent dans l'environnement Windows normal requis par les tuyaux
asynchrones. L'ancien blocage local en bac à sable reste conservé dans son lot ;
aucun ancien essai A53 n'est rejoué. Les 36 cas Java/Python précédents ne sont
pas relancés : code, classes de test et DEX restent identiques selon leurs pins.

## Portée et prochaine action

Après accord spécifique pour ce nouveau fichier, lancer le conducteur une fois.
Le pilote cherchera uniquement à établir la disponibilité du flux natif, la
fermeture propre et le respect des 250 ms pour ces deux demandes. Il ne mesure
aucun rendu SunTrail et ne démontre pas la neutralité instrumentale.

Précision physique, namespaces, dérive, relation à SurfaceFlinger et au navigateur,
ancres encadrant une vraie fenêtre, continuité 60 s et calibration restent ouverts.
Ni FPS, ni mémoire PSS, ni gain candidat ne sont ajoutés par cette préparation.
Les succès précédents restent valables dans leur périmètre ; Three.js est conservé.

Sources produit et dépendances inchangées ; contrôles produit réutilisés et sept
écarts de formatage historiques persistants, sans nouveau check global vert.
Cinq espaces et travaux étrangers vérifiés avant commit local ; aucun push.

Preuves : `outputs/progressive-terrain/normal-clock-stream-pilot-local-2026-10-22/`.
Archive compacte : `experiments/clock-stream-pilot-local-2026-10-22/manifest.json`.
