# Lecteur canvas — arrêt du pilote A53 sur les témoins, 13 octobre 2026

**La référence passe les captures complètes 2D/3D et la couverture réelle est
de 100 %. Le lecteur reconnaît des canvas, puis le pilote s'arrête sur la limite
de 4 Mio de témoins de pixels. Aucun passage de performance, trace ou candidat
installé. L'entrant et les fichiers sauvegardés sont restaurés exactement.**

Three.js reste le moteur. Base `15ddcc4215addcf108da6090436d5302df009a7e` ;
[nouveaux APK canvas et lanceur](NORMALES_APK_CANVAS_PREPARES_2026-10-13.md),
installation et pilote explicitement autorisés par le propriétaire.

## Résultats acquis

A53 `SM-A536B` / `R5CT309CGAV`, déverrouillé, thermique 0, batterie 25 °C,
aucun guidage/REC. Sauvegardes actuelles vérifiées : réglages 27 136 octets,
petites données 231 936 octets. Entrant réutilisé après égalité du SHA actuel
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.

| Contrôle référence | Cache / actives | Trois captures téléphone | Trois conversions sur PC |
| ------------------ | --------------- | ------------------------ | ------------------------ |
| 2D                 | 65 / 45         | 4,1 ; 1,4 ; 1,1 ms       | 0,892 ; 0,348 ; 0,283 ms |
| 3D                 | 120 / 55        | 1,3 ; 2,2 ; 1,7 ms       | 0,617 ; 1,181 ; 0,943 ms |

Les six captures synchrones restent sous le plafond de 5 ms et les états sont
stables selon les critères complets existants (cache/LRU/alias/profil/travaux).
En 2D : 18 lectures légères, maximum 0,4 ms, attente totale 10 479 ms.
En 3D : 14 lectures légères, maximum 0,1 ms, attente totale 8 331 ms.
Les deux attentes restent sous le délai partagé de 60 secondes.

La couverture du terrain déplacé mesure **414 720 pixels valides sur 414 720**,
0 invalide/non couvert, sur le buffer réel de 432×960 pixels. Ratio 1, contrôle
admis en 45,7 ms, hors fenêtre de performance et sous son plafond de 1 500 ms.
La résidence 3D, ses coûts hôte et la couverture sont cette fois conservés avant
l'empreinte, malgré l'arrêt qui suit.

Les six bruts sont également restitués sur PC et comparés aux observations
canoniques réellement utilisées. Les durées de lecture distante, tailles JSON
et coûts de mesure de ces tailles sont conservés séparément ; la lecture distante
ne permet pas d'isoler la sérialisation native. Le plafond de 5 ms porte uniquement
sur la capture brute synchrone, pas sur le contrôle entier avec transfert/tri.

## Arrêt et portée

Phase `reference:3d-controls`, appel d'empreinte :
`Mutable canvas witness 4MiB bound exceeded`. Cette garde intervient après
reconnaissance d'un propriétaire mutable supporté et lecture/hash de ses pixels.
L'ancien arrêt `Unsupported resident image owner` n'est pas observé avant cette
nouvelle limite. Cela ne prouve pas que toutes les ressources restantes seraient
supportées ni que le contenu complet est comparable.

Le nombre exact de propriétaires mutables, leurs classes et le compteur d'octets
ayant déclenché l'erreur ne sont pas enregistrés. Seul le dépassement du seuil
de 4 194 304 octets, attesté par le chemin qualifié du helper, est établi. Cette
limite concerne les **témoins du lecteur de diagnostic**, pas la mémoire totale
de SunTrail. Aucun pic de RAM réel n'est mesuré.

La garde n'a pas été relevée, aucun contenu partiel admis, aucune purge ou GC.
Empreinte incomplète, méthode globale non admise ; ni candidat installé, ni fenêtre
de 30 secondes, trace, présentations physiques ou PSS. Aucun gain général de
fluidité/mémoire/autonomie, aucune intégration de RG/gardes. Les observations du
pilote précédent ne forment pas une paire de performances contrôlée avec celles-ci.
La présente campagne est consommée et n'est pas relancée.

## Restauration et conservation

Restauré le **13 octobre à 13:14:17 Suisse** (`2026-10-13T11:14:17.807Z`
pour les contrôles). Six vérifications vraies : trois APK/UID/versions exacts,
fichiers de réglages exacts, fichiers de données sauvegardés exacts, redirections
ADB exactes, cinq espaces Git exacts et Diagnostic arrêté. Production et Progressive
préservés. Cookies/caches hors sauvegarde ne sont pas revendiqués comme restaurés.

Sources qualifiées encore identiques à leurs SHA. Sources produit inchangées,
sept fichiers étrangers conservés. Petites preuves archivées sans réglages privés,
nouveau pack ou APK de récupération supplémentaire. Aucun push/publication.

## Suite

Revenir en local à la conception de la vérification des images mutables : conserver
tous les critères de contenu et de cohérence, mais éviter de retenir simultanément
tous les pixels des canvas. Évaluer une méthode utilisant des empreintes compactes
avec une vérification finale qui conserve la détection de mutation et les bornes,
avant de préparer un nouvel essai distinct. Enregistrer aussi le compteur et la
classe responsables d'un éventuel dépassement, sans admettre de données partielles.

Ne pas augmenter le seuil ni rejouer cette campagne pour obtenir un résultat
favorable. Le téléphone n'est pas nécessaire à cette prochaine étape locale.

[Revue](experiments/normal-canvas-a53-2026-10-13/review.json.gz),
[résidence 3D](experiments/normal-canvas-a53-2026-10-13/reference-3d-residence.json.gz),
[couverture](experiments/normal-canvas-a53-2026-10-13/reference-coverage-before-content.json.gz),
[résultat du pilote](experiments/normal-canvas-a53-2026-10-13/pilot-result.json.gz)
et [restauration](experiments/normal-canvas-a53-2026-10-13/restoration.json.gz).
