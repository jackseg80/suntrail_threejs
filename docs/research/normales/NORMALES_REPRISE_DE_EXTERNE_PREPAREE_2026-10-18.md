# Retour synthétique : préparation des deux espaces restants

Le 18 octobre 2026, préparation locale uniquement, sur la base
`8e876221de6ca17744948a9b4c573845a17a0da8`. Aucun accès ADB dans ce lot.

Le précédent essai est clos à sa première erreur. Son succès synthétique CE
reste documenté séparément ; son échec global reste inchangé. Le nouveau plan
vise seulement DE et le stockage externe du Diagnostic, dans deux nouveaux
dossiers exclusifs. Il ne rejoue pas CE et ne réutilise pas la réservation
consommée. Les quatre archives préparées totalisent 81 920 octets et sont
identiques aux contenus synthétiques précédemment revus pour ces espaces.

Le refus sur une entrée de processus disparue reste obligatoire. Les erreurs
distinguent maintenant disparition, permission et format inattendu. Le candidat
PID/UID est enregistré avant la lecture de son état ; cela ne prouve pas son
propriétaire si cette lecture échoue. Aucun réessai automatique n'est ajouté.

Chaque espace complètement vérifié reçoit un reçu écrit et synchronisé sur le
disque avant le suivant. Si la garde suivante échoue, les reçus antérieurs restent
dans le résultat, tandis que l'essai global demeure échoué. Une erreur d'écriture
du reçu bloque la suite. La sortie d'erreur des commandes synthétiques est bornée
et conservée ; un retour local ADB à zéro ne remplace pas le contrôle du contenu.

Treize tests locaux passent : refus réel antérieur reconnu par son empreinte,
arrêt aux erreurs, conservation des succès partiels, échec du reçu, refus de CE,
catalogue borné, refus de lancement par défaut et sortie native simulée en erreur.
Trois simulations avec le nouveau jeton couvrent succès, refus avant le second
espace et refus final. Aucun exécuteur natif n'est construit par la préparation.

Le prochain essai proposé est limité à 120 secondes, cinq secondes par commande,
32 commandes de fichiers au maximum (22 mutations, dix lectures d'archive) et
trois contrôles de métadonnées bornés. Il s'arrête à la première erreur, conserve
les fichiers d'essai et n'installe ni n'arrête aucune application. Il ne supprime
rien et ne modifie pas les données ou réglages utilisateur. Il nécessite un nouvel
accord pour ce périmètre d'écriture distinct et un A53 branché, déverrouillé,
sans guidage ni enregistrement actif.

Cette préparation ne qualifie ni la restauration complète des données réelles,
ni le verrouillage de tous les auteurs d'écriture, ni la future mesure CPU ou la
fluidité. Le produit et les dépendances restent inchangés. Les contrôles produit
antérieurs sont réutilisés ; les sept défauts de formatage historiques restent
signalés. Aucun APK créé, installé ou copié, aucun push ni publication.

Preuves : [plan préparé](experiments/android-remaining-prepared-2026-10-18/fixture-plan.json.gz),
[tests locaux](experiments/android-remaining-prepared-2026-10-18/tests-qualified.log.gz),
[revue](experiments/android-remaining-prepared-2026-10-18/review.json.gz).
