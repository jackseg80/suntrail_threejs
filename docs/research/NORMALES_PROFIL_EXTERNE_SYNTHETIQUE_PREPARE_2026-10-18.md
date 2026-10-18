# Profil externe synthétique exact et collecte avant validation préparés

Le 18 octobre 2026, préparation locale sur la base
`4fe8d03808378b4d70bf41ce5583a36ee9de8e0c`. Aucun accès téléphone dans ce lot.
Les réservations natives consommées et leurs sources restent inchangées.

Le nouveau parseur est réservé aux onze chemins du test synthétique externe.
Ses métadonnées par entrée sont reprises de l'archive native conservée, SHA-256
`d7e142e1a8b99bc53b6413545aa8cbf7a69249c720bc92910780b552dbf9fd74`,
dont les quatre contenus ont déjà été vérifiés. UID 10469 partout, GID 1078 pour
la racine d'archive et 10469 ailleurs, dossiers 0770, fichiers 0660, dates fixes
du test et étiquette complète avec catégories `c213,c257,c512,c768`. Les types et
tailles sont également exacts. Le profil est inscrit dans le code et dans une
annexe empreintée, sans configuration libre au moment du lancement.

Il ne remplace pas le parseur général des espaces Android : celui-ci reste
identique et refuse encore cette archive selon son ancienne politique de racine.
Le nouveau parseur refuse tout chemin supplémentaire, entrée manquante, lien,
collision de nom, extension inconnue, étiquette absente/différente, droit, UID/GID,
type, taille ou date différente. Les contrôles de format, somme de contrôle,
terminaison, padding et plafonds sont conservés. Le contenu reste comparé au
contenu synthétique A ou B attendu par le contrôleur. Aucune restauration de
données utilisateur ni politique générale pour l'externe n'est ainsi qualifiée.

Les deux archives d'entrée A/B portent maintenant ces métadonnées observées ;
leurs quatre contenus sont inchangés. Les anciennes archives natives A sont
reconnues exactement par le nouveau profil. Cela valide le lecteur en local,
pas les effets d'une nouvelle extraction ou d'une restauration sur Android.

Chaque archive native est désormais copiée sur le PC avant son inventaire.
Le conducteur lie cette copie à l'empreinte du flux qui vient d'être retourné et
à sa position exacte dans la séquence (commandes 4, 7, 10, 13, 16). Cinq noms
fixes, ouverture exclusive, synchronisation disque, plafond 256 Kio par archive,
1,25 Mio pour les cinq flux. Un échec de copie ou de reçu bloque la suite ; si le
reçu échoue après la copie, les octets restent conservés sans reçu déclaré réussi.
Les flux non qualifiés ne sont pas publiés automatiquement dans Git.

Trente tests locaux passent : 13 contrôles de profil/collecte et 17 contrôles de
processus inchangés réutilisés. L'ancien test complet de l'interface de simulation
est remplacé par celui qui exige cinq captures. Les cas altérés restent refusés ;
la simulation réussie comporte 16 commandes, deux gardes et cinq captures. Un
refus d'étiquette s'arrête à la quatrième commande après avoir conservé le flux ;
une erreur disque à ce même point arrête avant l'inventaire. Le refus final garde
le reçu synthétique déjà acquis sans déclarer l'essai complet réussi.

Les quatre helpers de transport, attribution, refus et appartenance sont identiques
octet pour octet. Une différence de fins de ligne dans leurs copies a été détectée
puis corrigée avant la préparation finale ; les trente tests passent ensuite à
nouveau. Les fonctions natives de garde, sauvegarde, checkpoint et les commandes
de fichiers sont comparées par AST aux précédentes et restent identiques. Aucun
test produit global supplémentaire : produit/dépendances inchangés, contrôles
antérieurs réutilisés et sept défauts historiques de formatage toujours signalés.
Les cinq espaces Git, travaux étrangers et deux APK conservés sont vérifiés.

Le plan préparé propose un nouvel essai explicitement distinct, externe seulement,
dans un dossier neuf et avec un nouveau jeton. CE et DE sont exclus. Maximum
120 secondes, cinq secondes par commande de fichiers, 16 commandes au maximum
(11 mutations et cinq lectures d'archive), deux gardes, aucun réessai, arrêt à la
première erreur et fichiers gardés. Aucune installation d'APK, suppression, arrêt
d'application ou modification des données/réglages utilisateur. L'A53 devra être
branché et déverrouillé, sans guidage ni REC. Cet essai attend son accord propre ;
aucune écriture téléphone n'est autorisée par la présente préparation.

Le retour externe reste non qualifié. CE/DE synthétiques antérieurs restent acquis
dans leurs versions testées. La sauvegarde/restauration réelle, le verrouillage
global et les mesures CPU/mémoire/fluidité restent ouverts ; aucun gain nouveau.
Commit local uniquement, sans push, build d'APK ou publication.

Preuves : [profil observé](experiments/android-external-profile-prepared-2026-10-18/profile.json.gz),
[plan](experiments/android-external-profile-prepared-2026-10-18/fixture-plan.json.gz),
[tests finaux](experiments/android-external-profile-prepared-2026-10-18/tests-final.log.gz),
[simulations](experiments/android-external-profile-prepared-2026-10-18/local-replay.json.gz),
[revue](experiments/android-external-profile-prepared-2026-10-18/review.json.gz).
