# Identité du lecteur : collecte groupée préparée — 27 octobre 2026

Un nouveau pilote v6 remplace la lecture distante ligne par ligne, refusée sur
l'A53, par **une seule invocation de `cat` et un encodage base64 du bloc entier**.
Les octets binaires de la ligne de commande sont conservés. **70 tests locaux
passent**, sans nouvel accès téléphone. La limite d'identité reste 500 ms ;
aucun coût Samsung nouveau ni gain de fluidité n'est mesuré par ce lot.

## Données préservées et frontières vérifiées

Le bloc contient, dans cet ordre : boot, statut et stat avant, ligne de commande
binaire, puis boot, statut et stat après. Le second boot est lu indépendamment.
Le décodage conserve les octets des fichiers ; les fins de ligne du transport
base64 ne modifient pas le contenu `/proc`, ses tabulations, ses lignes ou ses
octets NUL.

La frontière de la ligne de commande est liée au PID annoncé et aux arguments
exacts attendus : exécutable, script, nonce, chemins et durée. La taille connue
du vecteur d'arguments, avec son NUL final, fixe l'emplacement du boot suivant.
Aucun balayage permissif ne cherche à récupérer une preuve dans un préfixe
endommagé. Les données après le dernier stat, les doublons, mauvais PID,
arguments supplémentaires, champs incomplets ou frontières ambiguës sont refusés.

Les contrôles d'identité existants restent appliqués aux buffers ainsi extraits :
boot/PID/UID 2000/durée de vie identiques, absence de traceur et arguments exacts
avant/après. Les changements de boot, UID, processus ou durée de vie restent
des refus. Le contrôle de sortie conserve l'acceptation stricte LF/CRLF admise
sur A53 au passage v5.

La commande utilise `pipefail` : un échec de lecture ou d'encodage refuse le
contrôle, même si un bloc apparemment complet a été reçu. Les tests font échouer
chacun des deux étages avec des octets complets et vérifient le code non nul.
Les fichiers manquants sont également refusés. Le succès du décodage ne remplace
donc jamais le succès de la commande et le respect de son délai.

## Validation locale

Les 70 tests comprennent 14 contrôles du connecteur, 30 du conducteur, un du
lancement et 25 du bloc binaire. Quatre conducteurs complets simulés réussissent
et dix-neuf conservent leurs refus. Le nouveau décodage est réellement appelé
par les gardes d'identité de ces modèles.

Les anciennes et nouvelles commandes exécutées dans un vrai shell sur les
mêmes fichiers fictifs restituent des données identiques. Le nouveau pipeline
effectue un seul appel au lecteur de fichiers et un seul à l'encodeur. Les
cas de ligne de commande contenant LF/CRLF, UTF-8 et NUL vérifient la conservation
des octets. Les anciens préfixes natifs restent refusés et inchangés.

Les enfants Node, tuyaux et commandes du shell local sont réels ; les fichiers
`/proc`, identités Android, horloges et fenêtres de 60 secondes des modèles sont
simulés. Ce lot ne transforme pas ces résultats en coût A53, précision physique,
présentations Android ou FPS. La stratégie ligne par ligne demeure refusée par
son essai réel ; elle n'est pas requalifiée par ces nouveaux tests.

## Nouveau passage à autoriser

Le plan v6 garde la minute de rendu, la trace demandée de 70 secondes, les
150 secondes globales, les 500 ms d'identité, 250 ms par ancre et 100 ms
d'incertitude finale. Sources et quatre outils sont scellés avant accord.
Les contrôles de disponibilité, images, processus, arrêt du lecteur, présence,
transfert et contenu de trace restent requis. Un seul essai, arrêt au premier
refus, aucun réessai automatique. Aucun APK ni réglage changé, aucun fichier
de lecteur copié sur le téléphone.

Si ce transport passe, l'alignement et les contrôles FrameTimeline devront
encore passer avant une comparaison de performances. Produit et cinq espaces
préservés ; contrôles produit inchangés réutilisés par identité des sources.
Les sept écarts de format historiques ne sont pas déclarés résolus.
Archive légère sans APK, pack, trace ou journal Android privé :
[manifeste](experiments/boot-owner-packed-local-2026-10-27/manifest.json).
