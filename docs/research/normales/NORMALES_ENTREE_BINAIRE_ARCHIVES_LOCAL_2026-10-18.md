# Entrée binaire et archive synthétique — préparation locale du 18 octobre 2026

**101 tests locaux passent, sans connexion réseau ou téléphone ni extraction.**
Le pilote suivant est préparé : envoyer un contenu connu et recevoir son écho
par `cat`, sans lecture de fichier utilisateur, création d'archive ou extraction
sur l'A53. Cette étape complète localement le
[contrôle de sortie déjà réussi sur l'A53](NORMALES_TRANSPORT_BINAIRE_A53_2026-10-18.md).

## Contrat vérifié

Le contenu envoyé comporte le préfixe binaire connu de 1 035 octets, puis une
archive TAR synthétique de 20 480 octets : 21 515 octets sur stdin et 21 521
attendus sur stdout avec l'UID LF. Les six paquets de données précèdent l'unique
paquet de fermeture d'entrée. L'accusé est lié au nonce, à la commande et au
SHA-256 du contenu envoyé. Aucune normalisation des fins de ligne.

L'envoi et la réception s'exécutent simultanément. Le test avec tampons limités
force réellement l'envoi à attendre la lecture de la sortie ; il vérifie que le
pilote poursuit la lecture pendant cette attente. Écritures partielles,
fragmentation des paquets, fermeture prématurée, corruption et erreur d'entrée
sont traitées. Une sortie complète ne suffit pas : l'envoi doit lui aussi être
terminé avant l'admission.

Les paquets stdin et la fermeture d'entrée s'appuient sur le
[client AOSP](https://android.googlesource.com/platform/packages/modules/adb/%2B/refs/heads/main/client/commandline.cpp)
et le [traitement d'entrée du service](https://android.git.googlesource.com/platform/packages/modules/adb/%2B/refs/heads/main/daemon/shell_service.cpp).
L'arrêt local du canal sert à interrompre les opérations locales bloquées ;
il ne prouve pas l'annulation du processus distant.

L'archive comporte onze entrées : quatre fichiers et sept dossiers, dont un
dossier vide, pour 73 octets de contenu de fichiers. Le parseur synthétique
strict antérieur et son aide restent inchangés et leurs empreintes sont
vérifiées avant chargement. Les chemins, types, tailles, UID/GID, modes, dates,
labels SELinux et SHA-256 des contenus sont comparés au profil exact, puis les
octets de l'archive complète doivent aussi correspondre. Les données sont de
nouveaux contenus synthétiques ; aucune campagne native de restauration n'est
rejouée.

Les tests refusent chemins sortants, noms inconnus ou en collision, liens,
types spéciaux, surcharge PAX de chemin, propriétaire/groupe/mode/date/taille
ou label modifiés, checksum incorrect, contenu altéré, bourrage non nul,
terminaison tronquée et suffixe ajouté. Même un bourrage zéro supplémentaire
est refusé si les octets diffèrent du contenu connu. Aucun appel d'extraction.

## Validation et limites

Les 80 tests antérieurs restent verts ; 21 nouveaux cas couvrent le duplex,
les archives et le pilote simulé. Le harnais interdit ADB, les connexions réseau
et les extractions. Il n'autorise que cinq scripts Bash locaux fixes. Le dernier
réalise un véritable aller-retour local par `cat`, avec un UID simulé ; les
21 515 octets, l'UID et l'accusé sont exacts.

Les erreurs d'entrée, d'arrêt local et de journalisation restent conservées.
Une entrée bloquée, un appel concurrent ou un journal défaillant ne permet pas
de poursuivre ou de réessayer. Les plafonds restent bornés : entrée 64 Kio,
stdout 256 Kio, stderr 8 Kio, paquets d'entrée 4 Kio, 1 024 paquets reçus,
échange 3 s, journal 1 s et pilote complet 45 s. Un nettoyage encore en cours
reste signalé ; il ne peut pas produire un succès.

Les onze sources du dernier contrôle natif restent identiques. Trois sources
s'ajoutent : contrat d'archive, client duplex et pilote. Le plan neuf épingle
les quatorze sources et les deux dépendances du parseur. Les parcours simulés
de réussite et corruption refusée sont gelés dans douze fichiers de preuve.
Aucune réservation native créée, aucun ancien essai rejoué.

## Prochaine action

Le prochain contrôle nécessite l'A53 branché et déverrouillé : une commande
fixe `run-as` Diagnostic, UID puis `cat` sans argument de fichier, et au plus
onze lectures de métadonnées. Les gardes de modèle, température, REC/guidage,
identité de démarrage et processus avant/après sont conservées. Arrêt à la
première erreur, sans réessai. Ce contrôle n'est pas lancé dans ce lot local.

Une réussite native future ne qualifierait que cet aller-retour connu. La
création/extraction d'archives sur Android, leurs effets sur le système de
fichiers, une sauvegarde/restauration réelle, la garde globale des écritures
et les performances restent distinctes. Three.js et le seuil historique de
5 ms ne changent pas.

Produit, dépendances applicatives, APK canoniques, cinq espaces et travaux
étrangers préservés ; aucune construction d'APK, installation ou publication.
Commit local sans push. Preuves :
[manifeste](experiments/android-duplex-archive-local-2026-10-18/manifest.json).
Répertoire : `outputs/progressive-terrain/normal-android-duplex-archive-local-2026-10-18/`.
