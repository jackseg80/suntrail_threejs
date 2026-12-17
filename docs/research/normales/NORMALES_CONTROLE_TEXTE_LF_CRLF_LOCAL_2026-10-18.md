# Contrôle texte LF/CRLF — correction locale du 18 octobre 2026

Le correctif local accepte deux messages exacts pour la seule commande
`run-as com.suntrail.threejs.diagnostic id -u` : UID `10469` et accusé de fin
lié au nonce, tous deux en LF ou tous deux en CRLF. **55 tests passent, sans
accès à l'A53. Le pilote corrigé reste à vérifier sur le téléphone.**

## Changement et preuves

Seuls `supervision.py` et `control.py` changent parmi les neuf sources du nouveau
prototype. Le transport, le lanceur limité à cette commande, les lectures de
métadonnées et les gardes de processus restent identiques. Aucun code de
l'application, APK ou dépendance n'est modifié.

L'inspecteur vérifie la commande, l'index, l'absence d'entrée, l'UID exact et
l'accusé lié au nonce et au condensat de la commande. Il refuse les fins de
ligne mélangées, les diagnostics supplémentaires, les accusés dupliqués ou
incorrects, les codes non nuls et toute fin de transport incomplète. Les octets
ne sont pas réécrits : tailles et SHA-256 portent sur les sorties brutes.

Les 45 tests précédents restent verts ; dix tests supplémentaires couvrent les
deux formats, leurs refus et les parcours simulés complets. Le harnais interdit
ADB et ne permet que les trois scripts Bash locaux fixes déjà utilisés pour
vérifier les canaux binaires, l'entrée et le code d'erreur.

La paire CRLF reconstruite depuis le nonce précédent correspond exactement aux
tailles et SHA-256 enregistrés : stdout 7 octets, stderr 112 octets. Le nouvel
inspecteur l'accepte localement ; l'ancien la refuse toujours. Le
[pilote A53 précédent](NORMALES_PILOTE_SUPERVISE_RETOUR_CRLF_2026-10-18.md)
reste un échec, sans observation après la commande. Les treize fichiers natifs,
leurs copies et les sources de cet essai sont conservés à l'identique.

## Limite binaire

L'exception CRLF ne s'applique pas aux archives ni aux mutations. Leur accusé
reste strictement LF. Les régressions conservent les octets NUL, CRLF, LF et
non UTF-8 d'un contenu binaire ; une normalisation globale les modifierait.
Cela prouve le comportement du prototype local, **pas la fidélité du transport
d'archives sur l'A53**. L'origine exacte des CRLF natifs reste non isolée.

## État et suite

Un plan neuf est préparé avec neuf sources épinglées et un nonce distinct.
Aucune réservation native n'est créée et aucun ancien essai n'est rejoué.
La prochaine action utile est un contrôle A53 en lecture seule du contrat
corrigé : onze lectures de métadonnées au maximum et une lecture UID supervisée,
budget total 45 secondes, arrêt à la première erreur, sans réessai automatique.
Ce lot reste entièrement local et ne lance pas ce contrôle.

Ensuite seulement, si ce contrôle passe, il restera à qualifier séparément le
transport binaire avant toute sauvegarde/restauration réelle. La garde globale
des écritures, la restauration des données utilisateur et les gains de mémoire,
fluidité ou autonomie ne sont toujours pas qualifiés. Three.js reste retenu.

Les cinq espaces de travail, les modifications étrangères et les deux APK
canoniques sont préservés. Aucune construction d'APK, installation, suppression,
modification de réglages, publication ou push.

Sources, tests et preuves compressées :
[manifeste du lot](experiments/android-control-text-local-2026-10-18/manifest.json).
Répertoire de travail :
`outputs/progressive-terrain/normal-android-control-text-local-2026-10-18/`.
