# Contrôle d'identité allégé et fins de ligne Android — 27 octobre 2026

Les deux défauts relevés pendant le dernier essai A53 sont corrigés dans un
nouveau pilote v5 : lecture d'identité moins coûteuse et acceptation explicite
de LF/CRLF pour l'observation d'absence. **67 tests locaux passent**. Aucun accès
téléphone dans ce lot ; l'ancien refus et ses octets natifs restent inchangés.

## Même identité, moins de processus de collecte

Le contrôle utilise des lectures et impressions internes au shell pour le
boot, les deux statuts et les deux fichiers `stat`. La ligne de commande,
qui contient des octets NUL, reste encodée en base64. Le nombre d'appels externes
d'encodage passe ainsi de six à un. Le décodage restitue les mêmes buffers
d'identité au contrôleur : PID, UID 2000, boot, durée de vie, absence de traceur,
arguments exacts et nonce restent vérifiés avant/après la fenêtre.

Les commandes ancienne et nouvelle sont exécutées sur les mêmes fichiers
fictifs dans un vrai shell local : leurs données décodées sont identiques,
et les appels au codeur sont comptés. Les fichiers manquants et une dernière
ligne sans fin de ligne sont refusés avant l'acceptation du cadre complet.
Les réponses tronquées, étrangères, surdimensionnées ou invalides sont refusées.
La réponse filaire originale reste conservée dans le reçu de commande ; seule
sa copie ASCII décodée traite les deux fins de ligne de transport attendues.

Ce changement vise le coût de collecte, mais **aucun nouveau coût Samsung
n'est mesuré ici**. Le contrôle d'identité garde ses 500 ms, et chaque ancre
ses 250 ms. La limite d'alignement reste 100 ms, avec les mêmes hypothèses de
précision, quantification et dérive. Aucun délai n'a été augmenté pour faire
passer le refus précédent.

## Absence reconnue strictement

Le lecteur admet exactement `ABSENT\n` et `ABSENT\r\n`. Les deux formes
`PRESENT` signifient présence, et ne peuvent jamais valoir absence. Espaces,
octets NUL, BOM, répétitions, fin de ligne manquante, CR seul et réponses
inconnues sont refusés. Aucun `trim()` permissif n'est employé.

La réponse native sauvegardée du v4 (`ABSENT\r\n`) est rejouée uniquement
pour le test du nouveau format. Le résultat d'origine reste refusé, avec
ses flags de nettoyage distant non confirmé et sa garde d'identité incomplète.
Ce rejeu ne qualifie pas le cycle de vie du lecteur précédent et ne remplace
pas un nouvel essai.

## Validation et suite

Les 67 tests comprennent 14 contrôles du connecteur, 30 du conducteur, un
du lancement et 22 spécifiques aux corrections. Quatre conducteurs complets
simulés réussissent, dont celui qui reçoit l'absence CRLF ; dix-neuf conservent
leurs refus. Les processus et le shell locaux sont réels, mais les métadonnées
Android, les horloges et les fenêtres de 60 secondes des modèles sont simulées.
Aucune nouvelle minute physique ni calibration ou performance n'est revendiquée.

Le nouveau plan v5 est scellé avec ses sources et ses quatre outils. Il garde
la minute de rendu, la trace demandée de 70 secondes et le maximum global de
150 secondes. Une seule tentative, arrêt au premier refus, sans réessai ;
aucun APK ni réglage changé, aucun lecteur copié sur téléphone. Le lecteur
temporaire en mémoire, la capture et leurs contrôles de fin nécessitent un
nouvel accord explicite. Les anciens accords sont consommés et incompatibles.

Produit, cinq espaces de travail et sources antérieures préservés. Les
contrôles produit inchangés sont réutilisés après vérification des empreintes ;
les sept écarts de format historiques ne sont pas déclarés résolus. Archive
légère, sans APK, pack, trace ni journal natif privé :
[manifeste](experiments/boot-owner-lean-local-2026-10-27/manifest.json).
