# Inspection A53 : arrêt avant vérification de la couche — 25 octobre 2026

Le pilote natif de lecture seule s’est arrêté dans son précontrôle. Aucune inspection du propriétaire de fenêtre/buffer ni mesure de présentation n’a été atteinte. Le refus est conservé ; le pilote complet n’a pas été rejoué. À la demande suivante de l’utilisateur, SunTrail Banc a été ramené au premier plan séparément.

## Résultat du pilote

Essai `owner-a53-20261025-one`, début à 08:31:59 UTC / 09:31:59 Europe/Zurich. Manifeste SHA-256 `ca59225cab451de8866edef8b0767724824ce150195e5735e3f7c5d3962a694a`, sources et ADB vérifiés. Le branchement annoncé par l’utilisateur répondait au contrôle en lecture seule proposé ; aucune fenêtre de rendu n’était autorisée.

Cinq commandes ont été exécutées : état ADB, modèle, SDK, utilisateur Android et `dumpsys power`. Les quatre premières réussissent : `device`, `SM-A536B`, SDK 36, utilisateur 0. La cinquième renvoie **255** en 197,6957 ms, avec stderr vide et 207 344 octets de sortie. Le délai de 2 secondes n’est pas dépassé et aucun arrêt local sur timeout n’est enregistré. Le contenu rapporte `mWakefulness=Awake`, mais cette sortie en erreur n’est pas acceptée comme précontrôle réussi. Déverrouillage, activité Banc, APK et couche n’ont pas été contrôlés dans cet essai.

Le pilote termine en 643,606 ms et confirme la fermeture de ses enfants locaux. Il ne prouve pas une terminaison distante par un arrêt du client. Aucun rendu, installation, lecteur d’horloges, redirection, écriture de fichier téléphone ou changement de réglage n’a été demandé. La cause du code 255 demeure inconnue.

## Ouverture demandée par l’utilisateur et diagnostic distinct

L’utilisateur demande ensuite que l’agent ouvre SunTrail Banc. Une lecture du chemin du paquet identifie `com.suntrail.threejs.benchmark` ; l’APK est vérifié à `7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`. La commande ciblée `am start -W` de `BenchActivity` répond `Status: ok`, `LaunchState: HOT` et indique que la tâche existante est ramenée au premier plan. Cela confirme l’ouverture de la bonne activité ; aucune nouvelle image du terrain ou vérification de couche n’est revendiquée.

Une lecture diagnostique isolée de `dumpsys power`, avec l’entrée standard en pipe comme dans l’ancien outil, renvoie également **255**, en 333,9749 ms, avec stderr vide et 680 464 octets de sortie. Aucun timeout/kill local n’est enregistré. Le changement de mode d’entrée standard ne résout pas l’erreur dans cette observation ; il ne suffit pas à attribuer la cause. Le pilote complet reste clos.

Le bilan comprend neuf appels ADB : cinq du pilote, une recherche du chemin du paquet, deux pour vérification de l’APK et ouverture demandée, puis une lecture diagnostique. Huit appels ont un reçu local brut ; la recherche initiale du chemin est également tracée dans la sortie d’outil du chat. Aucun appel supplémentaire n’est déduit ni inventé.

## Preuves et limites

Les sept reçus privés du pilote restent dans `outputs/progressive-terrain/normal-native-owner-prepared-local-2026-10-25/runs/owner-a53-20261025-one`. Les preuves complémentaires restent dans `outputs/progressive-terrain/normal-native-owner-a53-2026-10-25`. Les sorties complètes du service power contiennent des informations sans rapport avec SunTrail : elles sont conservées localement et exclues de l’archive Git. L’archive contient les empreintes, tailles, codes de sortie et témoins utiles, ainsi que le reçu d’ouverture Banc.

L’analyse vérifie les empreintes brutes, la séquence exacte des cinq commandes, les quatre codes zéro puis le code 255, les délais, la fermeture des enfants locaux, le code du diagnostic et l’accusé d’ouverture de Banc. Le pilote reste **refusé**, même si cette vérification des preuves passe. Les 33 tests de préparation sont réutilisés par identité des sources ; aucun code de méthode ou de produit n’a été modifié. Les 2 015 tests produit / 172 fichiers antérieurs restent réutilisés ; sept défauts historiques de formatage restent ouverts.

Les cinq espaces Git et les travaux étrangers sont contrôlés à la clôture ; aucun push. Archive : `docs/research/experiments/native-owner-a53-2026-10-25`.

## Suite

Préparer une lecture compacte et vérifiable de l’état de veille afin d’éviter la dépendance au dump power complet, puis qualifier ce nouveau précontrôle avant un nouvel essai de propriété. Ne pas ignorer le code 255 et ne pas rouvrir automatiquement le pilote clos.

Le coût historique de 470,309 ms pour deux inspections complètes n’a pas été remesuré ici. Le conducteur conjoint demeure fermé ; contenu WebGL, domaine d’horloge, indépendance, couverture, calibration et performance restent non qualifiés. Three.js reste retenu, sans nouveau gain revendiqué.
