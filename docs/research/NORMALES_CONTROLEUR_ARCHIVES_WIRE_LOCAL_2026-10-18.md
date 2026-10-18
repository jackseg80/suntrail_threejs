# Contrôleur d'archives et transfert direct — raccordement local du 18 octobre 2026

**122 tests locaux passent, sans réseau, téléphone ni extraction.** Le
contrôleur synthétique existant exécute désormais son cycle complet à travers
le protocole binaire, sur un système de fichiers virtuel. Cette qualification
locale raccorde le [transfert déjà vérifié sur l'A53](NORMALES_ALLER_RETOUR_ARCHIVE_A53_2026-10-18.md)
au contrôleur et à ses gardes ; elle ne constitue pas une restauration Android.

## Raccordement et garanties

Les quatorze sources précédentes restent identiques. Deux modules s'ajoutent :
transport du catalogue synthétique et adaptateur de simulation. Le contrôleur,
le parseur d'archives et son aide sont inchangés et épinglés par SHA-256.
L'adaptateur ne fournit ni connexion native ni point d'entrée pour lancer
une création/extraction sur Android.

Le catalogue fixe conserve les seize opérations existantes : onze mutations
modélisées dans le système virtuel, cinq lectures d'archives. Les chemins,
paquets, nonce, ordre et contenus d'entrée sont contrôlés. Le transport ne
déclare pas de code de sortie ou de récolte d'un processus hôte qui n'existe
pas : il journalise le code distant, EOF, fermeture du canal et fin de l'entrée.

Chaque accusé de transfert est conservé avant la suite. Pour une archive, le
modèle reste sur l'étape courante jusqu'à sa capture brute durable, son analyse
stricte et l'admission persistée. Une archive transférée avec succès mais non
capturée ne permet donc pas la commande suivante. Le contenu reçu est sauvegardé
avant d'être présenté au parseur, y compris s'il est incorrect.

La restauration modélisée réutilise exactement l'archive capturée et sauvegardée,
pas une reconstruction du contenu initial. Un cas de sérialisation différente
conserve le même inventaire mais 19 968 octets au lieu de 20 480 : ces octets
capturés sont réutilisés à l'étape de retour. Une substitution par l'archive
reconstruite est refusée avant la connexion simulée de restauration.

## Résultats locaux

Les 101 tests précédents restent verts ; 21 nouveaux cas couvrent le raccordement.
Le harnais interdit ADB, les connexions réseau et les extractions. Les cinq
scripts Bash locaux fixes antérieurs restent les seuls processus autorisés ;
les opérations de fichiers du nouveau contrôleur utilisent uniquement des
dictionnaires en mémoire et des flux de paquets simulés.

Le cas complet réalise seize échanges, conserve cinq captures brutes et leurs
admissions, puis retrouve l'état synthétique initial. Les tampons simulés
contraignent réellement l'envoi à attendre la réception. Dix-neuf scénarios
produisent des preuves ; huit cas représentatifs sont gelés dans 231 fichiers.

Les défauts de nonce, entrée, archive, contenu, capture, code distant,
journalisation, échéance et concurrence arrêtent la séquence sans réessai.
Une erreur distante après mutation virtuelle ne déclenche pas un retour
automatique vers un état supposé connu. Les erreurs principales et de journal
restent réunies. Un accusé persistant tardivement ne fait pas avancer un modèle
déjà fermé.

Les gardes de candidats directs sont conservées sans exception de PID, nom ou
état supposé. Une variation des candidats isolés est également refusée. Si la
garde finale échoue après le retour synthétique, son reçu de retour reste
conservé et le résultat global reste en échec. Des candidats isolés stables ne
qualifient pas une garde globale des écritures.

Les budgets ne s'élargissent pas : session 120 s, IO d'une commande 3 s,
commande avec ses journaux 5 s, journal 1 s, entrée 64 Kio, sortie 256 Kio,
erreur 8 Kio et 1 024 paquets. Les preuves sont bornées à 64 fichiers et 4 Mio
par simulation, dans un dossier local neuf et exclusif. Les écritures tardives
éventuelles restent signalées ; elles ne valident pas l'étape.

## État et suite

Ce lot reste entièrement local. Aucun ancien essai natif consommé n'est
rejoué, aucune réservation native créée. Les preuves de transfert A53
antérieures et les travaux des cinq espaces sont préservés.

La prochaine étape reste locale : préparer un pilote Android distinct et limité
de création/extraction dans des dossiers synthétiques neufs, avec le catalogue,
les captures et les gardes maintenant raccordés. Le lanceur natif et ce nouvel
essai ne sont pas préparés/exécutés dans ce lot. Une écriture sur le téléphone
nécessitera son accord propre sur ce pilote concret.

Création/extraction Android, métadonnées réellement restaurées, sauvegarde de
données utilisateur, garde globale et performances restent non qualifiées.
Three.js et le seuil historique de 5 ms sont conservés. Produit, dépendances
applicatives et APK inchangés ; commit local sans push ni publication.

Preuves : [manifeste](experiments/android-wire-controller-local-2026-10-18/manifest.json).
Répertoire : `outputs/progressive-terrain/normal-android-wire-controller-local-2026-10-18/`.
