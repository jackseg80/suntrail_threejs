# Isolation des labels préparée localement — 19 octobre 2026

Une piste falsifiable est préparée : isoler l’effet de la présence d’un label
SELinux dans un petit TAR, à options d’extraction identiques. **225 tests locaux
passent**, dont 19 nouveaux. Aucun accès au téléphone dans ce lot. La cause du
refus historique reste inconnue ; le nouveau contrôle d’écriture n’est pas lancé.

## Analyse des preuves existantes

Le TAR Python initial de 20 480 octets et le TAR A natif capturé de 19 968 octets
ont le même contenu et toutes les métadonnées admises par le parseur conservé.
Chacun contient onze entrées : sept répertoires, quatre fichiers et onze labels
identiques. La différence de sérialisation ne prouve pas une cause d’échec.
L’ensemencement initial n’activait pas `--selinux` ; l’extraction refusée l’activait.
La lecture A53 suivante a réussi avec cette option, uniquement en mode liste.

Dans le code amont Toybox 0.8.12 consulté, l’application d’un label PAX ouvre
l’attribut de contexte de création du processus ; cette branche exclut la liste.
Les dates et restrictions de chemin ont aussi leurs branches d’erreur propres.
La version déclarée `0.8.12-android` ne prouve pas l’identité de ce source avec
le binaire Samsung. Il s’agit d’une hypothèse à départager, pas d’un diagnostic
du refus passé. [Source Toybox tar.c](https://github.com/landley/toybox/blob/0.8.12/toys/posix/tar.c).
Références : `primary-source.json` et `archive-audit.json`.

## Question prospective distincte

Le nouveau contrôle porte sur **un seul fichier synthétique de 28 octets**,
avec sa racine de répertoire, dans deux destinations neuves et sœurs.
Les deux entrées TAR de 10 Kio contiennent les mêmes noms, types, contenu,
UID/GID, modes et dates. La seule différence entre les entrées est l’ajout
du label PAX sur le fichier du second cas ; aucune variante n’a de label PAX
sur sa racine. Les chemins de destination diffèrent nécessairement entre cas.
Le label est celui du profil externe précédemment observé.

Les deux commandes d’extraction gardent exactement
`--numeric-owner --restrict --selinux -xf - -C <cible-neuve>`.
L’option suspectée n’est pas retirée pour fabriquer un succès. Les critères
de contenu et de métadonnées restent stricts, dans un **parseur distinct à
deux entrées** ; le parseur historique à onze entrées n’est pas modifié.

Sept opérations fixes, après les contrôles complets :

1. Créer un enfant exclusif `.suntrail-label-isolation-<jeton>` dans l’espace
   externe de Diagnostic, puis ses répertoires `control` et `labelled`.
2. Extraire le témoin sans label PAX, puis capturer son TAR sur PC et vérifier
   contenu, UID/GID, modes, dates et labels de référence.
3. Seulement si ce témoin est admis, extraire le second cas avec le label PAX
   de fichier. En cas de succès, capturer et vérifier son TAR de la même façon.
4. Seulement si tout passe, refaire les contrôles complets et les comparaisons
   d’identité de démarrage et de groupes de processus.

Aucune bascule de `live`, déplacement, reprise d’ancienne réservation, donnée
existante, restauration utilisateur ou suppression n’appartient au catalogue.
Les petits dossiers et fichiers synthétiques restent sur le téléphone après
l’essai. Un refus peut laisser un cas partiellement extrait ; aucun retour
automatique ou réessai n’est prévu. Ni les données existantes ni les réglages
de l’application ne sont ciblés ; aucune installation ou fermeture d’application.

## Bornes et interprétation

Une enveloppe d’une minute contient 55 s de travail et une réserve de 5 s
pour l’arrêt et les journaux. IO 3 s, observation d’erreur 0,25 s, journal 1 s.
Prévu : 23 lectures de métadonnées, deux échos connus et sept opérations,
deux captures maximum. Le lecteur garde son plafond de 24 lectures. Les
preuves du lanceur sont bornées à 32 fichiers/4 Mio, capture brute 256 Kio
maximum puis admission du profil à 64 Kio maximum. Les entrées sont épinglées
à 10 Kio ; stderr reste borné à 8 Kio. Les captures brutes sont durables avant
analyse. SDK, modèle A53, serial, UID Diagnostic, dépendances et sources sont épinglés.

Le témoin refusé, un groupe modifié, une capture inadmissible, un journal
défaillant ou une échéance empêchent la suite. Un refus du second cas conserve
le code et le message exacts puis arrête le contrôle, sans nouvelle lecture
du téléphone. Les dossiers et processus après erreur restent alors non observés.

Un témoin valide suivi d’un refus du cas avec label permettra d’étudier le
message précis de cette différence ; il ne prouvera pas rétroactivement la cause
du refus historique. Si les deux cas passent, seule cette compatibilité à deux
entrées sera observée. Aucun résultat ne qualifiera la restauration utilisateur,
les onze entrées d’origine, une garde globale ou une amélioration de performance.

## Qualification locale et reprise

Vingt-trois sources précédentes et trois dépendances sont intactes. Quatre
modules distincts sont ajoutés : `label_contract.py`, `label_format.py`,
`label_wire.py` et `label_pilot.py`. Les moteurs de transport/diagnostic et de
parsing sont réutilisés avec catalogue et profil séparés. La source du lanceur
est dérivée du contrôleur borné précédent, sans étendre les anciennes commandes.

Le banc interdit ADB, réseau réel et extraction système. Seuls cinq scripts
Bash fixes sont admis. Les 225 tests comprennent 206 précédents et 19 nouveaux :
équivalence des entrées hors label, cibles et options fixes, parseur hostile,
substitutions, sources/accord/cible, ordre, réservation, témoin refusé, capture
corrompue ou impossible, message/code du second cas, erreurs simultanées,
gardes préalables/finales. Le parcours simulé complet compte 23 lectures,
neuf connexions et deux captures. Un message d’erreur simulé n’est pas une
observation du téléphone. Neuf scénarios sont indexés ; sept sont figés avec
155 fichiers.

Racine : `outputs/progressive-terrain/normal-android-label-isolation-prepared-2026-10-19/`.
Lire `HANDOFF.md`, `label-plan.json`, `archive-audit.json`, `quality.json`,
`review.json`, `tests-initial.log` et `local-process-proof-qualified.json`.
Le plan épingle 27 sources, trois dépendances et trois TAR fixes ; le troisième
TAR est une référence locale de sortie et n’est jamais envoyé comme entrée.
Le lanceur dort sans son flag dédié ; aucun `native-read/` de cette racine
n’existe. Son lancement exige un accord distinct pour ces écritures synthétiques,
sur A53 branché et déverrouillé. Ne pas relancer l’ancien essai complet.

Three.js, 5,6 ms > 5 ms et la campagne flat-cache négative restent inchangés.
Produit, deux APK, cinq espaces et travaux étrangers sont préservés. Preuves
légères archivées sans nouvel APK ; commit local, sans push ou publication.
