# Lecteur d'horloges persistant : échanges locaux validés

État vérifié le 22 octobre 2026, base `9831d66e`.

Un lecteur séparé reste désormais ouvert entre plusieurs demandes de relevés.
Le démarrage et la confirmation de disponibilité précèdent les échanges ; une
commande d'arrêt est acquittée avant la fermeture. **20 cas Java et 16 tests Python
passent localement.** Le DEX Android de 8 132 octets est compilé hors ligne.
**Aucun accès téléphone, APK ou changement produit dans ce lot.** Le coût réel
sur A53 et l'admission des horloges restent inconnus.

## Problème traité

Le lecteur isolé précédent fonctionne sur l'A53, mais son appel hôte prend
1 745,3695 ms. Cette durée inclut plusieurs coûts et ne permet pas son usage sous
le budget de 250 ms par ancre. Le nouveau montage sépare le démarrage unique des
demandes suivantes, sans changer cette limite et sans annoncer un gain natif.

## Protocole et acquisition

`ClockStream` conserve les deux appels Android du lecteur précédent. Le code
`ClockTriplets`, son décodeur et les sept tests du décodeur sont repris avec
empreintes identiques. Aucun ancien lecteur ou passage natif n'est modifié.

Une réponse `ready` lie le nonce, le boot et le PID déclaré. Chaque commande
`S nonce sequence` demande exactement deux triplets BOOT/MONO/BOOT. Le boot est
contrôlé autour de l'acquisition ; la monotonie est aussi vérifiée entre demandes.
Huit demandes au maximum sont permises. `Q nonce sequence` obtient une réponse
`stopped`, puis le processus termine. Aucune lecture d'horloge n'est faite pour
préparer ou préchauffer le premier relevé.

Les commandes sont ASCII et bornées à 80 octets ; les réponses à 4 Kio. Un nonce,
numéro de séquence, boot ou état incohérent termine le protocole. L'adaptateur
Android conserve SDK 36 et UID shell 2000 comme seuls contexte et identité admis.
Un thread du lecteur prévoit sa sortie après 75 s de veille Java ; cette protection
n'est pas une preuve de borne absolue à travers suspension système ou blocage
du runtime. Le futur lanceur natif devra aussi superviser son propre processus.

Le DEX contient uniquement huit classes de mesure, sans les classes de test :
SHA-256 `3d31f63a6e9a3f0cad61a06386ea0b7b15652a6a44b60e8297c0a00f88c9413b`.
SDK, JDK et D8 déjà présents sont utilisés, sans téléchargement, pack ou cache
Gradle supplémentaire. Le lecteur ouvre seulement les flux standard et l'identité
de boot en lecture ; il ne cible aucune application SunTrail.

## Client et conservation

`client.py` gère les tuyaux d'un processus explicitement fourni par le conducteur.
Il ne découvre pas de téléphone, ne copie pas de fichier et ne contient aucun
lanceur ADB. Il refuse un redémarrage de session et les échanges concurrents.
Le démarrage est plafonné à 10 s ; chaque relevé complet, décodeur et écritures
locales compris, à 250 ms. Les requêtes d'arrêt ont leur acquittement borné et
la sortie du processus doit être propre. Une limite de session hôte de 85 s est
distincte des futurs budgets des fenêtres et du watchdog Android.

Les réponses reçues et les reçus d'horloge hôte sont conservés dans un dossier
neuf. En cas de réponse trop grande, seul le préfixe reçu de 4 Kio est conservé,
sans prétendre avoir gardé le corps complet. Un EOF partiel conserve ses octets.
Le flux d'erreurs est limité à 4 Kio et invalide la session s'il n'est pas vide.
Après échec, aucune nouvelle demande de relevé n'est envoyée. Le client termine
son enfant local ; si celui-ci était ADB, cela ne prouverait pas à lui seul
l'arrêt du processus Android. Aucun tel enfant ADB n'est exécuté ici.

Comme pour les outils précédents, une écriture locale bloquée n'est pas préemptible
par le contrôle effectué au retour ; le plafond vérifié ne devient pas une
garantie absolue du système de fichiers.

## Vérifications et limite de portée

Les 20 cas Java regroupent huit contrôles du code de triplets et douze du
protocole : ordre, limites, commandes mal formées, séquences/nonce invalides,
EOF sans arrêt, huit demandes suivies de l'arrêt, boot changé et absence de
préchauffage. Les tests s'exécutent sur JVM, sans méthode Android réelle.

Les 16 tests Python comprennent les sept tests conservés du décodeur et neuf
tests de tuyaux. Deux essais utilisent le vrai processus JVM et le nouveau cœur
du lecteur : deux demandes espacées puis arrêt, et huit demandes puis arrêt.
Les horloges et le PID 1234 du message sont synthétiques dans ce harness ; ce PID
n'est pas présenté comme une attribution au PID natif. Le client ne relance
pas la JVM entre ces demandes. Les autres cas injectent délai supérieur au budget,
PID/séquence incorrects, dépassement de taille, EOF partiel, stderr et sortie
supplémentaire après acquittement. Les sept refus conservent leurs preuves.

La première suite lancée dans le bac à sable reste bloquée avant la création des
dossiers d'essai Python. Le processus local propre au lot est interrompu, sans
accès téléphone. La même suite passe dans l'environnement Windows normal :
16 tests en 1,981 s. La cause précise du blocage initial n'est pas démontrée ;
elle n'est pas renommée en succès. Journaux Java, dump DEX, reçus d'échanges et
référence du résultat de commande Python sont conservés.

Ce lot valide la mécanique des échanges locaux. Les durées de la JVM locale
ne sont pas comparées aux 1,75 s observées sur Android. Aucun coût A53, précision
physique, namespace partagé avec SurfaceFlinger, dérive, alignement navigateur,
calibration, FPS ou gain candidat n'est qualifié par ces tests.

## Suite

Raccorder ce client au futur pilote A53 borné : transfert du nouveau DEX dans un
dossier neuf, démarrage supervisé, disponibilité hors mesure, deux demandes puis
arrêt acquitté, identité et empreinte conservées. Cette commande native reste
à préparer et à vérifier avant un accord spécifique ; aucun essai ni nouvelle
écriture téléphone n'est demandé par la seule réussite locale de ce lot.
Ensuite seulement, qualifier le transport et les domaines/précisions avant les
ancres entourant une vraie fenêtre, la calibration et la comparaison candidat.

Sources produit et dépendances inchangées : les contrôles produit précédents
sont réutilisés, sept écarts de formatage historiques subsistent. Cinq espaces
et travaux étrangers préservés avant commit local ; aucun push.

Preuves : `outputs/progressive-terrain/normal-clock-stream-local-2026-10-22/`.
Archive compacte : `experiments/clock-stream-local-2026-10-22/manifest.json`.
