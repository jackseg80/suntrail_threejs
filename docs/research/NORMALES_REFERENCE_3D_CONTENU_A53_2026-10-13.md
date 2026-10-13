# Référence 3D et contenu compact — A53, 13 octobre 2026

**La référence atteint la 3D, couvre 100 % du viewport et collecte une empreinte
complète. Le validateur hôte échoue ensuite sur une comparaison de formes de
caméra incompatibles. Le résultat natif reste `completed:false` : aucun candidat
ou gain mémoire/fluidité qualifié. APK entrant et fichiers sauvegardés restaurés,
six vérifications vraies.**

Base Git `9c81ce2a56186902bf432981e980090f2cd1bc32` ; parcours
[préparé et qualifié localement](NORMALES_REFERENCE_3D_CONTENU_PREPARATION_2026-10-13.md).
Le propriétaire autorise distinctement ce contrôle 2D→3D/contenu, avec l'APK
existant SHA `76086d202439ee87bb2994364434050b340e75830135cb7c06391ef59d02311e`.
A53 SM-A536B déverrouillé, sans guidage/REC, thermique 0, batterie 23,5 °C au
préflight. Aucun nouvel APK construit ni grosse copie locale.

## Collecte acquise

| Mode | Cache / actives | Trois captures brutes | Délai de collecte |
| ---- | --------------: | --------------------- | ----------------: |
| 2D   |         65 / 45 | 4,9 / 1,3 / 1,2 ms    |         11 371 ms |
| 3D   |        120 / 57 | 0,7 / 1,6 / 1,2 ms    |          7 802 ms |

Les trois derniers états de chaque mode sont stables selon les critères complets
de résidence/LRU/alias/travaux privés. Les états après l'empreinte correspondent
à ceux préparés en 3D. Plafond brut 5 ms et délai 60 s inchangés. La première
capture 2D à 4,9 ms laisse seulement 0,1 ms de marge observée : aucun coût fiable
dans tous les contextes établi.

Masque du buffer réellement dessiné : 432×960, 414 720 pixels valides,
aucun pixel invalide ou découvert, coût 53,1 ms sous la limite 1 500 ms.
Pose imposée `[0,19000,9000]`, cible `[0,1500,0]`, origine identique.
57 normales bitmap visibles de référence, aucune normale RG ; hook réel de
scène observé, 181 soumissions et aucun rejet. Les soumissions ne constituent
pas un comptage de frames présentées par Android.

Empreinte complète des rasters de base et hauteurs résidentes, normales exclues :
274 ressources hachées, 197 145 792 octets cumulés (environ 188 Mio), 4 347,1 ms
sous la limite 30 s. 43 canvas mutables relus, témoins SHA de **1 376 octets**,
7 740 000 octets de vérification, relecture/vérification 165,8 ms dont hachage
synchrone 98,4 ms. Scratch logique maximal déclaré 3 147 104 octets ; ce n'est
pas une mesure PSS ou GPU. Les reçus bruts sont archivés et recanonisés sur PC.
Les limites de ressources, transport et contenu restent inchangées.

## Erreur du validateur, résultat conservé

L'adaptateur natif finit sa préparation et sauvegarde `reference-prepared.json`.
Puis `content-gate.mjs:78` compare intégralement `scene.pose` (position, cible,
quaternion et matrices) à `pose` (position, cible, origine). Les champs décrivent
des objets différents : cette égalité ne peut pas passer sur les données réelles.
Le test simulé utilisait à tort la même forme pour les deux. C'est une erreur
du validateur et de sa fixture, pas une différence de position observée.

La relecture indépendante reproduit l'échec original. Position, cible et origine
correspondent exactement ; la pose observée correspond aussi à la dernière pose
réellement soumise. Les critères de résidence et de contenu passent séparément.
Cela ne remplace pas le résultat du lanceur : `contentFingerprintAdmitted:false`,
`completed:false`, campagne consommée. Aucun seuil relevé ni relance favorable.

## Restauration et suite

Restauration vérifiée **le 13 octobre à 19:22:37 Suisse**
(`2026-10-13T17:22:37.318Z`). APK entrant SHA
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`, réglages
27 136 octets et petites données 231 936 octets restaurés. Six contrôles vrais :
packages/UID/versions, réglages, données sauvegardées, redirections ADB,
cinq espaces Git, Diagnostic arrêté. Production et Progressive préservés ;
aucune donnée effacée. Cookies/caches hors sauvegarde non revendiqués.

Suite locale : corriger la comparaison des champs de caméra et utiliser la forme
réelle dans les tests, avec cas négatifs sur cadrage et soumission. Relire les
preuves sauvegardées, sans nouvelle installation ni modification de cette
campagne fermée. Toute admission locale corrigée sera distinguée de l'échec
original. Pas de paire candidate, trace, fenêtre, FPS/PSS, push ou publication.
Three.js reste retenu ; RG/gardes reste expérimental.

[Revue](experiments/normal-reference-3d-content-a53-2026-10-13/review.json.gz),
[préparation 3D observée](experiments/normal-reference-3d-content-a53-2026-10-13/reference-prepared.json.gz),
[résultat original](experiments/normal-reference-3d-content-a53-2026-10-13/pilot-result.json.gz),
[restauration](experiments/normal-reference-3d-content-a53-2026-10-13/restoration.json.gz).
