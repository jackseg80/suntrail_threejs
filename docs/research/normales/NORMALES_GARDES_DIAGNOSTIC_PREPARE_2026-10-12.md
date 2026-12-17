# Diagnostic RG avec gardes de restauration — 12 octobre 2026

**Le nouveau candidat Diagnostic contient les quatre protections de libération
qualifiées en local. Sa construction, sa signature et son contenu sont vérifiés.
Le renderer et le worker minifiés passent également un cycle réel d'ombres et
restauration : 71 contrôles, pixels exacts, aucune erreur GL et aucun buffer RG
retenu après collecte. L'instruction reste de travailler en local.**

Le lot incorpore les résultats du [contrôle des ombres](NORMALES_OMBRES_RESTAURATION_LOCALE_2026-10-12.md)
à la [préparation précédente](NORMALES_RG8_DIAGNOSTIC_PREPARE_2026-10-12.md).
Aucun accès ADB, installation, modification produit ou dépendance, push ou publication.
Three.js reste le moteur.

## Construction bornée et provenance

Seul le candidat est reconstruit. L'APK référence du commit `fafc1a52` est réutilisé
par son empreinte, sans copie. L'ancien candidat est conservé comme preuve de la
version précédente ; il ne contient pas les nouvelles gardes. Le projet, Gradle,
les dépendances et le pack pays ne sont pas recopiés dans un nouveau checkout.
La partie Android inchangée provient de la coque déjà vérifiée.

Les huit sources RG/pool sont identiques à celles déjà testées. Les nouvelles gardes
virtualisées concernent le framebuffer 2D, sa texture couleur, les buffers d'attributs
et les VAO, au-dessus de la protection initiale des textures. Le fichier Three servi
au build correspond exactement au patch qualifié par le banc d'ombres. Le bridge
Diagnostic expose `cleanupGuardRevision=2` uniquement en `mode=test`, pour distinguer
les binaires. Aucun détail de ce mécanisme n'est ajouté aux parcours utilisateur.

| Vérification                                | Résultat                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| TypeScript complet, bridge actualisé inclus | Zéro diagnostic                                                                       |
| Sources et suite complète précédentes       | Identiques ; 2 015 tests réutilisés, sans relance inutile                             |
| Contrat local ombres/géométries             | 1 013 assertions et 11 paires exactes réutilisées                                     |
| Nouveau build web                           | Réussi ; actifs Capacitor et budgets de chunks/précache valides                       |
| Application construite                      | Initialisation et bridge révision 2 vérifiés dans Chromium                            |
| Charges natives de l'APK                    | 546 charges identiques à la coque vérifiée                                            |
| Actifs web de l'APK                         | 67 fichiers exacts ; tous les anciens actifs remplacés                                |
| Worker terrain                              | Identique à l'ancien candidat RG ; un seul worker embarqué                            |
| Three                                       | Nouveau chunk, transformation correspondant aux gardes qualifiées                     |
| Pack Suisse v6                              | 620 200 343 octets, même empreinte canonique, ZIP non compressé                       |
| Signature et manifeste                      | Certificat Diagnostic inchangé, alignement 16 Kio, package Diagnostic 5.92.2/code 920 |
| Référence et ancien candidat                | Empreintes inchangées, binaires conservés                                             |

Le nouvel APK fait **654 676 369 octets**, environ 624,3 Mio. Un seul nouvel APK
est conservé ; les intermédiaires de signature ont été vérifiés puis supprimés.
Les binaires et sorties web restent locaux, aucun pack ou APK n'est archivé dans Git.

## Contrôle des fichiers minifiés réellement produits

Le banc reprend la vraie chaîne Tile/Manager/pool et la scène d'ombres PCF du lot
précédent. Le worker exécuté est cette fois le fichier minifié construit, dont les
octets sont ensuite vérifiés dans l'APK. Le renderer et les classes GPU critiques
proviennent du chunk Three minifié de ce même build. Une adaptation explicite des
exports relie le banc aux symboles exportés par Vite ; toutes les classes critiques
requises doivent être identifiées sans ambiguïté, sinon le test s'arrête.

L'OrthographicCamera n'étant pas exportée par l'application, le premier essai s'est
arrêté lors de l'adaptation, avant le rendu. Le second obtient sa classe depuis la
caméra d'ombres de la DirectionalLight du bundle. Les helpers CPU et constantes
non exportés restent ceux de la même version Three installée. Deux namespaces
JavaScript sont donc chargés, ce qui déclenche l'avertissement Three prévu ; le
renderer GPU et les matériaux critiques sont bien ceux du bundle produit. Ce banc
n'est pas une mesure d'empreinte mémoire globale de l'application.

Le passage réussi vérifie 71 assertions : ombre visible sur 149 pixels, trame
identique à la référence locale, restauration exacte, partage/cache/propriétaires
préservés, buffer normal transféré collecté, zéro suppression GL erronée et handles
GPU de la génération courante effectivement libérés. Les erreurs page/console et
les requêtes externes sont absentes. Ce cycle minifié complète les cinq restaurations
et le cycle ordinaire déjà validés sur les sources ; il ne les remplace pas.

Le smoke du shell et le cycle isolé sont distincts. Le cycle n'exécute pas toute
la navigation de l'application, les packs réels ou les gestes Android. Le viewport
144×112 et SwiftShader ne qualifient ni FPS mobile, ni frames présentées, PSS, pics
natifs, énergie ou couverture des scènes du plan. La collecte forcée ne décrit
pas un GC naturel. Cube/MSAA/VSM restent hors du nouveau patch qualifié.

## État et suite

Le défaut local de fermeture découvert après la première préparation est incorporé
au nouveau candidat, et ses fichiers réellement embarqués sont contrôlés. La référence
reste le pipeline courant. L'essai natif futur comparera donc l'assemblage RG/pool/gardes,
pas l'effet isolé de chaque composant.

Le protocole garde la sauvegarde/restauration exacte du Diagnostic entrant, la
couverture réelle et les départs appariés, les frames présentées et les pics mémoire
attribués. L'admission A53 et le coût natif du snapshot restent non qualifiés. Tant
que le propriétaire demande de rester en local, aucune installation ou campagne
téléphone n'est lancée. Le pack Matterhorn incomplet n'est pas substitué silencieusement.

Les préparations locales de ce candidat sont terminées. Une mesure fiable du gain
sur A53 nécessite ensuite son essai autorisé ; un nouveau build n'apporterait aucune
preuve native si les sources et empreintes restent inchangées.

Preuves : `docs/research/experiments/normal-rg8-guards-apk-2026-10-12/`.
Relais et binaire : `outputs/progressive-terrain/normal-rg8-android-guards-prepared-2026-10-12/`.
