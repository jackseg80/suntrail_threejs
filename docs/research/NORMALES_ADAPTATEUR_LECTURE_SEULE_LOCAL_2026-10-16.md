# Normales — adaptateur de lecture seule préparé localement, 16 octobre 2026

**L'adaptateur de commandes, la conservation des preuves et leur raccordement à
la série PSS sont vérifiés en simulation locale. Le SDK ADB n'a pas été exécuté,
le téléphone n'a pas été interrogé et le coût natif reste non qualifié.**
Base `ffed5692`.

La [préparation horloges/PSS](NORMALES_PREPARATION_HORLOGES_PSS_2026-10-16.md) et
le [protocole](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md) restent applicables.
Aucun APK, pack, code produit, ancienne campagne ou ancien résultat n'est modifié.

## Composants préparés

`ReadOnlyTransport` reçoit un mode explicite et un numéro de série. En mode
appareil, il exige l'ADB du SDK local avec son empreinte vérifiée. En simulation,
il lance un interpréteur et un simulateur local dont les empreintes sont vérifiées.
L'import des modules ne lance rien ; aucun point d'entrée ne lance une session native.

Les opérations disponibles sont des lectures fixes : boot ID, uptime, liste des
processus, services Diagnostic, stat/status/cmdline d'un PID numérique et meminfo.
Pas de commande libre, installation, effacement, arrêt d'application, transfert de
port ou commande de contrôle du serveur ADB. Le futur conducteur devra vérifier
son environnement et le serveur existant avant de proposer une exécution.

Les sorties stdout/stderr sont lues séparément et plafonnées. Une commande dispose
au plus de 1 s, dans l'échéance globale de session ; les lectures boot/uptime
partagent au plus 250 ms et une capture de métadonnées au plus 1 s. Un dépassement,
un statut non nul, un UTF-8 invalide ou une sortie tronquée entraîne un refus sans
relance. Le processus client directement lancé est tué si nécessaire ; son arrêt
et celui des lecteurs de pipes sont consignés. Aucun processus préexistant n'est tué.

## Identités et attribution

`AndroidReaders` extrait le processus Diagnostic de l'UID attendu, puis les renderers
référencés dans les services WebView. Chaque liaison doit citer exactement ce
principal et son identité Android ; un renderer partagé ou non résolu est refusé.
Les PID, UID et noms doivent correspondre à la liste des processus.

Pour chaque processus sélectionné, l'adaptateur lit le début de vie dans `/proc/stat`,
vérifie le PID et les quatre UID de `/proc/status`, le nom complet de `/proc/cmdline`,
puis relit l'instant de création. Il compare aussi les listes, liaisons et boot ID
avant/après. Un accès `/proc` refusé n'est pas remplacé par une identité supposée.
Le meminfo n'est exposé par ce lecteur qu'après une capture de son ensemble de PID.

Cette chaîne prépare des vérifications concrètes. Elle **ne qualifie pas encore
l'attribution PSS indépendamment sur l'A53**, ni les ressources GPU/compositeur ou
la mémoire de processus partagés. La somme reste limitée aux processus sélectionnés.

## Conservation et limites de temps

Chaque commande garde son intention, sa sortie brute, stderr, leurs SHA-256, les
dates hôte, le statut et les contrôles d'arrêt. Le magasin crée un dossier neuf,
écrit sans écrasement, vide les buffers et demande `fsync`. Les événements du
collecteur gardent les textes meminfo et les instantanés de métadonnées.

La publication finale écrit d'abord un fichier `.pending`, puis utilise le renommage
Windows sans écrasement. Une publication échouée laisse le fichier en attente et
ne produit pas de résultat admis. Une panne de conservation bloque la session ;
si le refus lui-même ne peut plus être écrit, les deux erreurs sont remontées.
Bornes : 16 Mio écrits et 1 200 événements, stdout meminfo ≤64 Kio, ps/services
≤1 Mio, stderr ≤8 Kio. Aucune ancienne preuve n'est effacée.

Le délai de commande et le nettoyage du client sont distincts : le nettoyage peut
ajouter des attentes bornées. Un lecteur de pipe dont l'arrêt n'est pas prouvé
interdit tout succès. L'arrêt d'éventuels descendants n'est pas qualifié ici.
Les écritures et `fsync` restent synchrones et non préemptibles ; le collecteur
vérifie leur temps au retour. Ce lot ne démontre donc pas un délai absolu de bout
en bout en cas de blocage du système de fichiers. Leur coût doit être calibré.

## Raccordement et vérifications

`session.sample_selected_processes` raccorde les lecteurs au collecteur PSS épinglé,
avec conservation des tours terminés et du tour partiel lors d'un refus. En mode
appareil, les horloges/attentes synthétiques sont interdites. Le résultat garde
les admissions native, attribution indépendante, coût et comparaison mémoire à faux.

**16 tests ciblés passent**, dont :

- vrais processus locaux simulant lecture, timeout, excès de sortie, statut non nul
  et UTF-8 invalide ; arrêt, preuves brutes, empreintes et refus de relance vérifiés ;
- UID, liaison WebView, PID réutilisé, cmdline, lecture `/proc` invalide et processus
  absent de la session refusés ;
- une série complète de six tours synthétiques avec douze textes meminfo conservés ;
  un tour en erreur garde les précédents, sans publier un succès ;
- panne d'écriture ou de publication, changement du simulateur/helper et ancien
  résultat préservé, sans écrasement.

Le passage local conservé comprend quatre cas de transport et une série PSS
synthétique. Le parser de liaisons relit aussi les deux instantanés d'un ancien
relevé : principal 21495, renderer 21535. Cela ne valide pas leurs instants de
création, absents de ce relevé, et ne réhabilite aucune campagne.

Deux erreurs de préparation sont conservées : le premier test de double panne
simulait la panne trop tôt, avant le lancement ; son injection a été ciblée sur la
sortie. Le lien de fichier envisagé pour publier le résultat était refusé par
Windows ; il a été remplacé par le renommage sans écrasement, testé effectivement.

La suite produit passe : **2 015 tests / 172 fichiers** ; TypeScript passe.
Les sept écarts de formatage préexistants restent ; la preuve ESLint précédente
est réutilisée après vérification des sources inchangées. Les cinq espaces de
travail sont préservés. [Sources et résultats archivés](experiments/normal-readonly-adapter-local-2026-10-16/manifest.json).

## Suite

Ce lot ferme la préparation locale de l'adaptateur Android et de la sauvegarde PSS.
Restent le lecteur borné de l'horloge navigateur, le raccordement au futur conducteur,
le contrôle des prérequis natifs et la calibration. Aucun nouvel APK ni pilote
appareil n'est justifié par ce seul résultat. Le dernier manifeste à 5,6 ms reste
refusé sous le plafond de 5 ms ; les bornes physiques d'horloge restent non mesurées.
