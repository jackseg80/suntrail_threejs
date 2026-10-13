# Témoins compacts — arrêt précoce A53, 13 octobre 2026

**Le pilote autorisé s'arrête à la première tentative de capture complète 2D
de la référence : 6,2 ms contre le plafond de 5 ms. Les témoins compacts ne sont
pas atteints. Aucun candidat, passage 3D, fenêtre, trace ou mesure PSS/FPS.
L'APK entrant et les données/réglages sauvegardés sont restaurés exactement.**

Base Git `28b5f6a2039b686917bc3611ca7808bd5084730b` ;
[APK et pilote qualifiés](NORMALES_APK_TEMOINS_COMPACTS_PREPARES_2026-10-13.md).
Le propriétaire a explicitement autorisé ces deux APK et ce pilote unique.
Three.js reste le moteur ; candidat RG/gardes toujours isolé.

## Observations

A53 SM-A536B / R5CT309CGAV, thermique 0, batterie 24,7 °C, déverrouillé,
sans guidage/REC au départ. Sauvegardes actuelles vérifiées : réglages 27136
octets, petites données 231936 octets. APK entrant réutilisé après égalité du SHA
installé `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.

La lecture légère des travaux privés effectue 18 observations, maximum 0,8 ms.
Les trois dernières observations sont calmes selon ses critères ; elles ne
constituent pas une admission du cache/contenu complet. Attente totale 10940 ms,
inférieure au délai partagé 60 s.

La première capture brute complète échoue avec `RESIDENCE_BUDGET` :

| Phase interne         | Durée observée |
| --------------------- | -------------: |
| Cache                 |         5,2 ms |
| Tuiles actives        |         0,4 ms |
| Tuiles en disparition |         0,1 ms |
| File                  |         0,1 ms |
| Workers               |         0,1 ms |
| Préchargement         |           0 ms |
| Métadonnées           |         0,3 ms |
| Total                 |     **6,2 ms** |

Durées arrondies de `performance.now` : elles décrivent ce contrôle, pas le temps
de chargement de la carte ni ses frames présentées. La phase cache concentre
le dépassement ; le détail de ses opérations internes n'est pas enregistré.
Le nombre exact d'entrées du cache ayant déclenché l'arrêt n'est pas disponible.

Phase du lanceur `reference:2d-residence`, zéro observation complète admise.
Le lecteur conserve le message structuré d'échec, `raw:null`, aucune conversion
PC ni taille de transfert réussie. `maxFullMs:0` dans la collecte signifie aucun
échantillon complet retourné ; **ce n'est pas une capture à coût nul**. Le coût
réel de l'échec est celui de son message : 6,2 ms, budget 5 ms.

## Portée et restauration

Cet essai ne permet pas d'évaluer le nouveau SHA synchrone sur A53, de confirmer
la suppression du blocage précédent à 4 Mio de témoins ni de comparer la mémoire
ou la fluidité. Il ne réfute pas non plus le contenu compact validé en local.
La garde n'a pas été augmentée, aucune purge/GC, aucune donnée partielle admise,
aucune relance favorable. Campagne consommée ; gain global et décision RG/gardes
toujours ouverts. Les anciennes captures de référence ne forment pas une paire
comparable avec cet échec.

Restauration vérifiée le **13 octobre à 13:58:06 Suisse**
(`2026-10-13T11:58:06.092Z`). Six contrôles vrais : APK/UID/versions des trois
applications, fichiers des réglages, fichiers des données sauvegardés,
redirections ADB, cinq espaces Git et Diagnostic arrêté. Production et Progressive
préservés, aucune donnée effacée. Cookies/caches hors sauvegarde non revendiqués.

Sources du pilote et des observateurs encore identiques aux empreintes qualifiées.
Sources produit et sept fichiers étrangers préservés. Petites preuves publiques
archivées ; sauvegardes privées, APK et pack exclus du dépôt. Aucun push/publication.

## Prochaine action

Revenir au banc local du manifeste du cache : identifier le coût interne qui
compose ces 5,2 ms et vérifier si une capture complète peut être moins coûteuse
en conservant identités/LRU, propriétaires, alias, types, dimensions et détection
des mutations. Ne pas modifier les seuils ou accepter la seule lecture légère.
Le téléphone n'est pas nécessaire à ce diagnostic local ; une autre installation
ne se justifiera qu'après une correction qualifiée. Aucun nouvel APK prévu dans
ce lot de résultats.

[Revue](experiments/normal-compact-a53-2026-10-13/review.json.gz),
[arrêt](experiments/normal-compact-a53-2026-10-13/stop-summary.json.gz),
[résultat](experiments/normal-compact-a53-2026-10-13/pilot-result.json.gz),
[restauration](experiments/normal-compact-a53-2026-10-13/restoration.json.gz),
[relais](experiments/normal-compact-a53-2026-10-13/HANDOFF.md).
