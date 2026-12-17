# Retour synthétique A53 — résultat partiel du 18 octobre 2026

**Le retour synthétique est vérifié dans l'espace privé CE du Diagnostic.**
Les quatre fichiers retrouvent leur contenu et leurs métadonnées après passage
par l'état B, extraction avec SELinux dans un stage puis retour à l'emplacement
courant. Le test complet n'est pas validé : il s'arrête au contrôle précédant DE,
sur une entrée de processus devenue introuvable. DE et le stockage externe ne
reçoivent aucune commande de fixture. L'arrêt à la première erreur demandé par
le propriétaire est conservé, sans nouvelle tentative native.

## Autorisation et exécution

Réponse du propriétaire : « Oui, lance le test synthétique ». Le plan est celui
du commit `2ec6ca2c` ; son empreinte, les sources, les parseurs et les deux APK
locaux existants sont contrôlés avant exécution. Les 18 tests de préparation
inchangés sont réutilisés. Le conducteur vérifie lui-même les quatre sources et
les deux parseurs avant de réserver son unique dossier d'exécution.

Les opérations ciblent uniquement le nouveau chemin CE :

`/data/user/0/com.suntrail.threejs.diagnostic/.suntrail-restore-probe-759a1860fb8924e55c2d5f110fb9b8d3`

Il n'y a aucune installation d'APK, suppression, arrêt d'application ou écriture
de réglages. Les contenus sont des fixtures, dont les fichiers DB/WAL sont de
simples octets synthétiques, pas des moteurs SQLite. Les trois petits arbres
`live`, `quarantine-a` et `quarantine-b` sont conservés. Aucun backup ou retour de
données utilisateur n'est effectué. Les commandes ne modifient ni production,
ni Progressive, ni les laboratoires.

## Preuve du premier espace

Le premier contrôle frais comporte 19 lectures de métadonnées. Il accepte le
modèle, le déverrouillage, l'état thermique et l'absence de REC/guidage prévus ;
les trois candidats de processus y sont rattachés à des applications étrangères
au Diagnostic. C'est une observation de contrôle, pas un verrou global.

Le conducteur réalise ensuite exactement 16 commandes de fixture CE : 11
écritures et cinq lectures d'archives. Tous les reçus sont présents, sans erreur
de tuyau, stderr ou sortie inattendue des commandes de mutation. Leur catalogue
et leurs chemins correspondent au plan approuvé, dont les déplacements sans
écrasement et la création exclusive des dossiers.

L'archive native A sauvegardée fait 19 968 octets. Son inventaire est identique
à la fixture préparée : 11 entrées, quatre fichiers et sept dossiers. Les noms,
empreintes de contenu, modes, UID/GID, étiquettes SELinux et dates correspondent.
Son SHA-256 est :

`74d546d0697b84984ec8db612b5379ad988eff70c0a369d4e0092ced6d09808c`

Les reçus des archives de l'original A, du stage restauré A et du `live` final A
portent **exactement cette même taille et cette même empreinte binaire**. B a une
empreinte distincte, identique avant et après sa mise à l'emplacement courant.
La preuve du retour CE ne dépend donc pas seulement d'un code de sortie natif.
Elle reste limitée aux fichiers synthétiques, aux attributs inventoriés et à ce
passage ; inodes, ACL, attributs arbitraires et bases réelles ne sont pas qualifiés.

## Arrêt avant le deuxième espace

Le deuxième contrôle compte 11 lectures, puis refuse l'identité du PID 6410.
La dernière sortie contient 48 octets ; leur empreinte correspond exactement à :

`cat: /proc/6410/stat: No such file or directory`

Le journal ADB local indique pourtant un code de sortie 0 et un stderr vide.
Cela illustre pourquoi ces deux champs seuls ne constituent pas une preuve de
réussite distante pour `exec-out`. Le parseur d'identité rejette correctement
cette sortie et arrête la suite. Le rôle et le propriétaire de ce PID n'ont pas
été conservés avant le refus : aucune attribution rétrospective à une application
n'est déduite. Aucun nouveau relevé natif n'est lancé pour expliquer favorablement
la tentative ou la relancer.

Le résultat brut du conducteur conserve `complete=false`, `Stat PID mismatch`
et `userDataRestored=false`. Il ne publie pas les succès de racines intermédiaires
si un contrôle ultérieur lève une erreur. Le résultat CE ci-dessus est donc une
**analyse distincte des reçus et de l'archive déjà persistés**, avec leurs sources
épinglées ; le résultat original n'est ni réécrit ni transformé en succès global.

## Vérification et suite

Six tests locaux valident l'analyse : refus d'une mauvaise empreinte finale,
d'une explication d'erreur non liée au hash, d'une commande hors chemin/scope,
d'une archive altérée ou d'un reçu manquant. L'entrée native consommée refuse
une seconde invocation avant création d'un nouvel IO natif. Les sources réellement
utilisées correspondent aux empreintes approuvées ; les copies d'archives et de
reçus sont relues. Aucun test global produit n'est répété : produit et dépendances
restent inchangés. Aucun formateur/linter Python tiers n'est disponible.

Les sorties locales conservent intégralement la tentative. La copie Git inclut
les fichiers synthétiques et les reçus ; les noms réels des applications tierces
du premier contrôle sont exclus, avec une synthèse et une empreinte de liaison.
Les cinq espaces Git et les travaux étrangers sont vérifiés avant/après le
commit local. Aucun nouvel APK, pack, build, push ou publication.

Restent à préparer : une reprise distincte limitée à DE/externe et un diagnostic
de refus plus explicite, avec conservation des résultats par racine. L'arrêt à
la première erreur n'est pas contourné. CE n'a pas à être rejoué sans changement
pertinent. Ce test partiel ne qualifie ni une restauration complète utilisateur,
ni les ACL privées Windows, ni l'exclusion globale des auteurs, ni le conducteur
CPU/mémoire/fluidité. Le refus historique 5,6 ms/5 ms reste inchangé.

Preuves du passage :
`outputs/progressive-terrain/normal-android-writers-local-2026-10-18/fixture-run/`.
Analyse et copies gelées :
`outputs/progressive-terrain/normal-android-synthetic-run-2026-10-18/`.
Archive : `docs/research/experiments/android-synthetic-run-2026-10-18/`.
