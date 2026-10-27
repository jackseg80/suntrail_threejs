# A53 : lecteur prêt, contrôle d'identité refusé — 27 octobre 2026

L'essai unique autorisé du pilote v4 s'arrête **avant la capture et la minute
de rendu** : le contrôle initial d'identité du lecteur dépasse son plafond de
500 ms. Banc est disponible, son APK et son image initiale sont conformes.
Le lecteur temporaire répond « prêt » en 131,2 ms, mais sa propriété complète
n'est pas validée. Aucune ancre, trace nouvelle ou performance n'est produite.

## Refus initial conservé

La commande de contrôle encodée est annulée à la limite du superviseur. Son
processus local se ferme à 516,3 ms ; 4 350 octets sont conservés. Les champs
BOOT, statut avant, stat avant et ligne de commande sont complets ; les
contrôles après ne le sont pas. Ce préfixe ne suffit pas à admettre l'identité
ni à déduire combien de temps aurait pris une commande complète.

Le budget de 500 ms reste en vigueur. La prochaine correction doit alléger ce
contrôle hors des dessins, en gardant les preuves d'identité avant/après et
les octets bruts. Aucune hausse de délai ni nouvelle tentative sur téléphone
n'est effectuée dans ce lot.

## Réponse d'absence et limites de nettoyage

Le nettoyage prévu exécute une seule observation du PID déclaré. Sa réponse
native sauvegardée est exactement **`ABSENT\r\n`**, code 0, sans erreur, en
107,5 ms. Le conducteur exigeait les octets `ABSENT\n` : il a donc refusé cette
réponse à cause de la fin de ligne CRLF. L'audit hors ligne identifie ce défaut
de contrat de transport, sans réécrire la réponse ni le résultat initial.

Les flags originaux restent `remoteCleanupPending:true` et
`cleanupConfirmed:false` ; l'arrêt protocolaire n'a pas été acquitté et le
cycle de vie distant n'est pas qualifié. La réponse brute indique bien
l'absence du PID annoncé lors de ce contrôle, mais elle ne répare pas la garde
d'identité incomplète. Aucune lecture supplémentaire de l'appareil n'est lancée.

Les ressources possédées sur PC sont fermées : enfant du lecteur, contrôleurs,
module temporaire, session/socket et redirection. La liste finale des
redirections est vide comme à l'entrée. Le journal est complet : 86
enregistrements, 1 121 488 octets ; corps du pilote en 4,72 s, résultat hôte en
4,86 s. Aucun APK, fichier de lecteur ou réglage installé/modifié ; la capture
n'ayant pas démarré, aucun nouveau fichier de trace n'est demandé.

## Prochaine étape locale

Préparer un contrôle d'identité moins coûteux et accepter explicitement les
deux fins de ligne ASCII attendues dans le lecteur d'absence, avec des tests
qui rejettent toute autre réponse. Cette correction devra conserver le refus
initial, les informations d'incertitude et les contrôles de présence/absence.
Puis vérifier et sceller un nouveau plan avant tout nouvel accord A53.

Les 218 sources et quatre outils du v4 sont inchangés ; ses 44 tests locaux
restent valides pour leur périmètre sans valoir qualification Samsung. Produit
et cinq espaces de travail préservés. Ancienne capture native et refus
d'alignement à 152,218 ms conservés ; aucun gain moteur ou candidat conclu.
L'accord unique de ce passage est consommé. Les originaux natifs restent
privés ; l'archive légère n'inclut ni trace brute, journal privé, APK ou pack.
Preuves : [manifeste](experiments/boot-stream-a53-owner-refusal-2026-10-27/manifest.json).
