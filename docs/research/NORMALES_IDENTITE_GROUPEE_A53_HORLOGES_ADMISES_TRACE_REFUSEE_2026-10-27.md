# A53 : identité et alignement admis, configuration de trace refusée — 27 octobre 2026

Le pilote v6 franchit les deux blocages précédents sur l'A53 : **identité du
lecteur contrôlée en 110,3 ms avant et 188,3 ms après**, sous les 500 ms prévues ;
**incertitude d'alignement de 98,842401 ms**, sous les 100 ms du contrat. La
minute de rendu se termine, les images sont conformes et la trace est récupérée.
L'essai reste refusé ensuite par le contrôle de qualité de trace. Aucun gain
de fluidité, FPS présenté ou résultat candidat n'est admis.

## Résultats natifs obtenus

Les buffers d'identité extraits des deux commandes groupées sont revérifiés
hors ligne : PID, UID 2000, boot, durée de vie, absence de traceur et arguments
exacts correspondent avant/après. Le lecteur reçoit ses quatre demandes BOOT,
acquitte l'arrêt Q, puis son absence est observée. Tous les contrôles de fin
prévus passent, sans ressource distante en attente.

Banc est disponible et son APK de référence reste identique avant/après.
La fenêtre nominale de 60 secondes se termine sans faute, avec huit ancres
et 7 183 soumissions de dessin. **Ce nombre n'est pas un nombre d'images
présentées ni une mesure de FPS.** La garde légère atteint 2,3 ms, sous 5 ms.
Les empreintes des images initiale et finale restent identiques à la référence
native attendue. Le processus et la couche de Banc restent les mêmes.

La capture demandée de 70 secondes se termine et transfère 3 249 551 octets,
avec propriétaire, inode et empreinte stables. SHA-256 sauvegardé :
`5447c1133e0cc9313692fc233936335330ad4162f4425603e8529c894dc98721`.
Les mêmes octets servent à l'analyse et au diagnostic PC.

Le helper d'alignement inchangé reproduit le passage sous 100 ms à partir des
huit ancres sauvegardées. La marge n'est que de 1,16 ms sur ce passage unique :
aucune robustesse répétée n'en est déduite. Ce résultat reste conditionnel aux
hypothèses de précision/dérive du contrat ; il ne qualifie pas physiquement
les horloges, leur namespace ou la calibration. Le contrôle des horloges de la
trace elle-même et la couverture FrameTimeline ne sont pas encore exécutés.

## Refus de trace conservé

Le processeur réel de trace est exécuté. Le contrôle `query:errors` retourne :

| Compteur | Valeur | Sévérité |
| --- | ---: | --- |
| `traced_chunks_discarded` | 1 | info |
| `config_write_into_file_no_flush` | 1 | error |
| `config_write_into_file_discard` | 1 | data_loss |

Les deux compteurs `config_…` décrivent la configuration d'enregistrement :
écriture dans un fichier sans `flush_period_ms` et tampon `DISCARD`. Perfetto
signale cette combinaison et recommande des tampons `RING_BUFFER` pour ce
mode. Les messages sont présents dans le journal du processeur sauvegardé et
dans ses [descriptions officielles de statistiques](https://perfetto.dev/docs/analysis/sql-stats).
La configuration préparée ne passe donc pas notre contrat de qualité ; elle
doit être corrigée localement, sans ignorer ces lignes.

Le diagnostic PC distinct relève zéro dans les compteurs spécifiques du tampon
pour les chunks abandonnés, écrasements, pertes de séquences/paquets et échecs
de vidange. Le compteur global non indexé reste à un ; sa portée ne permet pas
d'identifier une image du banc perdue. **Aucune corruption ou perte d'images
précise n'est déduite de ces seuls résultats**, et les zéros ne justifient pas
de transformer le refus initial en succès. Le format de configuration est
également décrit dans le [code AOSP de Perfetto](https://android.googlesource.com/platform/external/perfetto/+/refs/heads/ui-stable/src/trace_processor/storage/stats.h).

Le sous-processus d'analyse se termine avec son code de refus 1 en 660 ms ;
il ne dépasse pas son délai. L'analyse originale s'arrête avant les requêtes
de bornes, domaines d'horloge de trace, processus et FrameTimeline. Le diagnostic
ultérieur lit seulement les statistiques, sur PC, dans une sortie séparée,
sans modifier le fichier ni reprendre l'admission après l'erreur.

## Clôture et suite

Essai unique terminé en 81,98 secondes, sous les 150 secondes autorisées.
Journal complet : 454 enregistrements, 2 895 579 octets. Module, sessions,
sockets, enfants locaux et redirection possédée fermés ; lecteur et client de
capture absents, aucune ressource distante en attente. Aucun APK ou réglage
modifié, aucun fichier de lecteur copié ; les mesures restent conservées.

La suite est locale : préparer un mode de tampon et des vidanges périodiques
conformes à l'écriture en fichier, tout en bornant leur coût pendant le rendu.
Durée, volume, fin naturelle, propriété et intégrité du fichier devront rester
contrôlés. Cette nouvelle configuration n'est pas implémentée par le présent
lot ; nouveau plan testé et scellé puis accord distinct avant autre essai A53.

Les 254 sources/quatre outils, les anciens refus, le produit et les cinq
espaces sont préservés. Les 70 tests du conducteur inchangé restent valides
pour leur périmètre local. Archive légère sans trace brute, journal Android
privé, APK, pack ou autorisation :
[manifeste](experiments/boot-owner-packed-a53-trace-refusal-2026-10-27/manifest.json).
