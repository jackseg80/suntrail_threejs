# Compatibilité des données Android sur l'A53 — 18 octobre 2026

Le contrôle réel en lecture seule confirme l'accès aux trois racines du
Diagnostic et révèle une incompatibilité que la simulation ne pouvait pas
détecter : **le tar Android n'a pas le format USTAR strict attendu par le lecteur
du lot précédent**. Un lecteur local distinct accepte maintenant les en-têtes
observés avec leurs étiquettes SELinux et les permissions propres au stockage
externe. Les anciens outils et campagnes restent inchangés.

## Observations sur le téléphone

A53 `SM-A536B`, série attendue, déverrouillé, état thermique 0 ; aucun service
REC/guidage détecté dans SunTrail production, Diagnostic ou Progressive. Le
Diagnostic n'a aucun processus de son UID dans les deux inventaires ; trois
processus isolés sont présents dans le système. Leur rattachement n'est pas établi :
le garde conservateur du lot précédent continuerait à bloquer la sauvegarde.
Leur présence ne prouve pas une activité du Diagnostic.

`run-as` confirme UID/GID 10469, le répertoire courant CE et le contexte
`runas_app`. Le paquet installé annonce `5.92.2-diagnostic`, code 920. Son chemin
APK est relevé ; **le contenu de l'APK installé n'est pas réempreinté dans ce lot**.
Aucune identité binaire nouvelle n'en est déduite.

| Racine                                                    | UID/GID observés | Mode | Étiquette observée                                |
| --------------------------------------------------------- | ---------------- | ---- | ------------------------------------------------- |
| CE, `/data/user/0/...diagnostic`                          | 10469/10469      | 0700 | `app_data_file`, catégories `c213,c257,c512,c768` |
| DE, `/data/user_de/0/...diagnostic`                       | 10469/10469      | 0700 | mêmes catégories                                  |
| Externe, `/storage/emulated/0/Android/data/...diagnostic` | 10469/1078       | 2770 | `media_rw_data_file:s0`                           |

Les trois racines sont lisibles pour leurs métadonnées. Cela ne prouve pas
l'accès à tous leurs fichiers. Le mode externe inclut le bit setgid et son groupe
diffère de celui des données privées : le modèle synthétique antérieur ne suffit
donc pas à qualifier une restauration sur ce stockage.

Toybox annonce la version `0.8.12-android`. Son tar propose `--selinux`, et `stat`
permet de lire le contexte de sécurité. Une seconde lecture utilise uniquement
`tar --selinux --no-recursion` sur le dossier système public
`/proc/sys/kernel/random`, puis, **après vérification que seule la racine est
présente**, sur chacune des trois racines Diagnostic. Chaque archive fait
2 560 octets et contient un en-tête PAX et un dossier, sans fichier utilisateur.
Aucun contenu de dossier n'est parcouru par cette lecture non récursive.

Le format réellement observé utilise la signature `7573746172202000` et un
en-tête PAX local portant `RHT.security.selinux`. L'ancien lecteur exigeait
`ustar\0`/version `00` et refusait les extensions. Les quatre petites archives
conservées ne contiennent que ces métadonnées de dossiers, soit 10 240 octets.

Au total : **28 commandes natives en lecture seule** dans les deux sondes,
avant/après boot et UID pour la seconde. L'inventaire ADB initial est distinct.
Son premier lancement ne pouvait pas démarrer le serveur dans le bac à sable ;
la lecture autorisée hors bac à sable réussit. Aucun arrêt d'application, réglage,
installation, extraction ou restauration ; aucune donnée de fichier utilisateur
copiée. Les deux sondes sont consommées, leurs réservations exclusives empêchent
une seconde exécution avant création du lecteur natif.

## Adaptation locale et validation

`native_format.py` est un lecteur local distinct, sans exécuteur ADB et sans
extraction. Il réutilise les règles de chemins et les plafonds antérieurs. Il
accepte le format standard et la signature Toybox observée ; chaque fichier ou
dossier doit porter exactement une étiquette RHT conforme à la politique de sa
racine. UID/GID et modes sont vérifiés selon la racine. Les autres formats,
étiquettes et clés PAX, en-têtes globaux, doublons, liens, types spéciaux et
traversées de chemin restent refusés. Les étiquettes sont conservées dans
l'inventaire, avec modes, propriétaires, dates et empreintes de contenu.

**18 tests passent** : préconditions des sondes, garde des entrées consommées,
absence de récursion, relecture des trois vraies archives de dossiers, refus de
ces mêmes archives par l'ancien lecteur inchangé, fichiers synthétiques avec
leurs empreintes, modes et étiquettes, limites et extensions malformées. La syntaxe
des sept sources Python est compilée en mémoire. Aucun linter ou formateur Python
tiers n'est disponible ; aucun résultat de ce type n'est annoncé. Les empreintes
des deux sources réellement exécutées sur ADB correspondent aux réservations.

Les politiques observées ne qualifient pas tous les fichiers d'une racine. Aucune
archive complète de données Android n'est faite. Ce lecteur n'est pas raccordé à
un exécuteur natif de sauvegarde/restauration ; une étiquette conservée ne prouve
pas que `run-as` saura la réappliquer. Les permissions d'écriture, les ACL du
stockage privé Windows, les auteurs WebView et la cohérence entre racines restent
à vérifier. Aucun retour Android ni résultat CPU/mémoire/fluidité n'est acquis.
Le refus historique à 5,6 ms pour un plafond de 5 ms reste inchangé.

## Suite

Attribuer les processus isolés et préparer un test de création/retour sur des
fichiers synthétiques Android, avec des chemins possédés et un arrêt vérifié.
Cette écriture sur téléphone devra être présentée et autorisée avant exécution.
Ensuite seulement : stockage privé qualifié, sauvegarde complète relue, retour
Android vérifié, raccordement profil/lecteur/trace et nouvelle mesure de référence.
L'APK préparé n'est pas installé par cette qualification.

Sources et preuves :
`outputs/progressive-terrain/normal-android-state-readonly-2026-10-18/`.
Archive légère :
`docs/research/experiments/android-state-readonly-2026-10-18/`.
Produit, dépendances, deux APK existants et cinq espaces Git contrôlés ; suites
produit inchangées réutilisées. Commit local autorisé ; pas de push/publication.
