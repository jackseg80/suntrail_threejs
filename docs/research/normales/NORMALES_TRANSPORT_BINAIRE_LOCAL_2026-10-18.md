# Transport binaire direct — préparation locale du 18 octobre 2026

**80 tests locaux passent ; aucun accès réseau ou téléphone.** Un nouveau
pilote en lecture seule est préparé pour vérifier séparément les octets sur
l'A53. Il ne lit aucune archive ni donnée utilisateur et n'écrit aucun fichier
sur le téléphone. Le produit, ses dépendances et les APK restent inchangés.

## Choix et contrat

Le [contrôle texte A53](NORMALES_CONTROLE_TEXTE_A53_2026-10-18.md) a confirmé
les retours CRLF et la fin correcte d'une lecture UID. Il n'établit pas la
fidélité binaire de l'outil Windows ; l'origine exacte des CRLF reste non isolée.

Le nouvel adaptateur proposé lit les paquets du serveur ADB local directement,
au lieu de faire transiter le contenu par les sorties standard du client
Windows. Le protocole de sélection du numéro de série et les réponses
`OKAY`/`FAIL` suivent la
[documentation AOSP des connexions clientes](https://android.googlesource.com/platform/packages/modules/adb/%2B/refs/heads/android15-s1-release/OVERVIEW.TXT).
La séparation des canaux et les longueurs suivent les
[définitions shell-v2](https://android.googlesource.com/platform/packages/modules/adb/%2B/43231f1dabbb1d2cf82b605b8d667b1583b87c7e/shell_protocol.h)
et leur [implémentation de paquets](https://android.googlesource.com/platform/packages/modules/adb/%2B/1641648f2186930ee28107686e75591cd47c1cee/shell_service_protocol.cpp).
Ce pilote interprète les longueurs en little-endian ; la compatibilité native
de ce chemin reste à vérifier, sans repli vers un autre protocole.

Une seule commande est autorisée : `run-as` de SunTrail Diagnostic, lecture de
l'UID puis émission par `printf` d'une séquence littérale en mémoire. Le contenu
comprend quatre fois les 256 valeurs d'octet, puis des cas NUL, CRLF, LF, CR,
octets non UTF-8 et fin explicite : 1 035 octets, soit 1 041 avec le préfixe UID.
L'accusé sur le canal d'erreur est lié au nonce et au condensat de cette commande.

Le client exige les octets exacts, l'accusé LF exact, un paquet de sortie d'un
octet avec code zéro, puis la fin réelle du canal. Il ne normalise aucun
contenu. Les anciennes exceptions LF/CRLF du seul contrôle texte ne sont pas
étendues aux données binaires. Aucune commande libre, archive, donnée envoyée
sur stdin ou opération de fichier n'est disponible dans cet adaptateur.

## Validation locale

Les 55 tests précédents restent verts ; 25 nouveaux couvrent les réceptions
fragmentées, sorties entrelacées, envois partiels, erreurs de protocole et
garanties d'arrêt. Les exemples binaires et de fragmentation sont rapprochés
des [tests AOSP](https://android.googlesource.com/platform/packages/modules/adb/%2B/842d331f9e5fb10770a09379e19240daea057dba/shell_service_protocol_test.cpp).
Le harnais interdit ADB et les connexions réseau ; il autorise seulement quatre
scripts Bash locaux fixes. Le quatrième vérifie les octets réellement émis par
le `printf` du pilote, avec un UID simulé ; il ne prouve pas le comportement du
shell Android.

Les plafonds sont contrôlés avant lecture des gros contenus : stdout 256 Kio,
stderr 8 Kio, 1 024 paquets et raison d'erreur ADB 1 Kio. L'échange est limité à
3 s, la journalisation à 1 s, le pilote complet à 45 s. Troncature, mauvais
canal, code non nul, octets supplémentaires après sortie, données normalisées,
accusé incorrect et journal incomplet refusent la suite. Un appel concurrent
ne crée pas de deuxième connexion ; une opération tardive ne devient pas un
succès. Fermer le canal local ne prouve pas l'annulation d'un processus distant.

Une revue complémentaire renforce la conservation simultanée de l'erreur
principale et d'une panne de démarrage du journal ; la première preuve à
78 tests est conservée, puis les 80 tests du lot final passent. Deux parcours
du pilote sont gelés : réussite simulée et corruption refusée avant la liste
des processus après. Leurs douze fichiers de preuve sont conservés.

## État et prochaine étape

Les neuf sources de contrôle antérieures sont identiques ; deux sources
s'ajoutent pour le client binaire et son pilote. Le plan épingle ces onze
sources et un nonce neuf. Aucune réservation native créée, aucun ancien essai
consommé rejoué. La connexion binaire est limitée à `127.0.0.1:5037` et au numéro
de série A53 fixé ; cet adaptateur ne possède pas de commande de démarrage du
serveur, d'installation ou d'arrêt d'application.

La prochaine étape est une vérification A53 de ce seul contenu synthétique :
onze lectures de métadonnées au maximum, une émission binaire supervisée,
gardes de modèle, déverrouillage, température, REC/guidage, identité de démarrage
et processus avant/après conservées. Arrêt à la première erreur, sans réessai.
Elle n'est pas exécutée dans ce lot local.

Même une réussite future de cette séquence ne qualifierait pas à elle seule les
archives, l'entrée binaire, une sauvegarde/restauration réelle ou la garde
globale des écritures. Aucun gain de mémoire, fluidité ou autonomie n'est
revendiqué. Three.js et le seuil historique de 5 ms sont conservés.

Preuves, sources et plan :
[manifeste](experiments/android-binary-wire-local-2026-10-18/manifest.json).
Répertoire : `outputs/progressive-terrain/normal-android-binary-wire-local-2026-10-18/`.
Les cinq espaces, les deux APK et les travaux étrangers sont préservés ; commit
local sans push, aucune construction d'APK.
