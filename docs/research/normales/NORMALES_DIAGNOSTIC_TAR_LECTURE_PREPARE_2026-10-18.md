# Diagnostic tar en lecture seule préparé — 18 octobre 2026

Le diagnostic ciblé est préparé et vérifié **en local uniquement** : 206 tests
passent, dont 19 nouveaux. Aucun accès à l’A53, APK, écriture sur téléphone ou
relance du précédent essai. Il vise une question distincte : le `tar` installé
accepte-t-il les options utilisées et peut-il **lister** l’archive A capturée ?
Il ne tente pas de l’extraire et ne teste pas la restitution des métadonnées.

## Pourquoi cette étape

L’essai précédent a admis trois archives natives puis échoué à l’extraction,
sans conserver le code précis ni le message stderr sur cette branche. Le
nouveau journal est qualifié localement, mais ne peut pas retrouver ces données
passées. Ce pilote isole maintenant l’acceptation des options et la lecture du
TAR, sans répéter la création, les bascules ou l’extraction dans un dossier neuf.

Dans la révision AOSP consultée, le mode de liste suit une branche distincte et
est exclu de la branche qui applique le contexte de création SELinux. Cela motive
ce contrôle sans extraction ; **la révision exacte du binaire de l’A53 reste
inconnue**, et aucune cause du refus passé n’est déduite de ce code source.
[Source AOSP tar.c](https://android.googlesource.com/platform/external/toybox/+/44a83aea467d3a849b4cdc74c445f58b4c46880c/toys/posix/tar.c),
branche liste et garde SELinux ; références dans `primary-source.json`.

## Périmètre préparé, non exécuté

Deux commandes fixes sous `run-as com.suntrail.threejs.diagnostic` :

1. `tar --help` ; conserver l’aide brute sur PC avant son interprétation.
2. `tar --numeric-owner --restrict --selinux -tf -` ; envoyer uniquement les
   octets de l’archive synthétique déjà capturée et enregistrer la liste brute.

Aucun `-x`, `-c`, chemin de destination, fichier distant d’entrée, commande
arbitraire, création de dossier, déplacement ou suppression n’est autorisé.
L’entrée vient du PC : 19 968 octets, SHA-256
`d7e142e1a8b99bc53b6413545aa8cbf7a69249c720bc92910780b552dbf9fd74`.
Elle est revalidée par le parseur conservé et comparée à son empreinte avant
tout accès puis avant sa transmission. Ce profil synthétique ne contient
aucune donnée utilisateur. Les anciens dossiers du téléphone restent intacts.

Les contrôles complets avant et après restent présents : modèle A53, écran
déverrouillé, température, absence des services REC/guidage visés, UID, shell-v2,
identité de démarrage et groupes de processus. Deux échos connus, sans fichier
distant, encadrent les deux commandes tar. Total prévu : 22 lectures de
métadonnées et quatre connexions binaires. Aucun propriétaire d’isolé ou verrou
global des écrivains n’est déclaré qualifié.

Budget : 55 s de travail dans une enveloppe de 60 s incluant une réserve de
5 s pour arrêt et journaux bornés ; IO 3 s, observation d’erreur 0,25 s,
journal 1 s. Les plafonds du codec restent à 256 Kio stdout et 8 Kio stderr.
L’aide et la liste sont chacune limitées à 16 Kio lors de leur interprétation.
Les preuves du lanceur sont limitées à 24 fichiers/2 Mio, hors événements de
métadonnées qui gardent leurs plafonds antérieurs. La partie socket utilise
seulement le serveur ADB local ; les lectures CLI du SDK peuvent démarrer ce
serveur selon son comportement habituel.

Le lancement par défaut refuse tout accès. Le flag dédié et le plan épinglé
sont nécessaires ; un dossier PC `native-read/` existant consomme le pilote.
Premier échec de protocole, commande, capture, interprétation ou garde : arrêt
sans réessai, repli ou commande supplémentaire. Le journal garde le code
observé, stderr exact borné et les causes de persistance. Une observation
tardive n’autorise pas la suite.

## Interprétation prévue

Une aide reçue indique les options qu’elle annonce ; une option absente de
l’aide n’est pas automatiquement considérée comme non supportée. La seconde
commande exerce exactement la combinaison d’options en lecture. Sa liste doit
correspondre, dans l’ordre, aux onze entrées du TAR capturé ; chemins inattendus,
entrées supplémentaires, mauvaise terminaison ou types incohérents sont refusés.
Les sorties brutes restent enregistrées avant ces vérifications.

Si le pilote réussit sur Android, seule la compatibilité **options + lecture de
ce TAR** sera observée. L’écriture, l’extraction, les labels, propriétaires et
dates après restitution resteront ouverts. Si une commande échoue, son nouveau
journal donnera un code et un message précis, sans attribuer automatiquement
le refus à SELinux. Aucun résultat futur ne reclassera l’essai consommé.

## Vérification locale et reprise

Vingt sources antérieures et trois dépendances sont inchangées. Trois modules
distincts sont ajoutés : `tar_read_contract.py`, `tar_read_wire.py` et
`tar_read_pilot.py`. Le nouveau codec conserve la mécanique de transport et de
diagnostic ; seuls le catalogue de deux commandes et l’autorisation de leur
stdout changent. Le plan épingle vingt-trois sources, les dépendances, la cible
A53 et l’entrée synthétique. Aucun APK ou pack n’est copié.

Le banc interdit ADB, réseau réel et extraction système ; seuls cinq scripts
Bash fixes antérieurement qualifiés sont admis. Les 206 tests comprennent les
187 précédents et 19 tests du contrat/pilote. Un premier passage de 203 tests
réussi est aussi conservé. Les nouveaux cas couvrent les refus par défaut,
sources/entrée/cible/SDK modifiés, ordre, réservation consommée, préconditions,
codes non nuls, sorties inadmissibles, capture impossible, erreur de journal
simultanée et refus de démarrage ou de groupe de processus final.
Onze scénarios sont indexés ; neuf sont figés avec 134 fichiers simulés.

Racine : `outputs/progressive-terrain/normal-android-tar-read-prepared-2026-10-18/`.
Lire `HANDOFF.md`, `read-plan.json`, `quality.json`, `review.json`,
`tests-final.log`, `local-process-proof-final.json` et `qualified-read/`.
Le dossier `native-read/` de cette racine n’existe pas et aucun contrôle natif
n’a été exécuté dans ce lot. La prochaine action est ce diagnostic de lecture
sur l’A53 branché et déverrouillé, après accord sur ce périmètre préparé.

Three.js, le seuil de 5 ms et le constat de 5,6 ms restent inchangés. Ni
extraction Android, restauration utilisateur, garde globale, annulation distante
ou gain de performance ne sont qualifiés. Produit, deux APK, cinq espaces et
travaux étrangers sont préservés. Commit local, sans push ou publication.
