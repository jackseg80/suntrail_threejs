# Restitution des préférences A53 — vérification seule préparée

**Exécution native réussie ultérieurement :** après changement de port USB,
les quinze valeurs sont exactes sur deux processus neufs, ressources fermées.
Voir le [bilan de réussite](VERIFICATION_RESTITUTION_PREFERENCES_A53_REUSSIE_2026-10-31.md).
Les mentions d'attente ci-dessous décrivent l'état de préparation antérieur.

Tentative native ultérieure close avant tout accès au téléphone : A53 introuvable
dès la première commande. Voir le [bilan](VERIFICATION_RESTITUTION_PREFERENCES_A53_2026-10-31.md).
La validation locale ci-dessous reste distincte ; la restitution native reste en attente.
La seconde tentative autorisée s'arrête de même ; l'inventaire local du PC ne
voit ensuite aucun appareil Android. Rétablir la connexion USB avant tout
nouveau contrôle, sans modifier le code ni relancer automatiquement.

La [série Grindelwald gardée](SONDE_SOLAIRE_M_GRINDELWALD_GARDE_A53_2026-10-31.md)
est close après quatre paires acceptées et un refus thermique. L'APK entrant
est réinstallé et sa première écriture des quinze préférences est attestée,
mais les deux preuves de redémarrage n'ont pas abouti. Ce nouveau contrôle
prépare uniquement la clôture de cette restitution ; il n'ajoute aucune mesure.

## Contrôle préparé, pas encore exécuté sur le téléphone

Une tentative unique de cinq minutes maximum, dont une minute réservée au
nettoyage, avec 256 commandes maximum. Après vérification du modèle, de
l'identité, du déverrouillage et de l'absence de guidage/enregistrement, les
empreintes des applications SunTrail sont comparées aux identités sauvegardées.
L'APK entrant déjà restauré doit être exactement celui attendu ; sinon refus,
sans installation. Les autres SunTrail ne sont ni ouverts ni arrêtés.

SunTrail Diagnostic est ouvert normalement sur deux processus neufs. À chaque
démarrage : cinq secondes de stabilisation, deux lectures des quinze valeurs
espacées d'une seconde, comparaison exacte avec le snapshot privé original,
puis fermeture de Diagnostic. Les deux identités de processus doivent différer.
Les empreintes des applications sont contrôlées après les démarrages. Seules
les connexions possédées sont fermées ; l'état initial des redirections doit
être retrouvé pour admettre le succès.

Aucun script ne modifie les préférences, aucun changement du maintien éveillé,
aucun effacement, installation, trajet imposé, chronométrage ou événement de
test. **Le démarrage normal de l'application peut exécuter ses sauvegardes
habituelles** : ce contrôle n'est donc pas présenté comme une lecture seule
du téléphone. Il n'utilise pas le débogueur pour suspendre le programme.

Arrêt à la première différence, identité inconnue ou autre refus, sans réessai
automatique ni réparation implicite. Une différence conserve la restitution
en attente et nécessitera une réparation distincte. Un succès ne requalifiera
pas la série solaire incomplète. Les trois APK PC et les preuves originales
restent conservés ; aucun nettoyage d'APK n'est inclus dans cette opération.

## Validation locale

Seize tests couvrent deux démarrages uniques, valeurs brutes/null, différence
sur chaque cycle, absence de fuite des valeurs dans l'erreur, identité d'APK
refusée avant ouverture, interruption d'une lecture bloquée, fermeture après
refus et impossibilité d'élargir l'accord à une installation ou écriture.
La liste de commandes refuse les installations, changements de réglages,
effacements, interpréteurs et arrêts d'autres applications.

Une fixture de navigateur persistant passe ensuite deux redémarrages complets
avec lecture stable, espaces bruts et valeurs nulles exacts et une clé témoin
étrangère conservée. Navigateur et serveur sont fermés, profil de réussite
retiré. Cela valide la méthode locale, **pas encore l'A53**.

Les deux premiers essais locaux restent conservés : le premier n'a pas pu
trouver le navigateur dans l'environnement restreint ; le second utilisait une
fixture arrêtée une seconde après sa création et a perdu sa clé témoin.
La fixture réussie attend dix secondes avant son premier arrêt. Les booléens
de scénario des deux rapports refusés ne constituent aucune preuve positive ;
leurs résultats `passed:false` font foi. Aucun de ces essais n'accède au téléphone.

Sources, plan, résultats locaux et manifeste :
`docs/research/experiments/solar-preferences-verification-local-2026-10-31`.
Les snapshots personnels, résultats bruts du téléphone et consentements réels
restent exclus de Git. Les sources historiques et leurs refus sont inchangés.

## Accord à obtenir

L'ancien accord autorisait une seule tentative, close après refus. Le nouvel
accord doit couvrir deux ouvertures/redémarrages de Diagnostic et les lectures
de restitution, sans réinstallation ni réparation. L'A53 doit être branché,
réveillé et déverrouillé, sans guidage ni enregistrement, puis laissé éveillé
et sans manipulation. L'agent ouvre lui-même la bonne application.
