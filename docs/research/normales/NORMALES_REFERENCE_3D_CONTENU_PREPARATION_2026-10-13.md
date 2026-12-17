# Référence — contrôle 3D et contenu compact prêts, 13 octobre 2026

**Le nouveau lanceur de référence est préparé et validé en local : admission 2D,
puis cadrage/couverture 3D et empreinte compacte complète. Il réutilise l'APK
existant, sans nouveau binaire ni accès A53. Aucun gain RAM/FPS qualifié.**

Base Git `d7ef54c2c04f2f1bc9eebfba49db9d540b731bed`. Le [diagnostic 2D clos](NORMALES_CACHE_DIAGNOSTIC_REFERENCE_A53_2026-10-13.md)
avait admis 65 entrées/45 actives à 5,0/1,5/1,0 ms : première capture au plafond,
pas de marge démontrée. L'empreinte compacte n'avait pas été atteinte sur A53.
Three.js reste le moteur ; RG/gardes et la piste Map restent isolés/non sélectionnés.

## Parcours ciblé

Référence seule : sauvegardes actuelles, installation de l'APK vérifié, mêmes
réglages d'ouverture, admission des trois dernières observations complètes
stables 2D. Les observations de stabilisation restent bornées par le collecteur
historique ; aucune répétition d'une capture coûteuse pour supprimer son échec.

Puis transition 3D, cadrage imposé historique, travaux calmes et résidence complète,
masque du terrain déplacé couvrant au moins **95 %** du buffer réel. Capture brute
téléphone **5 ms**, chaque collecte lecture/attente/tri sous un délai partagé
**60 s**, transport **4 Mio**, contrôle de couverture hors fenêtre **1500 ms**.
Ces délais concernent leurs étapes, pas la durée totale d'installation/restauration.

L'adaptateur natif historique est réutilisé **octet pour octet** : résidence/coûts
3D enregistrés avant couverture, puis couverture enregistrée avant empreinte.
Une erreur d'enregistrement ou une garde arrête ; les preuves précoces restent
disponibles si le contenu échoue. Après l'empreinte, trois observations aux bornes
doivent conserver le même cache, LRU, alias, profil et travaux privés.

Contenu complet : mêmes dimensions/layout, pixels, hauteurs CPU, alias et classes
de propriétaires ; normales exclues de cette empreinte comme auparavant.
ImageBitmap/HTMLCanvas/OffscreenCanvas explicites, données typées par octets bruts.
Témoins SHA de **32 octets**, relecture finale synchrone, **160 entrées**, **4 Mio
par ressource**, **384 Mio hachés cumulés**, **30 s**, témoins au plus **4 Mio**.
Ces plafonds restent inchangés.

Le contrôle PC ajoute la cohérence des compteurs produits par le helper compact :
nombre de témoins/relectures, types mutables complets, octets de relecture dans
le cumul, durées finies et bornes. Un cas positif utilise le vrai helper sur
un canvas simulé : une relecture, témoin 32 octets, 16 octets vérifiés, 32 octets
cumulés. Cela contrôle le contrat des compteurs, pas la vitesse ni le raster natif.

Formats visibles de normales de référence, pose soumise et observation de scène
restent exigés. Aucun candidat, trace, fenêtre, PSS, frame Android ou autonomie
dans ce parcours ; réussite éventuelle de la référence ne qualifie pas une paire.

## APK et admission de lancement

[APK existant](NORMALES_CACHE_APK_REFERENCE_PREPARE_2026-10-13.md), 654684650 octets,
SHA `76086d202439ee87bb2994364434050b340e75830135cb7c06391ef59d02311e`.
Son SHA et ses 68 actifs web sont relus. Les preuves de signature, alignement,
546 contenus natifs, pack et workers/Three inchangés sont réutilisées après
empreinte identique. Le JavaScript contient le contrat `sha256-32`, les trois
classes, compteurs et gardes de mutation/cumul, déjà qualifiés localement.

Nouveau flag `--authorized-reference-3d-compact-content`, nouvelle portée
`reference-only-3d-compact-content`, dossier `pilot/run-1` inexistant. Les anciennes
autorisations/portées 2D ou à deux variantes sont refusées par ce lancement.
Le flag ne remplace pas l'accord humain.

Une nouvelle liaison `qualification-native.json` lie l'APK existant aux SHA exacts
de cette revue, du snapshot et du contenu compact. L'ancienne liaison 2D reste
intacte. Préparation techniquement prête, **installation/essai non autorisés**
dans ce lot. Sources et APK sont contrôlés avant création des preuves/import de
l'adaptateur natif. Aucun CLI appareil exécuté pour cette préparation.

## Validation et restauration

**52 tests Node passent** : parcours de référence, anciennes autorisations,
erreurs 2D/3D, couverture/caméra/cache altérés, empreintes anciennes/incomplètes,
classes, compteurs et budgets, nouveau message d'erreur, enregistrement 3D avant
échec de contenu, nettoyage indépendant et restauration. Les pages et I/O
appareil sont simulées ; seule la qualification locale est acquise.

Six contrôles de restauration exigés après toute erreur ou installation partielle :
APK/identités des trois apps, fichiers de réglages, données sauvegardées,
redirections, cinq espaces Git et Diagnostic arrêté. Sans sauvegardes admises,
aucune installation et vérification de préservation seulement. Échec de preuve
ne peut empêcher cette restauration. Production/Progressive préservés ; cookies/
caches hors sauvegarde non revendiqués.

Sources des quatre lots qualifiés encore identiques, notamment observateur,
contenu compact, ancien adaptateur et APK. TypeScript/tests du produit et contrôles
navigateur du contenu inchangés réutilisés, sans nouvelle déclaration globale verte.
Formatage sémantiquement identique, syntaxe JavaScript et ESLint du lot passent.
Cinq espaces, index et sept fichiers étrangers préservés, `src/`/Android inchangés.
Preuves publiques compressées, aucun gros binaire, worktree, push ou publication.

## Suite

Après accord distinct pour ce nouveau parcours : vérifier A53 branché/déverrouillé,
thermique normal, aucun guidage/REC, sauvegarder l'entrant et ses fichiers présents,
puis un passage de référence 2D→3D/contenu avec restauration. Arrêt immédiat sur
garde, aucune relance favorable. La première capture 2D précédemment à la limite
ne garantit pas le coût de cette nouvelle session ; admission native et décision
mémoire restent ouvertes.

[Revue](experiments/normal-reference-3d-content-local-2026-10-13/review.json.gz),
[liaison APK](experiments/normal-reference-3d-content-local-2026-10-13/qualification-native.json.gz),
[protocole](experiments/normal-reference-3d-content-local-2026-10-13/PROTOCOL.md),
[relais](experiments/normal-reference-3d-content-local-2026-10-13/HANDOFF.md).
