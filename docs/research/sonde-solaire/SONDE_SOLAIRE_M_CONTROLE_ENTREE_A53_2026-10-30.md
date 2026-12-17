# Sonde solaire M — contrôle d'entrée A53 clos et correctif local

Le 30 octobre 2026, la tentative autorisée `pair-a53-20261030-one`, plan v2,
s'arrête au contrôle d'espace libre, **avant toute installation ou ouverture
d'application et avant toute mesure**. Le relevé couvre 87 commandes instrumentées
et une identification bornée de l'appareil. Les 87 commandes se terminent sans
erreur ; leur fenêtre observée est de 22,51 secondes, pas une durée de rendu.

Le refus vient du lecteur de résultat : la commande ciblée `df -k /data` annonce
le volume sous `/storage/emulated/0/Android/obb`, avec 52 792 924 Kio disponibles.
L'ancien lecteur exigeait à tort le nom de montage `/data`. Il ne s'agit pas
d'un manque d'espace ni d'un échec du moteur A ou M.

Seul le maintien éveillé USB est temporairement passé de 0 à 2 ; sa restitution
à 0 est vérifiée. Enfants locaux et connexions sont fermés. Aucun APK ou réglage
SunTrail n'a été changé ; aucune restauration d'application n'est nécessaire.
Les trois APK complets reconstruits sur le PC sont vérifiés puis retirés :
**1 961 530 086 octets libérés**, sauvegardes compactes et binaires sources préservés.
Les 95 fichiers de preuve native privés restent sur le PC, hors Git.

Le correctif local **v3** accepte un alias de montage uniquement dans la réponse
à la même commande ciblée. Il exige une unique ligne de volume, le format KiB,
des nombres entiers exacts et cohérents, et refuse les lignes ambiguës, tronquées
ou débordantes. Le seuil de 2 Gio libres sur le téléphone ne change pas.
Le nettoyage retire désormais les APK PC inutilisés après un refus précédant
toute installation, seulement après contrôle de leur propriété et de leurs hashes.

**20 tests locaux passent**, dont le rejeu de la réponse réelle et les refus de
formats/valeurs invalides. Les 34 tests et deux redémarrages réels de bureau
précédents restent valides sur leurs sources inchangées. Syntaxe et lint des
scripts de ce lot passent ; les sources produit ne changent pas.

Cette preuve corrige le contrôle d'entrée ; elle ne qualifie ni une comparaison
A/M actuelle, ni la restauration des préférences dans la WebView A53. M reste
désactivé par défaut. La campagne complète reste ouverte.

Le plan v2 et l'essai refusé sont conservés. Son accord est consommé et exclu
du plan v3. La prochaine comparaison demande un nouvel accord pour le même
périmètre : A puis M, un trajet de 60 secondes par version, quinze minutes maximum,
restauration de l'APK entrant et des quinze préférences avec deux démarrages de
contrôle, veille USB conditionnelle puis restituée, arrêt au premier refus sans
réessai automatique. Autres SunTrail préservés, aucun effacement de données.

Capsule locale : `outputs/progressive-terrain/solar-pair-df-fix-local-2026-10-30/`.
Compte rendu privé : `outputs/progressive-terrain/solar-pair-entry-refusal-a53-2026-10-30/`.
[Sources et preuves compactes](experiments/solar-pair-df-fix-local-2026-10-30/manifest.json),
sans APK, pack, préférence réelle ni accord utilisateur privé.

## Suite vérifiée

La [tentative v3 autorisée suivante](SONDE_SOLAIRE_M_PAIRE_FONCTIONNELLE_A53_2026-10-30.md)
réussit : contrôle d'espace natif, paire fonctionnelle A/M et restauration de l'APK
entrant/des quinze préférences sur deux redémarrages A53. Le refus v2 reste
conservé comme échec de son lecteur initial ; il n'est pas reclassé en succès.
