# Compatibilité de l'inspection WebView sur A53 — 17 octobre 2026

Le contrôle minimal réussit avec le Diagnostic déjà installé sur l'A53 : deux lectures de
métadonnées, identité exacte du processus et du document, puis retrait de la connexion
temporaire. Le même processus est encore présent après trente secondes d'observation.
Cela ne qualifie ni une trace CPU, ni le coût du snapshot, ni un gain de fluidité.

## Incident conservé

La première inspection trouvait Diagnostic fermé. L'utilisateur ne distinguant pas ses
icônes SunTrail, le seul package `com.suntrail.threejs.diagnostic` a été ouvert explicitement.
Le contrôle suivant a lu `/json/version` et `/json/list`, puis perdu la connexion pendant
la demande `/json/protocol`. Android consigne le crash natif du PID 16411 le 17 octobre
à 20:20:02 locale, SIGTRAP ; les premières frames sont dans `libwebviewchromium.so`.
Le forward alloué a été retiré et la liste des connexions est revenue à son état initial.
L'inspection ultérieure a trouvé l'application arrêtée, sans nouvelle connexion HTTP.

Le journal de crash sauvegardé ne contient ni message d'assertion exploitable ni symboles
des fonctions WebView. La lecture ultérieure des anciens messages du PID ne couvre que
20:18:13–20:19:26 ; elle n'explique donc pas l'instant du crash. Les sorties brutes privées
restent locales et sont exclues de l'archive. Le remplacement du client HTTP par des
connexions distinctes est un durcissement de transport, sans preuve qu'il corrige le crash.

## Piste Chromium et décision de méthode

Le [gestionnaire officiel Chromium](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/content/browser/devtools/devtools_http_handler.cc#650)
dirige la demande de schéma vers une fonction conditionnée par `ENABLE_DEVTOOLS_FRONTEND`.
Sa branche sans frontend atteint `NOTREACHED` ; la
[définition officielle](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/base/notreached.h#19)
prévoit un arrêt natif. Cette piste est cohérente avec l'incident, mais le tag exact 155 n'a
pas été obtenu et les adresses ne sont pas symbolisées. Le flag effectif du binaire installé
n'est pas vérifié : **causalité non démontrée**, aucune reproduction du chemin dangereux.

La nouvelle méthode autorise uniquement `/json/version` et `/json/list`. La demande de
schéma, les autres routes et les commandes de mutation sont refusées avant le transport.
Le schéma et les capacités de tracing restent inconnus ; aucune capacité n'est déduite du
seul numéro de protocole ou de la réussite du test Chromium local précédent.

## Passage réduit sur appareil

Préconditions relues : A53 SM-A536B déverrouillé, état thermique normal, aucun service de
guidage/enregistrement dans SunTrail, Diagnostic et Progressive. L'application Diagnostic
existante est ouverte une fois ; dix secondes sans HTTP précèdent la lecture minimale.

Le passage lie UID 10469, PID 19691, ticks de démarrage 69994783 et socket propre au PID.
La réponse annonce `Chrome/155.0.8059.43`, protocole `1.3`, package Diagnostic exact.
Une seule page `https://localhost/app.html` et son WebSocket sur le port local alloué sont
acceptés ; son URL complète n'est pas archivée, seulement son empreinte. La page n'est pas
en mode test et n'a pas été rechargée. L'identité est identique avant/après les lectures.

Les deux seules requêtes HTTP réussissent. Le seul forward créé est retiré ; les autres
connexions restent identiques. Après une attente supplémentaire de trente secondes,
l'identité du processus est toujours exacte et les préconditions restent satisfaites.
L'application est laissée ouverte. Cette observation courte ne démontre pas sa stabilité
à long terme ou la cause du crash antérieur.

Aucun APK construit/installé, snapshot, trace, marque ou réglage écrit par l'inspecteur.
L'ouverture normale d'une application peut entraîner ses propres écritures : la conservation
octet pour octet du stockage privé n'est pas revendiquée. SunTrail et Progressive sont préservés.

## Contrôles et reprise

Quatorze tests du transport et de l'ancienne inspection, six du contrôle minimal et une
garde de consommation vérifient les refus, l'identité, les bornes, le nettoyage et la
conservation conjointe des erreurs. Les deux échecs réseau locaux initiaux (sandbox EACCES)
et le crash natif restent dans les preuves. Les anciens tests du schéma sont des simulations.

Les sources exactes utilisées pour le passage réel sont archivées avant formatage et
fermeture des entrées natives. Les deux CLI sont désormais désactivées explicitement :
effacer un fichier de verrou ne les réactive pas. Aucun passage réel favorable répété.

Le moteur Three.js et les décisions antérieures restent inchangés. La prochaine préparation
porte sur un appel unique de référence repéré dans une trace, avec un transport explicitement
compatible WebView, ses bornes et ses chemins d'arrêt. Les horloges du thread, le coût des
marques et celui du snapshot restent à qualifier avant toute comparaison de performance.
La campagne historique refusée à 5,6 ms reste close ; ce passage ne l'admet pas rétroactivement.

Sources produit et dépendances inchangées ; suites produit antérieures réutilisées, sans
nouvelle déclaration globale de qualité. Le lot et les preuves du nettoyage de 14 Gio sont
conservés séparément de la qualification de performance.

[Archive légère et empreintes](experiments/webview-minimal-readonly-2026-10-17/manifest.json).
