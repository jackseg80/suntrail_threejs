# Paire à contrôle caméra corrigé — arrêt A53 du 13 octobre 2026

**Le premier manifeste complet 2D de la référence coûte 5,6 ms et dépasse le
plafond 5 ms. Le pilote s'arrête : aucun candidat installé, passage 3D, contrôle
caméra corrigé, trace ou fenêtre. APK entrant et fichiers sauvegardés restaurés,
six vérifications vraies. Aucune comparaison mémoire/fluidité acquise.**

Base Git `c48f56c20bb1de4b0306435bbba689acfe2d05fb` ;
[paire préparée et qualifiée localement](NORMALES_COMPARAISON_CAMERA_PREPARATION_2026-10-13.md).
Le propriétaire autorise distinctement l'installation des deux APK existants et
le pilote, avec arrêt et restauration. Nouvelle portée
`camera-checked-compact-pair`, campagne unique consommée.

## Observation acquise et limites

A53 SM-A536B déverrouillé, sans guidage/REC, thermique 0, batterie 25,5 °C au
préflight. Seule la référence compacte SHA
`067bc2d480895fb1f57382572ca596d21877e03deebadb6c465837cb0e935c71` est installée.
Seize lectures légères, maximum 1,8 ms ; les trois dernières annoncent 45 actives
et aucun travail privé en vol. Cela ne prouve pas l'identité du cache complet.

| Phase du premier contrôle complet | Temps mesuré |
| --------------------------------- | -----------: |
| Cache                             |       3,1 ms |
| Actives                           |       0,9 ms |
| Fading                            |       0,1 ms |
| File terrain                      |       0,4 ms |
| Workers                           |       0,5 ms |
| Préchargement                     |       0,1 ms |
| Métadonnées                       |       0,5 ms |
| **Total**                         |   **5,6 ms** |

Collecte jusqu'à l'arrêt : 9 317 ms, sous 60 s. L'erreur est
`RESIDENCE_BUDGET`, phase `total`, seuil 5 ms. Aucun brut complet ne sort du
téléphone : reçu `raw:null`, aucune canonicalisation, zéro capture admise.
`maxFullMs:0` signifie ici zéro capture admise, pas un coût nul. Les durées
internes sont conservées dans le message d'erreur ; elles ne mesurent pas un FPS.

Ces APK précèdent les compteurs d'erreur du diagnostic référence seul. Leur
message ne contient pas le nombre d'entrées du cache ; il reste inconnu. Les
45 actives de la lecture légère sont observées séparément, pas extraites d'un
manifeste complet. On ne leur attribue pas les 65 entrées du passage précédent.
Le parseur distingue ce message historique du format étendu ; les preuves
brutes et ses durées sont rapprochées du résultat et de l'échec de collecte.

La garde de caméra corrigée n'est pas atteinte : ses tests locaux restent acquis,
mais cet arrêt n'est ni une nouvelle réussite ni un nouvel échec natif de cette
garde. Aucun candidat RG/gardes installé ou mesuré, aucune trace/fenêtre/horloge,
présentation Android ou PSS. `completed:false`, admission de méthode et
comparaison mémoire toujours fausses. Sources et APK sont ceux vérifiés, aucun
nouveau binaire construit ou copié.

## Restauration et décision

Restauration vérifiée **le 13 octobre à 19:47:29 Suisse**
(`2026-10-13T17:47:29.478Z`). APK entrant SHA
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`, réglages
27 136 octets et petites données 231 936 octets restaurés. Six contrôles vrais :
packages/UID/versions, réglages, données sauvegardées, redirections ADB,
cinq espaces Git et Diagnostic arrêté. Production et Progressive préservés ;
aucune donnée effacée. Cookies/caches hors sauvegarde non revendiqués.

L'observateur complet n'est pas régulièrement sous le plafond actuel. Les
réussites de référence précédentes avec peu de marge ne suffisent pas à admettre
cette paire. Cet arrêt ne permet pas de conclure que le candidat accélère ou
ralentit l'application. **Three.js reste retenu ; RG/gardes reste isolé.**

Ne pas rejouer cette campagne, attendre un passage favorable ou relever le seuil.
La prochaine action doit être locale : revoir la stratégie de contrôle complet
et son coût au premier appel avant de préparer un nouvel essai. Toute autre
stratégie devra conserver une preuve complète et cohérente du cache/contenu,
un contrat de coût explicite, et être qualifiée avec des cas défavorables ; une
capture partielle ou une simple chauffe ne remplace pas cette preuve. Aucun
nouveau pilote appareil proposé par ce résultat. Pas de promotion, push ou
publication ; les qualifications produit inchangées ne sont pas rejouées.

[Revue](experiments/normal-camera-pair-a53-2026-10-13/review.json.gz),
[erreur brute](experiments/normal-camera-pair-a53-2026-10-13/reference-raw-snapshot-1.json.gz),
[collecte arrêtée](experiments/normal-camera-pair-a53-2026-10-13/reference-settle-failure-2d.json.gz),
[résultat](experiments/normal-camera-pair-a53-2026-10-13/pilot-result.json.gz),
[restauration](experiments/normal-camera-pair-a53-2026-10-13/restoration.json.gz).
