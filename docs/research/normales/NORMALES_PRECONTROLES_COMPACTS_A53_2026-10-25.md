# Précontrôles compacts et inspection A53 réussie — 25 octobre 2026

La version finale du pilote de propriété réussit sur l’A53 en **3 159,4588 ms**, après correction du transport de lecture. Les 58 tests locaux passent. Cette étape vérifie l’APK, l’activité, le processus, la fenêtre et le propriétaire du buffer ; elle ne mesure aucune amélioration de fluidité. Three.js reste retenu.

## État natif vérifié

Essai clos avec succès : `owner-noninteractive-a53-20261025-one`. Les 24 commandes ADB renvoient zéro, avec stderr vide et fermeture de leurs enfants locaux confirmée. Le pilote vérifie les préconditions d’écran réveillé/déverrouillé, utilisateur 0, SDK 36, absence de service guidage/REC et température dans sa plage. L’APK référence et l’activité Banc sont vérifiés avant et après les lectures.

- Paquet : `com.suntrail.threejs.benchmark`, `BenchActivity`.
- APK : `7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
- Processus : PID 4302, UID 10276, ticks de démarrage `135056529`, boot `90ebd569-78b7-4d28-ab71-b4c6508c4d72`, identiques aux deux bornes du groupe de lectures.
- Fenêtre Banc unique montrée et visible, UID et processus de session cohérents.
- Couche buffer `BenchActivity$_4302#26195`, identifiant 26195, deux occurrences cohérentes dans le dump complet de SurfaceFlinger.

L’analyse hors ligne réexécute l’inspecteur inchangé sur les six relevés de processus avant/après et les dumps fenêtre/SurfaceFlinger. Le résultat reproduit exactement le reçu natif. Cela ne prouve pas une surveillance continue de chaque présentation, ni son contenu WebGL.

## Corrections apportées au dispositif

Le service Android prévoit une sortie protobuf avec `--proto`, et son schéma définit les champs d’état utilisés ici : veille, transition, fin de boot et disponibilité système. La valeur AWAKE est 1. Ce sont des références AOSP, sans affirmation sur la provenance du firmware Samsung. Sources : [sélection du dump protobuf](https://android.googlesource.com/platform/frameworks/base/+/master/services/core/java/com/android/server/power/PowerManagerService.java), [schéma du service](https://android.googlesource.com/platform/frameworks/base/+/a3cd7b9d53cdc98952365b12a8f9d5623726ed52/core/proto/android/server/powermanagerservice.proto), [énumération de veille](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/proto/android/os/powermanager.proto?pli=1).

Le premier essai binaire direct renvoie zéro, mais ses 1 881 octets sont refusés : le flux présente des transformations CRLF. Leur inversion hypothétique permet seulement un diagnostic local de format ; elle n’est pas utilisée pour accepter ce précontrôle.

Le transport retenu encode la sortie en base64 sur le téléphone et la décode strictement sur le PC. Le décodage refuse les caractères étrangers, quartets incomplets, encodages non canoniques et dépassements. Le protobuf est parcouru au niveau supérieur, avec champs requis uniques et cohérents ; l’état endormi, inconnu, changeant ou non prêt est refusé. Aucun repli vers le dump texte en erreur. L’option `pipefail` conserve l’échec de la commande source dans la pipeline ; voir [la documentation du shell Android](https://android.googlesource.com/platform/external/mksh/+/fbd053ec4837646e3632a4e5777ce4c1a6693cc7/src/mksh.1).

Le dump complet de SurfaceFlinger utilise le même transport encodé, avec un plafond décodé resserré à 1 Mio et un plafond de transfert de 1,5 Mio. Il est fourni intégralement à l’inspecteur existant ; aucune extraction partielle n’est présentée comme un dump complet. Les lectures unitaires passent explicitement par `adb shell -n -T`, avec codes de sortie activés. Le manuel ADB installé confirme ces options non interactives. Le délai de 2 secondes par commande, le budget global de 60 secondes, l’arrêt au premier refus et les autres contrôles de propriété restent conservés.

**Le mode `-n` concerne ces lectures unitaires. Il ne doit pas être appliqué à un futur lecteur d’horloges qui attend ses commandes sur stdin.**

## Refus conservés et limites de causalité

Les sources et manifestes de chaque version restent disponibles avec leurs empreintes. Le probe binaire direct est refusé ; la lecture power encodée passe. Le pilote v3 passe ce précontrôle mais s’arrête sur un code 255 du dump direct SurfaceFlinger. Le pilote v4 s’arrête sur un code 255 du service activity/services, avant d’atteindre son nouveau transport SurfaceFlinger. Ces sorties ne sont pas acceptées partiellement. Un journal logcat filtré est vide ; cela ne démontre pas l’absence globale d’erreurs.

Une lecture ciblée activity/services avec mode non interactif explicite passe ensuite. Le pilote v5, avec lectures non interactives et transferts encodés, réussit entièrement. Ce résultat valide cette configuration dans cet essai ; il n’isole pas la cause de chacun des anciens codes 255, ni une fiabilité universelle.

Aucun APK installé, cache/donnée utilisateur effacé, réglage changé, dessin piloté, lecteur d’horloges ou redirection lancé. Banc a été ramené au premier plan, conformément à la demande antérieure de l’utilisateur. Aucun autre essai n’est lancé après le succès final ; l’A53 peut être débranché.

## Coûts et suite locale

Dans l’essai réussi, la lecture fenêtre prend 150,4683 ms et la lecture SurfaceFlinger encodée 184,8188 ms : **335,2871 ms pour une paire**. Doubler ces deux coûts donnerait 670,5742 ms, avant les relevés de processus ; c’est une projection à partir de cette paire, pas une mesure de deux paires successives.

Le contrôle de propriété complet à chaque relevé reste donc incompatible avec le budget actuel de 250 ms. Il reste à préparer localement un protocole distinguant contrôles complets aux bornes et gardes légères pendant la fenêtre. Le conducteur conjoint de 60 secondes, les domaines d’horloge, l’indépendance des présentations et la calibration ne sont pas admis par ce pilote. Aucun FPS ni gain candidat n’est publié.

Les sources produit sont inchangées depuis `246576253c74b5b60306a1b41424551107e232d4` : les 2 015 tests / 172 fichiers antérieurs sont réutilisés. Les 33 tests précédents de l’inspecteur et de l’I/O sont réutilisés par identité des sources. Les sept défauts historiques de formatage restent ouverts ; pas de contrôle produit globalement vert revendiqué.

Sources et preuves : `outputs/progressive-terrain/normal-power-proto-local-2026-10-25`. Archive : `docs/research/experiments/power-proto-a53-2026-10-25`. Les reçus bruts des services restent privés dans le dossier ignoré ; l’archive conserve leurs empreintes, les faits utiles Banc, les versions de code, tests et manifestes. Les cinq espaces Git et travaux étrangers sont contrôlés à la clôture. Pas de copie d’APK/pack ni de push.
