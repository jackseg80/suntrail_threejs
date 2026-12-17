# A53 : capture récupérée, alignement des horloges refusé — 27 octobre 2026

Le pilote unique autorisé franchit le blocage de sortie Perfetto : **le service
crée le fichier, la minute de rendu se termine et 3 190 698 octets sont récupérés
sur PC avec la même empreinte avant/après transfert**. L'analyse refuse ensuite
l'alignement des horloges : incertitude de **152,218 ms**, supérieure au budget
inchangé de 100 ms. Aucun résultat de fluidité ni gain candidat n'est qualifié.

## Vérifications obtenues sur l'appareil

Le conducteur ouvre lui-même SunTrail Banc. L'APK de référence est identique
avant/après ; le terrain passe de `checking` à `rendered` en deux lectures
(272,4 ms). Ce passage exerce donc réellement l'attente de disponibilité.
Les images initiale et finale correspondent à l'empreinte native attendue
`fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427`.

Le service `traced` est accessible ; son UID **observé sur ce Samsung est 9999**,
distinct de celui du client shell (2000). Son identité reste stable. Le fichier
créé directement par le service conserve propriétaire, mode, lien unique,
périphérique et inode jusqu'au transfert. La création exclusive est demandée
par la configuration ; son implémentation Samsung n'est pas attestée
indépendamment par cet essai.

La session demandée dure 70 secondes. Sa fin naturelle et l'absence du client
sont confirmées avant et après transfert. Le fichier sauvegardé porte le SHA-256
`d984da7172e338ab90574d700c282b5673a5180baee0793917fadfa353e74a24`.
La couverture temporelle exacte et le contenu FrameTimeline ne sont pas encore
validés : l'analyse s'arrête avant toute requête au processeur de trace.

La fenêtre nominale de 60 secondes se termine sans faute et conserve huit
ancres d'horloge. Elle contient 7 179 soumissions de dessin, **ce qui n'est pas
un nombre d'images présentées ni une mesure de FPS**. La garde légère atteint
2,9 ms au maximum, sous sa limite de 5 ms. Le processus et la couche de Banc
sont identiques aux contrôles avant/après.

## Refus conservé et suite locale

Le sous-processus d'analyse se termine normalement avec le code de refus 1 en
488 ms. Ce n'est pas un dépassement de son délai : le message générique du
conducteur est précisé par `analysis/refusal.json` et l'erreur Python sauvegardée.
L'algorithme inchangé, rejoué uniquement sur les huit ancres enregistrées,
reproduit exactement l'incertitude de **152 217 956 ns**. Les lectures BOOT sont
encadrées par des allers-retours hôte de 96,2 à 105,4 ms ; celles du navigateur
par 21,2 à 32,8 ms. Les lectures passent individuellement leur plafond de 250 ms,
mais leur combinaison avec précision et dérive dépasse le budget d'alignement.

La prochaine préparation doit réduire ou mieux borner le transport des ancres
en conservant les preuves temporelles. Elle se fait en local sur ces fichiers ;
ne pas augmenter silencieusement le seuil, corriger les données natives ou
convertir ce refus en admission. L'original reste intact. Pas de nouveau test
téléphone automatique sous cet accord.

## Clôture et conservation

Essai terminé en 80,63 secondes, sous le plafond de 150 secondes. Module
temporaire retiré, session/socket fermés, processus locaux terminés et
redirection possédée retirée ; liste finale vide comme à l'entrée. Session et
client de trace absents, aucun nettoyage distant en attente. Les fichiers de
mesure sont conservés comme autorisé. Aucun APK installé ni réglage modifié.

Journal complet : 452 enregistrements, 2 903 091 octets. Les 201 sources et les
quatre outils scellés sont inchangés ; les 58 tests locaux du lot précédent
restent réutilisables, sans nouvelle exécution gratuite. Produit et cinq espaces
de travail préservés. Aucun nouveau moteur adopté, aucune comparaison candidat.

Preuves et diagnostic hors ligne :
[manifeste](experiments/service-output-a53-clock-refusal-2026-10-27/manifest.json).
Les originaux natifs restent privés sur le PC ; l'archive suivie ne copie ni
trace brute, journal privé, APK, pack ni autorisation.
