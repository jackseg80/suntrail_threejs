# Lecteur persistant raccordé au pilote — préparation locale du 27 octobre 2026

Le pilote de référence utilise désormais le canal BOOT persistant, avec ses
contrôles de processus et son arrêt. **44 tests locaux passent sur le montage
final.** Un nouveau lanceur natif est préparé avec un accord distinct obligatoire
pour ce lecteur temporaire. Aucun accès A53, installation, copie de fichier
sur téléphone ou modification produit n'a eu lieu pendant cette préparation.

## Raccordement et contrôles

Le lecteur démarre après la préparation et le contrôle d'image de Banc, avant
le début de la capture. Ses quatre réponses remplacent les quatre commandes
unitaires, dans le format BOOT inchangé du collecteur. La minute de rendu,
les images avant/après, les huit ancres et l'analyse restent les mêmes.
Le calcul de précision et la limite de 100 ms ne sont pas assouplis.

Le processus déclaré par le lecteur est contrôlé avant et après la fenêtre :
boot, PID, UID shell 2000, durée de vie et arguments exacts, incluant nonce,
script et chemins `/proc` fixés. Le relevé encadre la ligne de commande par
deux lectures d'identité. Ces contrôles sont hors des dessins chronométrés ;
chacun est limité à 500 ms. Ils ne sont pas rejoués pour chaque ancre.

La boucle attend les commandes avec un délai calculé depuis `/proc/uptime` et
une échéance de 75 secondes ; elle refuse une demande reçue après cette
échéance. `read -t` est décrit dans la
[documentation mksh publiée par AOSP](https://android.googlesource.com/platform/external/mksh/+/refs/tags/android-mainline-12.0.0_r100/src/mksh.1).
La compatibilité de ce montage avec le shell Samsung reste à vérifier. Cette
borne logicielle ne constitue pas une garantie de temps réel pendant une
suspension Android.

À la fin des ancres, le pilote contrôle à nouveau l'identité, demande l'arrêt
et attend l'acquittement ainsi que la fermeture du client local. Il relève
ensuite séparément l'absence du PID distant, sous une seconde. Une présence,
une réponse inconnue, un délai ou un contrôleur encore actif interdisent
l'admission. Aucun signal ni suppression n'est envoyé sur le téléphone.
L'annulation ferme les ressources possédées ; une disparition non confirmée
reste explicitement en attente, même si le client ADB s'est fermé.

## Ce que démontrent les tests

Trois passages complets simulés réussissent : démarrage normal, terrain retardé
et ouverture de Banc nécessaire. Dix-neuf passages complets conservent leurs
refus, dont changement de propriétaire, mauvaise identité/commande, processus
encore présent, dépassements, annulation et absence inconnue. Les contrôles
antérieurs d'APK, cadrage, image finale, transfert, perte de trace et incertitude
d'horloge restent actifs.

Les processus Node, tuyaux et commandes du shell local sont réels. Les
identités Android, les horloges et la fenêtre de 60 secondes de ces passages
sont **simulées**. Les commandes de contrôle encodées et la citation exacte
de la commande de démarrage sont exécutées sur fichiers fictifs locaux. Les
tests vérifient aussi le refus des anciens accords avant toute création de
processus ADB et la nécessité du nouvel accord de lecteur.

Le premier passage du conducteur injecté seul avait passé 29 contrôles. Une
suite suivante a conservé un refus local dans le test d'échéance : code 1 au
lieu du code 75 attendu. Le signal « prêt » a été déplacé après la première
lecture de budget, pour que le test puisse modifier son fichier fictif sans
interrompre cette lecture. La suite finale de 44 tests est verte ; le refus
intermédiaire est conservé. Aucune donnée native n'a été retouchée.

## Plan et limites

Le nouveau plan conserve les plafonds globaux de 150 secondes, la trace
demandée de 70 secondes, la minute nominale de rendu, les 250 ms par ancre et
les contrôles de 5 ms. Il ajoute une seule session de lecteur temporaire ;
aucun fichier de lecteur n'est copié sur l'appareil et aucun APK n'est installé.
Les sources/outils sont scellés avant la demande d'accord. L'autorisation du
pilote v3 est consommée et incompatible avec ce nouveau plan.

Les anciens relevés A53 restent refusés à 152,218 ms. Cette préparation ne
mesure pas une nouvelle précision native, ne valide pas la couverture de la
trace précédente et ne conclut aucun gain candidat. Three.js et l'application
sont inchangés. Les contrôles produit et du canal antérieur inchangés sont
réutilisés après vérification des empreintes ; aucun nouveau résultat global
vert n'est inventé pour les sept écarts de format historiques.

Suite : essai unique explicitement autorisé sur l'A53 réveillé et déverrouillé.
Le pilote ouvre Banc ; arrêt au premier refus et aucun réessai automatique.
Si le nouveau transport passe, l'alignement, puis le contenu FrameTimeline,
la couverture et les pertes devront encore passer avant toute comparaison.
Preuves : [manifeste](experiments/boot-stream-conductor-local-2026-10-27/manifest.json).
