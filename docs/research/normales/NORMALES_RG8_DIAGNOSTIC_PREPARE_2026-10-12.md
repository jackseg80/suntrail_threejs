# Diagnostic normales RG préparé — 12 octobre 2026

**Deux APK Diagnostic sont préparés et vérifiés. La référence conserve le pipeline
actuel ; le candidat assemble RG, la garde de suppression Three et le pool borné.
2 015 tests passent. Aucun appareil n'a été consulté ou modifié ; aucun gain natif
de mémoire ou fluidité n'est encore qualifié.**

La préparation poursuit le [pool local validé](NORMALES_POOL_SAMPLERS_BORNE_LOCAL_2026-10-11.md).
Le produit, les sources installées Three et les autres espaces de travail sont préservés.
Three.js reste le moteur. Aucun candidat solaire M ni affichage progressif abandonné
n'est ajouté à ces APK.

## Construction et preuves

La construction sert directement le dépôt courant, avec huit sources candidates
virtuelles et une extension Diagnostic commune de `terrain.ts`. Aucun dépôt complet,
dépendance, pack pays ou projet Gradle n'est recopié. La coque Android provient du
Diagnostic référence du 11 octobre : ses sources Android sont toujours identiques
par empreinte. Les dix tests natifs et le lint/build historiques concernent exactement
ce code natif ; ils sont réutilisés, pas présentés comme une nouvelle compilation.

Les anciens actifs web de la coque sont tous remplacés par les nouveaux. Les
546 charges natives restantes sont identiques, y compris DEX, ressources et configuration
Capacitor. Le pack Suisse v6 est injecté en flux, une seule fois dans chaque APK,
sans copie dans les sorties web ou dans Gradle. Le pack de vue générale Europe suivi
par Git reste présent dans les deux applications comme dans le public actuel.
Les APK temporaires de signature sont contrôlés puis supprimés au fur et à mesure.

| Contrôle                                              | Résultat                                                                                                  |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| TypeScript des applications complètes                 | Référence et candidat : zéro diagnostic, bridge inclus                                                    |
| Suite complète candidat avec plugins de l'application | 2 015/2 015 tests, zéro échec                                                                             |
| Qualification locale du pool réutilisée               | 47 tests, 652 assertions de rendu, pixels exacts et rétention RG éliminée dans le banc                    |
| Builds web                                            | Deux builds réussis ; budgets de chunks/précache et actifs Capacitor valides                              |
| Provenance des transformations                        | RG worker/Manager/Tile, vraie garde Three et vrai pool candidat servis ; référence exclut ces changements |
| Smoke sur les deux sorties construites                | Initialisation, interfaces et bridge réel valides, zéro erreur page ; requêtes externes bloquées          |
| Charge web dans chaque APK                            | 67 fichiers vérifiés indépendamment, aucune ancienne extension Diagnostic conservée                       |
| Code/coque Android                                    | 546 charges identiques au donneur ; package Diagnostic, version 5.92.2/code 920, départ `/app.html`       |
| Signature                                             | Même certificat debug Diagnostic, signature vérifiée et alignement 16 Kio vérifié                         |
| Pack Suisse                                           | 620 200 343 octets, stockage ZIP sans compression, même empreinte canonique dans les deux APK             |
| Worker embarqué                                       | Un worker terrain par APK ; empreinte différente uniquement dans le candidat attendu                      |

Les APK font chacun **654 676 369 octets**, environ 624,3 Mio ; la paire représente
environ 1,22 Gio. Les APK et les sorties web sont conservés localement, les preuves
versionnées restent légères. Ce lot ne copie aucun APK ou pack dans Git.

## Réserves et incidents conservés

Le premier passage de tests a réussi 2 008 tests sur 2 010. Deux imports de `main.ts`
échouaient car sa configuration de test isolée omettait le module virtuel PWA réel.
La configuration corrigée reprend les plugins et définitions de l'application ;
le passage complet suivant réussit les 2 015 cas effectivement collectés. Les deux
résultats sont conservés et ne sont pas fusionnés en un passage fictif.

Le premier empaquetage a produit et vérifié la référence, puis a arrêté le candidat.
L'écriture ZIP réutilisait un objet ZipInfo que Python modifie en mémoire ; cela
déplaçait les offsets utilisés pour relire le donneur au second passage. Le donneur
n'a pas changé. Le script corrigé copie le ZipInfo, reprend uniquement le candidat
et préserve la référence vérifiée. Un test de régression réalise deux copies avec
des offsets volontairement différents et confirme que les offsets et contenus du
donneur restent intacts. Le contrôle indépendant des APK finaux passe ensuite.

Le bridge `__normalDiagnostic` est disponible uniquement en `mode=test`. Il compte
les propriétaires vivants et leurs ressources sans garder de texture ou buffer dans
ses résultats. Le snapshot manuel refuse plus de 128 tuiles ou plus de 5 ms. Ces
gardes sont présentes ; leur coût natif n'est pas qualifié. Le smoke vérifie le shell
et le bridge avec les accès externes bloqués : il ne démontre pas la couverture
du terrain hors ligne ni le rendu des ombres sur téléphone.

La référence et le candidat diffèrent sur le traitement des normales, la garde
de suppression et le pool, conformément à la qualification locale antérieure.
Une comparaison native de cette paire mesure l'assemblage, pas l'effet isolé de
chacun de ses trois composants. Les gains locaux de texels et de collecte ne
prouvent ni baisse PSS Android, ni hausse FPS, ni économie d'énergie.

## Suite

Le protocole conserve les gates du plan : sauvegarde/restauration exacte du Diagnostic
entrant, aucun REC/guidage, admission fonctionnelle courte, scènes réellement couvertes,
froid/chaud appariés, cinq paires alternées, pixels à 95 %, frames réellement présentées
et pics/rétention mémoire attribués. Matterhorn incomplet reste distinct. Les ombres
complètes, le coût de mesure natif, le S23 et l'autonomie demeurent à qualifier.

La prochaine action exige l'autorisation correspondant à ces nouveaux APK : installer
et effectuer l'admission courte sur A53, puis restaurer le Diagnostic entrant et ses
réglages. Une autorisation antérieure pour d'autres APK n'autorise pas cette installation.
Aucune intégration produit, publication, push ou installation dans cette préparation.

Sources/protocole/preuves : `docs/research/experiments/normal-rg8-apks-2026-10-12/`.
Les binaires prêts au test et le relais sont dans
`outputs/progressive-terrain/normal-rg8-android-prepared-2026-10-12/`.
