# Auteurs Android et test synthétique de retour préparé — 18 octobre 2026

Les trois processus isolés observés sont rattachés à trois applications clientes
étrangères au Diagnostic, par les liens de services WebView, les UID définissants
et les listes de paquets des processus. Le test de retour sur de petits fichiers
synthétiques est préparé, vérifié localement et **attend l'autorisation d'écriture
sur le téléphone**. Aucun fichier utilisateur, APK, réglage ou arrêt d'application
n'est modifié dans ce lot.

## Lecture native et incident de validation

La sonde lit 18 commandes de métadonnées sur l'A53, pour 1 196 747 octets traités
en mémoire. Les identités PID/UID/nom et temps de démarrage des trois processus
restent stables avant/après, ainsi que le boot. Préconditions : modèle attendu,
déverrouillage, thermique 0, aucun service REC/guidage dans production, Diagnostic
ou Progressive. Les dumps complets ne sont pas conservés : seuls des champs de
rattachement sont retenus, hors intents, extras et chemins de données.

**La sonde a été lancée alors qu'un test local venait d'échouer. C'est une erreur
d'enchaînement** : elle aurait dû attendre la correction. Le test révélait que
des PID dupliqués hors des candidats filtrés n'étaient pas rejetés. Le lecteur
natif n'effectuait que des lectures ; aucune mutation ou admission de sauvegarde
n'en résulte. Le journal d'échec et les versions effectivement utilisées sont
conservés. Les copies de sources ont été enregistrées après la lecture, avant
correction ; leurs deux empreintes de sonde/transport correspondent aux
réservations écrites avant l'exécution. Il n'y a pas eu de seconde lecture native
pour remplacer ou rendre favorable cette tentative.

La correction rejette les doublons dans **tout** l'inventaire et choisit le sujet
d'un bloc processus, plutôt qu'une référence imbriquée à un autre PID. Les
métadonnées conservées sont ensuite rejouées localement : sujet PID, UID isolé,
UID définissant, paquet, service, nom du processus et client unique concordent
pour les trois cas. Aucun ne désigne le Diagnostic. Ce rejeu ne reconstitue pas
un état courant du téléphone et ne constitue pas un verrou d'exclusion des
auteurs. L'ancien verdict de la sonde et le verdict local corrigé sont distincts.

Les noms des applications étrangères sont pseudonymisés dans la preuve Git ;
le résultat brut reste dans les sorties locales ignorées, avec empreinte de
rattachement. Aucun message, contenu personnel ou fichier utilisateur n'est lu.

## Test concret préparé, pas encore exécuté

Le conducteur `fixture_native.py` ne fait rien sans le drapeau d'exécution
explicite. La préparation fixe une série, un UID et un jeton aléatoire ; le plan
contient les trois chemins exacts, sous les racines CE, DE et externe du
Diagnostic. Chaque chemin commence par `.suntrail-restore-probe-` et est créé
exclusivement. Aucun dossier existant n'est réutilisé.

Pour chaque racine, le scénario est :

1. Créer un arbre A synthétique : quatre fichiers, dont une chaîne UTF-16, des
   octets de modèle DB/WAL et une arborescence de type WebView, plus un dossier vide.
2. Lire sa petite archive avec les étiquettes SELinux et vérifier l'inventaire
   exact : noms, contenu, modes, propriétaires, étiquettes et dates. Conserver
   cette archive synthétique avant toute modification du modèle.
3. Préparer et vérifier B dans un autre dossier du même espace. Renommer les
   arbres en conservant A en quarantaine, puis vérifier B à l'emplacement courant.
4. Restaurer l'archive A dans un dossier de préparation, avec `--selinux`, et
   comparer l'inventaire avant mouvement. Conserver B en quarantaine, remettre A
   à l'emplacement courant et vérifier une dernière fois son identité exacte.

Les déplacements utilisent le mode sans écrasement. Il n'y a aucune commande
de suppression, d'installation ou d'arrêt d'application. Les trois dossiers
d'essai et leurs petites quarantaines sont conservés pour inspection. Les données
réelles du Diagnostic, production, Progressive et les laboratoires ne sont pas
sauvegardées, restaurées ou parcourues par ce scénario.

Le plan contient **48 commandes de fixture, dont 33 écritures et 15 lectures
d'archives**, auxquelles s'ajoutent quatre contrôles frais de métadonnées. Chaque
contrôle refuse un Diagnostic actif, un auteur isolé non résolu, un changement de
PID/boot, un guidage/REC, une température ou un verrouillage incompatibles. Les
trois rattachements présents ne sont pas réutilisés comme autorisation future.
Le test ne demande aucun geste sur l'interface.

Budget global 120 secondes, cinq secondes par commande de fixture, stdout
256 Kio et stderr 8 Kio. Les six archives d'entrée synthétiques totalisent
122 880 octets ; leur contenu est contrôlé avant envoi. Un changement de source
ou de parseur préparé provoque un refus. Tout échec de commande, persistance,
identité ou inventaire arrête la suite, en conservant les fichiers et preuves.
Un délai côté hôte ne prouve pas l'annulation d'une commande distante. Une erreur
entre deux mouvements peut laisser uniquement la fixture sans emplacement
`live` : les autres emplacements possédés sont conservés, sans retour automatique
aveugle. Ce comportement n'est pas proposé pour des données utilisateur.

## Validation locale et portée

**18 tests passent**. Le rejeu local du plan exact exécute 48 opérations simulées
et quatre gardes ; il retrouve A dans les trois racines modélisées. Les tests
couvrent aussi propriétaire étranger/inconnu/partagé, référence imbriquée,
doublons, refus d'un état courant ou d'un stage inconnu, échecs de mouvement,
persistance et démarrage d'enfant, catalogue sans suppression, entrées consommées
et refus par défaut du nouveau conducteur natif. Les tuyaux du nouveau backend
sont testés avec des enfants simulés, sans ADB. Neuf sources Python sont compilées
en mémoire ; aucun linter ou formateur Python tiers n'est disponible.

Ce scénario validera la capacité de retour de fichiers **synthétiques** avec leurs
métadonnées. Il ne qualifiera ni un backup complet des données utilisateur, ni
les ACL privées Windows, ni la cohérence des bases réelles, ni un arrêt global
des auteurs Android. Ces points et le raccordement profil/lecteur/trace restent
à traiter avant mesure. Le plafond de capture 5 ms reste inchangé ; aucun gain
CPU, mémoire, fluidité ou changement de moteur n'est revendiqué.

Le produit, les dépendances et les deux APK existants sont inchangés ; leurs
contrôles antérieurs sont réutilisés et les empreintes conservées. Les cinq
espaces Git et travaux étrangers sont vérifiés. Aucun build, push ou publication.

Préparation et preuves :
`outputs/progressive-terrain/normal-android-writers-local-2026-10-18/`.
Archive légère : `docs/research/experiments/android-writers-local-2026-10-18/`.
Le plan exact et les charges synthétiques sont inclus ; le résultat brut avec
les noms réels d'applications étrangères est exclu de l'archive Git.
