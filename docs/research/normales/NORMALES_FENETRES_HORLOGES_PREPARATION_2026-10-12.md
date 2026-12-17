# Normales — fenêtres et horloges de mesure, 12 octobre 2026

**Le contrôleur de fenêtre et l'alignement avec marges sont validés en local.
L'alignement réel sur A53 reste à qualifier ; aucun gain FPS/PSS n'est établi.**
Three.js et les sources produit sont inchangés. Cette étape suit les contrôles
de [résidence](NORMALES_RESIDENCE_PREPARATION_2026-10-12.md) et de
[contenu](NORMALES_CONTENU_RESIDENT_PREPARATION_2026-10-12.md).

## Fenêtre réellement marquée dans la page

Le bridge de diagnostic `mode=test` possède une horloge par document, identifiée
par un nonce. Les marqueurs début/fin utilisent `performance.now()`. Le contrôleur
enveloppe le callback de la scène, appelle d'abord le callback précédent puis
vérifie les propriétaires scène/caméra/renderer. Il conserve seulement le nombre
de soumissions et leurs premiers/derniers temps, sans historique de frames.

Il n'ajoute ni RAF, ni geste, ni demande de rendu. Ses soumissions ne sont pas
des images Android présentées. Un callback absent, fautif ou concernant un autre
propriétaire invalide la fenêtre. Le callback original est restauré à la fin ou
à l'annulation. Un hook externe installé entre-temps n'est pas écrasé ; la fenêtre
est refusée. Le coût de ce contrôle n'est pas encore qualifié sur A53.

Treize tests Node passent, dont 1 000 callbacks avec les vrais objets Three.js et
1 000 soumissions composées avec le garde de cadrage existant. Les deux couches
se restaurent ; aucun mauvais cadrage n'est accepté. Le renderer de ces tests
est un conducteur de callbacks simulé : il ne prouve pas un dessin GPU.

## Relevés d'horloge et marge d'incertitude

Le collecteur est préparé avec lecteurs injectés : aucune commande ADB, installation
ou capture n'est exécutée dans ce lot. Sa source hôte par défaut est un
`process.hrtime.bigint()` identifié par nonce, figé pour le contrôleur. Les valeurs
en nanosecondes sont exportées comme textes entiers, sans perte au-delà de la
précision entière JavaScript. `Date.now()` n'entre pas dans la conversion.

Deux relevés navigateur et deux relevés BOOTTIME sont demandés avant la fenêtre,
puis autant après. Chaque requête possède des bornes hôte avant/après réception ;
le délai de communication reste dans l'intervalle. Les requêtes début/fin de
fenêtre sont également bornées. Document, horloge hôte et démarrage Android doivent
garder leurs identifiants. Les ancres doivent entourer les marqueurs, dans l'ordre,
avec des trajets de moins de 250 ms et une portée totale d'au plus 70 s.

Le format `/proc/uptime` à deux décimales est conservé comme un intervalle de
10 ms, jamais traité comme une valeur nanoseconde exacte. Le modèle déclare
explicitement la précision navigateur et une limite de dérive relative. La
relecture utilise 2 ms et 100 ppm : **ce sont des hypothèses du banc, pas des
bornes mesurées sur A53**. Une précision supérieure à 10 ms, une dérive au-delà
de 1 000 ppm, des offsets incompatibles, ou plus de 100 ms d'incertitude finale
sont refusés. Une petite fenêtre consommée par la marge est refusée également.

L'ancien module d'alignement du 9 octobre reste conservé. La nouvelle version
garde l'arithmétique en entiers Python, les identités et phases, la quantification
asymétrique d'uptime et une expansion des offsets selon la dérive déclarée.
Une hypothèse de dérive bornée ne devient pas une preuve matérielle parce que
les ancres se recoupent.

## Compter les présentations avec une marge explicite

L'alignement produit une fenêtre intérieure certaine et une enveloppe extérieure
possible, sous ce contrat. Le comptage réutilise le helper d'attribution déjà
validé : PID/UID/couche Diagnostic exacts, tokens de display dédupliqués, frames
terminées liées au compositor et fin exclusive. Les frames commencées avant la
fenêtre ou présentées après sa fin ne sont pas créditées.

Une preuve de domaine de trace BOOTTIME, au moins deux snapshots concordants,
absence de suspension observée et absence d'erreurs/pertes de trace sont exigées.
Les requêtes préparées devront être réappliquées à chaque nouvelle trace. Cela
n'établit pas une identité de contenu WebGL ni un temps GPU.

**Vingt tests Python passent** pour l'alignement et les enveloppes de frames :
quantification, arrondis sortants, identifiants, ancrage, précision entière,
ordre et budget, frames inachevées, liens manquants, mauvais PID, perte de trace,
domaines d'horloge et suspension. L'admission native reste false dans les sorties.

Une relecture vérifiée par SHA des 278 lignes historiques donne **242 à 243
présentations éligibles**, avec une incertitude de bord de **25,657259 ms**.
Ses marqueurs et ancres sont **synthétiques** ; aucun mouvement navigateur ancien
n'est reconstruit. Elle démontre le calcul de la fourchette, sans FPS mesuré ni
nouvelle campagne. Les taux conditionnels calculés sont des bornes mathématiques,
pas une accélération du moteur ni une qualification native.

## État et prochaine action

Les bridges sont typés dans les deux assemblages complets en mémoire, zéro
diagnostic (4 modules observés et 11 fichiers virtuels au total pour le candidat).
Qualité, syntaxe et conservation sémantique après formatage sont vérifiées.
Les cinq workspaces et les fichiers étrangers sont préservés. Aucun accès A53,
nouvel APK, trace, copie de pack, push ou publication. Disque D : 16,06 Gio libres
au contrôle de ce tour.

Prochaine action locale : assembler les APK Diagnostic regroupant les contrôles
de résidence, contenu et fenêtre, puis préparer un pilote court A53 d'admission
des coûts et de l'alignement. L'installation nécessite son autorisation distincte.
La préparation des empreintes doit rester hors fenêtre et sa mémoire stabilisée.
Les paires répétées de PSS/présentations et la décision d'adoption restent ouvertes.
Ce suivi appartient toujours aux étapes 1/4/7 du plan initial.

[Archive des preuves](experiments/normal-window-local-2026-10-12/manifest.json).

Références primaires consultées : les domaines peuvent diverger et Perfetto utilise
les snapshots pour les synchroniser ([Perfetto Clock Sync](https://perfetto.dev/docs/concepts/clock-sync)).
`performance.now()` est monotone avec une résolution que le navigateur peut
réduire ([W3C High Resolution Time](https://www.w3.org/TR/hr-time-3/)). Le code Linux
lit BOOTTIME, applique éventuellement le namespace temporel et tronque l'affichage
au centième de seconde ([Linux uptime.c](https://raw.githubusercontent.com/torvalds/linux/master/fs/proc/uptime.c)).
Cette source Linux n'identifie pas le binaire kernel de l'A53 : son domaine et son
format doivent être revérifiés lors du pilote.
