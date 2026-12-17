# Sonde solaire M — contrôle d'entrée A53

Le contrôle unique autorisé le 30 octobre 2026 est **réussi** : 67 lectures en
19,12 secondes, dans les limites prévues de 90 secondes et 128 commandes.
Aucune application ouverte, aucune installation ni modification de réglage,
aucun fichier copié sur le téléphone. L'essai est clos ; son accord est consommé.

## Résultat utile

L'A53 attendu est réveillé, déverrouillé, sans service de guidage/enregistrement
détecté et en état thermique normal avant et après. Les identités, versions et
empreintes des APK des **cinq applications SunTrail présentes** sont identiques
aux deux relevés. L'inventaire des redirections est inchangé et tous les
processus de lecture possédés sur le PC sont terminés.

SunTrail Diagnostic contient l'ancienne référence **A**, version
`5.92.2-diagnostic` / code `920`, identifiée exactement par :

`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.

Cette empreinte correspond à la vérification historique du 5 octobre. Le
fichier complet correspondant, attendu à son ancien emplacement local, n'y est
plus présent. Le catalogue de restauration contrôlé ne contient que l'ancien
M conservé et les recettes des deux nouveaux A/M : **aucune de ces trois sources
ne restitue l'ancien A installé**.

L'application entrante est donc connue, mais son APK de restauration exact
n'est pas disponible dans les sources locales contrôlées. Le résultat reste
`installationReady=false` et `measurementReady=false`. Ce constat n'est pas un
échec du lecteur ni une mesure des performances de M.

## Conséquence pour la suite

Avant toute mise à jour, il faut préparer la récupération sur PC de cet APK
entrant, puis contrôler sa taille attendue de **655 634 858 octets**, son
empreinte et sa signature. Cette copie de l'APK ne concerne pas les
données personnelles de l'application. Elle pourra être comprise dans une
future opération explicitement autorisée ; elle n'est pas exécutée sous
l'accord du présent contrôle, dont le plan excluait cette copie.

Pour limiter le disque, la sauvegarde pourra être conservée sous forme exacte
compacte en réutilisant le pack commun déjà présent, après reconstruction et
vérification intégrales. Aucun nouveau pack ou APK de 650 Mo n'a été fabriqué
pour ce contrôle. Le futur coordinateur doit également lier la restauration
durable des réglages à cette version entrante ; le contrôle d'identité ne
prouve pas une sauvegarde complète de ses données.

Le plan de quinze paires A/M, ses autres scènes et critères restent ouverts.
M demeure désactivé par défaut ; aucune comparaison solaire native nouvelle,
activation générale ou publication n'est déduite de cette lecture.

## Preuves et vérification locale

Les 67 reçus bruts, l'accord consommé, le résultat et le nettoyage sont conservés
dans le dossier privé local :
`outputs/progressive-terrain/solar-current-native-entry-local-2026-10-30/runs/incoming-a53-20261030-one/`.
Leur taille cumulée transportée est de 280 121 octets. Leurs empreintes,
codes de retour, délais et fermeture locale ont été contrôlés. La relecture
locale des réponses enregistrées, sans ADB, reproduit exactement le résultat.

La capsule de revue est
`outputs/progressive-terrain/solar-current-entry-a53-2026-10-30/`.
Les [preuves compactes](experiments/solar-current-entry-a53-2026-10-30/manifest.json)
ne contiennent ni réponse brute appareil, ni numéro de série, UID, chemin
d'installation, identifiant de démarrage ou accord utilisateur privé. Les cinq
espaces Git, les sources produit et les artefacts existants restent préservés.

Suite locale : la [récupération compacte de l'APK entrant](SONDE_SOLAIRE_M_SAUVEGARDE_APK_PREPARATION_2026-10-30.md)
est préparée et testée, sans nouvelle lecture du téléphone. Elle exige son accord
distinct avant exécution et ne comporte aucune installation.
