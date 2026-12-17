## [5.92.2] - 2026-09-30 — Terrain 3D sans quadrillage ni plaques artificielles

### Corrigé

- Interpoler les altitudes décodées des tuiles parentes du pack Suisse v6, au lieu de répéter les pixels en blocs. Les normales utilisent les hauteurs non quantifiées et un halo pour les raccords entre enfants du même parent.
- Stocker les deux composantes horizontales X/Z des normales compactes et reconstruire la verticale Y dans les shaders. L'ancien contrat quantifiait mal les faibles pentes et pouvait créer des plaques artificielles, même sans pack.
- Conserver le format PMTiles, le décodage physique du DEM natif et la lecture des anciens packs : aucune reconstruction ni aucun nouveau téléchargement du pack Suisse n'est requis pour ce correctif.

### Validation

- Suite Web : 1 979/1 979 ; régressions ciblées altitude/normales/Tile/validation pack : 50/50. Banc GLSL réel et contrôle local 2D/3D avec sources figées réussis.
- Petits packs Yverdon/Davos lossless : 8/8 et 56/56 DEM validés, écart source/archive 0 m, aucune erreur ni avertissement. Sur S23, les altitudes LOD14 proviennent de l'archive diagnostic avec le mode hors connexion interne actif ; les bords hors échantillon restent incomplets.
- S23 diagnostic : champ de La Beuchille/La Metz repositionné par le propriétaire, LOD17/18, midi/soir sans ombres, relief visuel ×1/×2 et transitions 2D/3D. Les plaques de l'ancienne capture ne sont plus observées ; le propriétaire confirme un rendu satisfaisant. Ce n'est pas un A/B binaire à caméra/heure strictement identiques ni une validation altimétrique indépendante.
- Rapport, hashes, captures et limites : `docs/TERRAIN_MOIRE_DIAGNOSTIC_2026-09-30.md`. Production et données du téléphone préservées ; aucun test Android instrumenté ni nouveau pack CDN.

## [5.92.1] - 2026-09-30 — Catalogue Suisse v6

### Corrigé

- L'écran « Packs Pays » lit le catalogue public R2 dans les builds Android et affiche « Suisse HD — 592 MB » avec l'URL v6. Le fallback embarqué est aligné sur ce catalogue ; un cache v3 obsolète, même marqué globalement version 5, est remplacé et une réponse réseau plus ancienne est refusée.

### Validation

- Tests ciblés 58/58, suite Web 1 964/1 964, `npm run check`, build Capacitor et contrôle des actifs réussis avant la préparation de cette version. L'APK diagnostic de 35 374 468 octets a été installé sur S23 : requête de `catalog.json` observée, fiche « Suisse HD — 592 MB » visible et relief 3D stable à Davos après chargement.
- La fiche diagnostic indique « Aucun pack installé » : ce rendu 3D ne prouve pas l'usage hors ligne du fichier v6. `testDebugUnitTest` (10 tests), `lintRelease` et `bundleRelease` passent ; l'AAB local signé mesure 28 806 974 octets et n'embarque que le PMTiles d'aperçu Europe. La release GitHub `v5.92.1` a ensuite fourni l'AAB signé de 28 809 071 octets ; le propriétaire a installé 5.92.1/code 919 sur le S23.

## [5.92.0] - 2026-09-29 — Terrain 3D et pack Suisse v6

### Corrigé

- **Pack Suisse et relief 3D** : encoder Terrain-RGB en WebP strictement sans perte. Le WebP
  qualité 40 du pack v4 modifiait les canaux RGB et créait des altitudes artificielles pouvant
  dépasser plusieurs centaines de kilomètres avant même le maillage Three.js.
- **Téléchargement des packs** : ne passer à l'état `installed` qu'après concordance des tailles,
  lecture du header et des métadonnées PMTiles, contrôle des bornes de toutes les sections et de la
  plage de zoom. Une archive OPFS tronquée est rejetée puis supprimée.
- **Assets PMTiles Android** : borner le corps des réponses Range au nombre d'octets demandé. Le
  serveur d'assets Capacitor pouvait annoncer HTTP 206 tout en diffusant le reste du fichier,
  provoquant lenteur et pression mémoire dans l'APK diagnostic.
- **Tuiles 3D éclatées de façon intermittente** : isoler les offsets altitude/couleur de chaque
  shader lors du recyclage des matériaux. Une mise à jour ne peut plus modifier le quadrant
  d'altitude d'une autre tuile et produire un trou ou une dalle volante.
- **Transitions 2D/3D** : aplatir immédiatement les tuiles 3D au retour en 2D et retirer les tuiles
  2D encore en chargement avant leur réutilisation en 3D. Le changement de LOD n'est plus requis
  pour réparer l'affichage.
- **Analyse solaire** : utiliser l'altitude physique du terrain, sans le facteur d'exagération du
  rendu 3D. Les portions sans relief restent explicitement inconnues et ne sont pas comptées comme
  ensoleillées dans l'analyse ni dans la recherche du meilleur départ.
- **Points d'itinéraire** : employer la même numérotation `1…n` dans le panneau et sur la carte ;
  les extrémités sont affichées comme « Départ 1 » et « Arrivée n ».
- **Packs pays** : ne plus confondre le `localhost` interne de Capacitor avec un serveur de
  développement, réconcilier les achats avec RevenueCat avant le streaming CDN et invalider une
  archive OPFS illisible sans toucher aux packs sains.
- **Mises à jour de packs** : conserver l'ancienne archive installée si le téléchargement v6 est
  annulé, interrompu ou refuse l'écriture ; nettoyer le temporaire versionné à la reprise. Une
  suppression ne doit pas afficher « supprimé » si OPFS a refusé l'opération.
- **Imports GPX Android** : sérialiser les partages reçus pendant qu'un import précédent est encore
  ouvert, au lieu d'ignorer le second événement.

### Amélioré

- Ajouter un constructeur de petit pack diagnostic Suisse (Zurich et Matterhorn), un validateur des
  métadonnées/offsets/altitudes/gradients/raccords/inter-zooms et un audit exact du poids par couche
  et niveau de zoom. La sortie complète est atomique (`.partial` puis renommage) et fournit son
  SHA-256.
- Lire les élévations d'un zoom parent quand le pack annonce `elevationMaxZoom` ; les anciens packs
  sans ce champ gardent leur lecture à zoom exact. Le v6 suisse limite l'élévation au zoom 12 tout
  en conservant les couleurs et overlays aux zooms prévus. Les archives de diagnostic ne passent
  plus le contrôle d'un build de production par inadvertance.
- Le REC actif reste vert fluo ; une trace REC terminée devient bleu vif, distinct de la couleur de
  guidage choisie. Un nouveau REC utilise donc à nouveau le vert sans recolorer les archives.
- Ajouter des chevrons de direction à toute trace d'au moins deux points, avec taille et espacement
  bornés pour les tracés courts comme longs. La double voie reste réservée aux allers-retours.
- Permettre de rouvrir **Préparer** pendant le guidage pour réorganiser les points ; l'action devient
  « Appliquer au guidage » et le panneau de guidage reste accessible au-dessus du bandeau.
- Le push sur `main` valide désormais le code sans déployer GitHub Pages. Le déploiement Pages est
  manuel et explicite ; le workflow de release exécute aussi les tests Android et le lint avant l'AAB.

### Validation

- Pack test Suisse : 33 885 788 octets, SHA-256
  `5255A713A3F8B714C59A61BD476DB6BB5C09027CC65D7FDD8A44E614C9B222CE`, 327/327
  tuiles d'élévation vérifiées, aucun pixel impossible, aucune rupture anormale et écart
  source/archive nul. Contrôle S23 2D/3D positif à Zurich et au Matterhorn.
- Pack complet v5 de référence : 1 988 524 196 octets, SHA-256
  `70295A18F9937FDB47ED16091E1EBA886B284532E1D5C63C21CC0D66BA6ABA39`.
- Pack complet v6 : 620 200 343 octets, SHA-256
  `AE8AA8C3DA5F7B1CBC34A294D27CB7478BA3E290DE8E469AC9E618BA7617912B` ; validation
  automatique et tests OPFS/2D/3D sur S23 documentés dans `docs/SWITZERLAND_PACK_REDUCTION.md`.
  L'objet R2 a le même hash après relecture intégrale. Après disponibilité de l'application 5.92.0
  en test ouvert, le catalogue commun a été basculé vers v6 ; l'objet v3 garde son ancienne URL.
- `npm run check`, 169 fichiers / 1 960 tests Web/TypeScript, build Capacitor propre, budget bundle,
  contrôle des assets et audit i18n réussis localement.
- Build Capacitor, tests unitaires et lint Android, puis assemblage réussis ; APK diagnostic
  `com.suntrail.threejs.diagnostic` installé sur Galaxy S23 sans effacer les données ni remplacer
  `com.suntrail.threejs`. Les contrôles 2D/3D à Zurich ne montrent ni pic ni écran noir.
- Le smoke Playwright est resté bloqué localement, y compris avec un serveur Vite déjà actif ; la
  CI avait exécuté le smoke Chromium sur `038bad22` et devra le revérifier pour cette révision.
  Le mode hors ligne manuel n'est pas persistant au redémarrage et
  le téléchargement v6 complet depuis l'interface CDN n'a pas été rejoué sur S23.
- L'envoi sur Play (tests ouverts) et le basculement du catalogue public sont deux étapes séparées
  de cette version du code ; aucun déploiement Pages n'est inclus.
- La CI du commit `b588a514` est verte, smoke Chromium compris. Le workflow de tag `v5.92.0` a
  produit l'AAB signé de 28 808 592 octets (SHA-256
  `6E09F03A1BAFA21B35BCCCEFBC818BC2EDAF4E220A188543165FE4B750E1D22C`) et la release
  GitHub. L'envoi Play reste à faire par le propriétaire.

## [5.91.4] - 2026-09-17 — Démarrage carte et nettoyage des réglages

### Corrigé

- **Démarrage carte** : ne plus lire le CacheStorage sur le thread principal pour chaque tuile.
  `CacheStorage.match` était mesuré jusqu'à ~2,9 s par tuile sur S23 (couverture > 10 s sur A53) ;
  la résolution cache/réseau se fait désormais dans le Web Worker, hors thread principal.
- Conserver la priorité des sources locales et la robustesse : si la passe worker ne fournit pas la
  couleur, un repli local (zone hors ligne, pack OPFS puis CDN) est rejoué **une seule fois**, puis
  fusionné. Le repli est plafonné à 8 s et n'ajoute aucune tâche worker s'il est annulé.
- Différer l'hydratation de l'UI secondaire (fiches, gestionnaire d'itinéraire) après la première
  tuile et au repos, avec un plafond de 4 s. La reprise d'enregistrement attend
  `suntrail:secondaryReady` avant d'ouvrir la fiche Sortie.

### Amélioré

- Pack OPFS et mode hors ligne : chemin local-first inchangé (aucun repli redondant).
- Packs CDN et zones hors ligne : servent de secours uniquement quand le worker ne renvoie pas de
  couleur, au lieu d'être lus systématiquement avant chaque tuile.
- **Réglages avancés** : retrait de deux réglages historiques. « Infos de debug » (`SHOW_DEBUG`) ne
  pilotait plus que des éléments supprimés depuis la refonte 5.90 (`#tech-info`, `#diag-*`,
  `#zoom-indicator`). « Normalmap RG Compact (Debug) » n'était pas un debug mais l'optimisation de
  production v5.61.4 (normal maps en 2 canaux RG, Z reconstruit côté GPU, ~50 % de VRAM) : le
  réglage est retiré et l'optimisation reste **toujours active**.
- Nettoyage de références DOM mortes : compteurs réseau/cache (`#net-count`/`#cache-count`), panneau
  « pic » `#coords-panel`, ancien résumé profil `#gpx-dist`/`#gpx-dplus`/`#gpx-dminus` et
  `#track-library-scope` (remplacés par les surfaces 5.90+).

### Connu

- La boussole 3D (`#compass-canvas`) est inerte depuis la refonte 5.90 (canvas absent d'`app.html`).
  À contrôler : restaurer l'élément ou retirer le sous-système (suivi dans `ROADMAP.md`).

### Validation

- `npm run check`, 166 fichiers / 1 914 tests, build Web, budget bundle, audit i18n, `cap:sync` et
  assemblage Android.
- S23 et A53 diagnostic : chemin normal en `worker-cache`, tuile affichée en ~60 ms (S23) et ~1,4 s
  (A53) de `load-started` au mesh, sans lecture CacheStorage ni long task sur le thread principal.
- AAB signé produit par GitHub Actions ; aucun upload Play revendiqué.

## [5.91.3] - 2026-09-16 — REC lisible et inclinomètre réservé à la 3D

### Amélioré

- Recolorer la trace d'enregistrement en vert fluo (`#00e676`) et la dessiner au-dessus de son
  casing : pendant un REC, la trace reste nette et se distingue clairement des itinéraires.
- Réserver l'inclinomètre (pente au viseur / pente actuelle) au mode 3D, là où les pixels d'altitude
  du relief sont disponibles : il est désormais masqué en 2D, réticule compris, et le cadenas Free
  n'apparaît donc qu'en 3D.
- Indiquer « (3D) » à côté du libellé « Inclinomètre » dans les réglages.

### Corrigé

- Supprimer le repli de pente basé sur le tracé préchargé : il ne fonctionnait que le long d'un
  itinéraire analysé et pouvait renvoyer une pente nulle avec la résolution disponible. Le calcul de
  pente reste celui des tuiles 3D, et le préchargement du relief pour l'analyse solaire (ombres,
  soleil, forêt, y compris en 2D) est conservé.

### Validation

- Contrôles TypeScript, formatage et lint, audit des quatre langues, 165 fichiers et 1 903 tests
  Web/TypeScript, build Web, budget bundle, synchronisation Capacitor et assemblage Android.
- APK `5.91.3-diagnostic` (code 916) installé et validé sur Galaxy S23 SM-S911B. La release GitHub
  `v5.91.3` produit un AAB signé par GitHub Actions ; aucun upload Play.

## [5.91.2] - 2026-09-16 — Trace lisible et réglable

### Amélioré

- Rendre la trace nette sur toutes les cartes : couleur unique à fort contraste (magenta par défaut)
  et casing à deux tons (halo clair + liseré sombre) indépendant du fond. La couleur est réglable
  dans Réglages → Couleur trace (magenta, violet, rouge, orange, cyan, jaune) et persistée.
- Faire de la coloration solaire de la trace une option (désactivée par défaut) dans la fiche
  Analyse solaire : l'exposition reste disponible dans le profil et la fiche, et la carte gagne en
  lisibilité comme en performance.
- Distinguer un aller-retour : détection d'auto-recouvrement (calculée une fois, mise en cache),
  rendu en double voie avec chevrons de sens. Le guidage, le profil et l'analyse continuent d'utiliser
  les points réels.
- Profil : informations en une ligne (libellé + valeur), en 2×2 sur petit écran ; le bouton
  Analyse solaire occupe sa propre ligne de boutons, à gauche, les icônes restant à droite.
- Réglages : section « Couleur trace » compacte sous Signalisation 3D, avec pastilles rondes de 26 px.

### Validation

- Contrôles TypeScript, formatage et lint, audit des quatre langues, 165 fichiers et 1 901 tests
  Web/TypeScript, build Web, budget bundle, synchronisation Capacitor et assemblage Android.
- APK `5.91.2-diagnostic` (code 915) installé et validé sur Galaxy S23 SM-S911B. La release GitHub
  `v5.91.2` produit un AAB signé par GitHub Actions ; aucun upload Play.

## [5.91.1] - 2026-09-16 — Analyse solaire du parcours fiable et lisible sur petit écran

### Amélioré

- Ne plus bloquer l'analyse solaire du parcours faute de relief : la section s'affiche désormais comme
  la bande du profil, avec un bandeau d'information court lorsque le relief est partiel ou absent.
- Marquer l'ombre indéterminée : les tronçons sans relief sont hachurés au lieu d'être affichés en
  « soleil », et une case « Ombre inconnue » n'apparaît dans la légende que lorsqu'elle est utile.
  La légende distingue explicitement « Ombre relief » de la forêt.
- Précharger le relief le long du tracé pour l'analyse (`routeTerrain.ts`), indépendamment de la vue
  (2D, LOD ≤ 10) : tuiles d'altitude seules, LOD adaptatif selon la longueur, concurrence limitée et
  cache borné. Désactivé en preset Économie, avec message invitant à passer à Équilibré ou supérieur.
- Rendre les informations du profil lisibles sur petit écran : grille de quatre valeurs à libellés
  courts (`Dist. · Alt. · Pente · Heure`), repliée en 2×2 sous 600 px, au lieu d'une seule ligne
  tronquée. Au repos, elle affiche `Dist. · D+ · D-`.

### Corrigé

- Supprimer les ralentissements et blocages lors de la manipulation de l'heure : le calcul d'ombre
  avançait auparavant par pas de 40 m même sans relief connu (jusqu'à des milliers d'itérations par
  rayon). Le raycast est désormais borné (pas de 500 m sur relief inconnu, plafond de 3 000 itérations,
  pas de 50 m près du terrain) et les relances relief sont plafonnées.
- Indicateur « Analyse en cours » : il suit maintenant un vrai calcul de départ optimal en cours et ne
  reste plus affiché après une interruption.

### Validation

- Contrôles TypeScript, formatage et lint, audit des quatre langues, 164 fichiers et 1 886 tests
  Web/TypeScript, build Web, budget bundle, synchronisation Capacitor et assemblage Android.
- APK `5.91.1-diagnostic` (code 914) construit, installé et validé sur Galaxy S23 SM-S911B puis
  Galaxy A53 SM-A536B (fluidité et affichage des infos de profil). La release GitHub `v5.91.1`
  produit un AAB signé par GitHub Actions ; aucun upload Play.

## [5.91.0] - 2026-09-16 — Profil de pente lisible et cadrage des tracés

### Amélioré

- Redessiner les pentes du profil en bandes de couleur façon Openrunner : une échelle unique pour
  les montées et les descentes (plat en vert pâle discret, puis intensification vers le rouge et
  le brun). La granularité suit le terrain — beaucoup de bandes courtes là où la pente change
  souvent, longues sections là où elle est régulière — au lieu de gros blocs moyennés.
- Calculer la pente de chaque point sur une fenêtre glissante courte, avec hystérésis autour des
  seuils 3/6/9/12 % et une pente de bande issue de la moyenne des pentes réelles : plus de bande
  grise parasite entre une descente et une montée, ni de clignotement de couleur.
- Cadrer la caméra à l'ouverture d'un tracé selon ses dimensions réelles (largeur, profondeur,
  hauteur), le FOV, le ratio d'écran et l'inclinaison de la caméra : les tracés larges ne débordent
  plus de l'écran, en particulier en portrait sur mobile.

### Corrigé

- Rejouer automatiquement l'analyse solaire du parcours dès que le relief devient disponible : le
  chargement d'une tuile de relief émet un signal, une analyse calculée sans relief (ouverture en 2D,
  tuiles pas encore arrivées après le flyTo) est détectée puis relancée dans une fenêtre bornée, et le
  passage 2D → 3D ne réutilise plus une analyse sans relief. Le message « données de relief non
  chargées » qui exigeait de basculer instantané/Progression ou de zoomer ne reste plus bloqué.

### Validation

- Contrôles TypeScript, formatage et lint, audit des quatre langues, 163 fichiers et 1 872 tests
  Web/TypeScript, build Web, budget bundle, synchronisation Capacitor et assemblage Android.
- APK `5.91.0-diagnostic` (code 913) construit, installé et validé sur Galaxy S23 SM-S911B /
  Android 16. La release GitHub `v5.91.0` produit un AAB signé par GitHub Actions ; aucun upload
  Play n'est revendiqué.

## [5.90.1] - 2026-09-15 — Heure dorée en 3D et clarté de l'analyse solaire

### Amélioré

- Rendre l'analyse solaire d'un point plus lisible : la frise « Évolution sur 24h » passe juste sous
  le graphique d'élévation et gagne une légende (Soleil / Ombre / Nuit), un axe horaire, des
  infobulles par créneau et un résumé accessible.
- Distinguer l'ombre de l'heure dorée : les barres d'ombre de la frise et les bandes du graphique
  passent au bleu-gris déjà employé par la bande solaire du profil et l'overlay 3D, au lieu du rouge
  chaud qui se lit comme une lumière. L'heure dorée reste décrite dans les statistiques.
- Ajouter un curseur glissant sur le graphique : un glissement horizontal révèle l'heure, l'altitude
  solaire, l'azimut et la phase (ou l'ombre) sans bloquer le défilement vertical du panneau.
- Unifier les phases solaires dans un module partagé `solarPhases.ts` (seuils et clés de libellés),
  utilisé par le moteur solaire et le curseur ; la frise réutilise l'analyse existante du point.

### Corrigé

- Relever la luminosité de la 3D en heure dorée, lorsque le soleil est encore levé mais bas : la
  scène reste proche du plein jour et ne bascule plus trop tôt vers l'ambiance sombre du crépuscule.
  Le réglage suit l'altitude solaire, donc il est identique au lever et au coucher, et il s'annule
  au zénith : le maximum de mi-journée garde exactement sa luminosité.

### Validation

- Contrôles TypeScript, formatage et lint, 162 fichiers et 1 859 tests Web/TypeScript.
- APK `5.90.1-diagnostic` (code 912) construit et installé sur Galaxy S23 SM-S911B / Android 16 pour
  l'heure dorée puis pour l'analyse solaire d'un point (frise sous le graphique, légende et couleur
  d'ombre, curseur glissant). Aucune release GitHub ni upload Play pour ce correctif local.

## [5.90.0] - 2026-09-13 — Refonte UI et prise en main concrète

### Amélioré

- Unifier le langage visuel des commandes de carte, feuilles, dialogues, réglages, Bibliothèque,
  Sortie, guidage, météo, analyse solaire et Timeline ; les cinq commandes latérales possèdent
  désormais la même empreinte tactile, y compris sur les écrans étroits.
- Remplacer le diaporama d'accueil par deux étapes sur la carte réelle : gestes essentiels, puis
  lecture du détail ou accès 2D/3D. Les aides métier apparaissent ensuite au point d'usage pour
  Préparer, REC et le premier accès à une fonction Pro.
- Rendre les réglages dépendants d'un profil explicitement « Personnalisé » après une modification
  manuelle, sans confondre ce statut avec les réglages sans rapport avec les performances.
- Clarifier le statut Free/Pro : la première action verrouillée explique la limite et propose de
  voir SunTrail Pro ou de continuer plus tard ; les actions suivantes ouvrent directement l'offre.

### Corrigé

- Rechercher les tuiles nouvellement visibles après une rotation portrait/paysage, sans toucher au
  throttle ni au repos du moteur après stabilisation : les bandes blanches latérales disparaissent
  sans nécessiter un geste sur la carte.
- Rendre les fiches fermées inertes dans le parcours d'accessibilité et conserver le focus sur la
  fiche active ; corriger les noms accessibles des options de réglages.
- Séparer les catalogues de langues du moteur de traduction afin de respecter le budget bundle sans
  retirer de locale ni relever les limites.

### Validation

- Contrôles TypeScript, formatage et lint, audit des quatre langues, 158 fichiers et 1 830 tests
  Web/TypeScript, build Web, budget bundle, synchronisation Capacitor et assemblage Android.
- Parcours contrôlé sur Galaxy S23 SM-S911B et Galaxy A53 SM-A536B, en Free ; A53 vérifié aux
  tailles 100, 110 et 130 %, avec les profils Endurance, Équilibré, Fluide et Maximum. La matrice
  Web couvre 320 à 1280 px et un zoom à 200 % ; les contrôles d'accessibilité automatisés passent.
- Métadonnées `5.90.0` / Android `911`. La release GitHub `v5.90.0` produit un AAB signé par la CI.
  Aucun téléversement Google Play n'est inclus ; vérifier le maximum `versionCode` dans Play Console
  avant tout envoi.

## [5.89.1] - 2026-09-10 — Simplification de l'interface terrain

### Amélioré

- Ordonner le bandeau Préparer en Suivre, Enregistrer, Points, Profil altimétrique et
  Configuration. Points ouvre désormais une liste dédiée avec centrage, déplacement sur la carte,
  glissement, ordre accessible, suppression et effacement complet ; ces commandes ne sont plus
  enfouies dans Configuration.
- Donner un accès permanent au profil altimétrique depuis Préparer, avec état actif, et respecter
  sa fermeture lors des recalculs suivants. Regrouper boucle et inversion sous forme d'icônes
  unifiées dans Configuration.
- Distinguer les états GPS inactif, position centrée et suivi continu par trois formes d'icône,
  trois rendus et trois libellés accessibles.
- Donner au panneau Guidance trois états cohérents commandés par une seule languette : détails,
  compact et bandeau supérieur. Le bandeau se touche pour rouvrir ; les boutons redondants
  Détails/Réduire/moins sont retirés. En mode Profil, il reste fixe et le retour est explicite.
- Quand Guidance et REC sont actifs ensemble, proposer « Terminer la sortie » comme action
  principale dans l'interface et la notification Android, tout en gardant les arrêts indépendants
  dans les détails.
- Présenter avant sauvegarde un récapitulatif REC avec aperçu de la trace, distance, durée,
  dénivelés, allure et points GPS. Seuls Enregistrer et Ne pas enregistrer ferment ce choix ;
  Échap et un toucher sur le fond ne suppriment plus la sortie.

### Corrigé

- Rafraîchir immédiatement la trace calculée après le déplacement, la suppression ou le
  réordonnancement d'un point, puis ses couleurs d'ensoleillement dès que l'analyse est prête,
  même lorsque la carte est immobile.
- Empêcher le panneau Guidance détaillé de passer sous la barre supérieure sur les écrans courts
  ou avec une grande police Android ; son contenu défile et sa languette reste accessible.
- Conserver le zoom au-delà du détail Free 14 tout en affichant dans la barre haute un indicateur
  orange persistant « HD Pro ». Un toucher explique que la carte reste utilisable mais agrandit les
  données du niveau 14 ; le message temporaire n'apparaît plus qu'à l'entrée dans cette zone.

### Validation

- Contrôles TypeScript, formatage et lint, audit des quatre langues, 1 791 tests Web/TypeScript,
  tests JVM, lint/R8 release et six tests instrumentés Android sur Galaxy A53.
- Métadonnées `5.89.1` / Android `910`. L'APK `5.89.1-diagnostic` a été construit, installé et
  démarré sur Galaxy S23 SM-S911B / Android 16, puis sa révision corrigée sur Galaxy A53
  SM-A536B en 1080 × 2400 avec une police à 110 %. Le propriétaire a validé les parcours Points,
  Profil, Guidance, GPS, recalcul/solaire et fin de REC sur les appareils cibles.
- Publication GitHub `v5.89.1` avec AAB signé produit par la CI. Aucun téléversement Google Play
  n'est inclus ; le code 910 doit être revérifié dans la Play Console avant tout envoi.

## [5.89.0] - 2026-09-09 — Réactivité cartographique et mémoire

### Amélioré

- Afficher en 2D haute résolution la couleur dès qu'elle est disponible, sans attendre le relief
  et les autres données nécessaires uniquement à la 3D.
- Réutiliser la texture couleur déjà décodée lors du passage de la 2D à la 3D, avec des clés de
  cache distinctes et un comptage de propriétaires qui évite les libérations prématurées.
- Borner le préchargement au repos selon le preset et la mémoire disponible, puis écarter avant
  construction les tuiles devenues inutiles.
- Distinguer dans le diagnostic les lectures mémoire, CacheStorage, réseau, PMTiles embarqué,
  pack pays local OPFS et repli CDN.

### Corrigé

- Ne plus conserver comme succès une image de secours créée après un échec réseau et relancer les
  seules tuiles visibles concernées au retour de la connexion.
- Retirer l'état local `installed` lorsqu'un fichier de pack OPFS annoncé n'existe plus.
- Corriger l'écriture PMTiles des grands identifiants sur plus de 32 bits, le calcul du zoom maximal
  et l'échec silencieux du constructeur de packs. Le pack Suisse v3 déjà publié reste limité à sa
  couche couleur ; sa reconstruction v4 et son éventuelle publication sont séparées de la release.

### Validation

- Sur Galaxy A53 Équilibré au LOD 14 avec le pack Suisse, la médiane de première soumission passe
  de 1 074,4 ms pour couleur + relief à 253,6 ms pour la couleur seule. La 2D légère se stabilise à
  une médiane de 314 577 Ko de PSS sur les trois processus neufs mesurés.
- Le passage 2D vers 3D reste correct sur A53 sans tuile noire. La médiane après repos est de
  689 840 Ko de PSS pour la transition corrigée contre 814 008 Ko pour le chemin complet mesuré.
- Le propriétaire rapporte des essais réels positifs sur A53 et S23. Le Galaxy S7 sous Android 8
  démarre, rend la carte et accepte la 3D lors d'un contrôle court, alors que l'ancienne version
  plantait sur cet appareil. La Tab S8 a reçu et démarré le paquet diagnostic.
- 157 fichiers et 1 783 tests passent, ainsi que les contrôles TypeScript, formatage/lint, builds
  Web et Capacitor, budget PWA, audit des quatre langues et la chaîne Gradle complète. Les
  métadonnées finales sont `5.89.0` / Android `909` ; l'APK diagnostic et l'AAB release signé sont
  construits localement. Le smoke Playwright courant reste bloqué dans le lanceur avant la première
  assertion et n'est pas compté comme une validation.

### Décision d'architecture

- Conserver Three.js/WebGL : le coût dominant observé venait du chargement et de la rétention des
  ressources avant le GPU. WebGPU reste une option future seulement si un coût de rendu dominant
  est démontré avec les mêmes données déjà en mémoire.

## Documentation - 2026-09-07

### Modifié

- Remplacement du README 5.84 par une présentation de la version source 5.88, incluant les
  itinéraires préparés, le guidage Android, Readiness/corridors, Sortie/Bibliothèque et le stockage
  pleine fidélité.
- Ajout d'un index documentaire et d'un inventaire canonique des fonctionnalités, avec séparation
  explicite entre références actives, plans futurs et archives.
- Mise à jour des protocoles testeurs/performance, de la fiche Store, de la matrice Free/Pro et des
  guides de guidage, readiness, stockage, architecture, UX et release.
- Correction des quatre locales : les routes manuelles sont sauvegardées et le texte de guidage
  distingue désormais le service Android natif du fallback Web.

Cette passe documentaire ne change pas la version 5.88.0 ni l'état de publication Play.

## [5.88.0] - 2026-09-06 — Stabilisation performance A53/S23

### Corrigé

- Stabiliser le suivi 3D lorsque l'altitude terrain manque pendant un remplacement de tuile :
  la dernière hauteur valide et les mêmes contraintes caméra sont désormais conservées. Le GPS
  et les points archivés restent inchangés.
- Alléger réellement la 2D en coupant ombres, particules météo et animation de l'eau, puis rétablir
  les réglages du preset au retour en 3D.
- Corriger STOP REC après abandon et utiliser le lot natif final pour l'archive, l'export, la
  couche et le résumé. Le contrôle A53 donne 10 points archivés et 10 exportés avec Guidance.
- Empêcher une baisse de résolution lorsque les frames sont volontairement espacées au repos,
  tout en gardant l'adaptation à une vraie surcharge.
- Charger le cache avant les packs distants, rendre son index cohérent avec les écritures des
  workers et réutiliser textures et pixels d'altitude sans requête réseau inutile.
- Conserver les anciennes tuiles jusqu'au remplacement opaque, mesurer les fondus en temps réel,
  borner le préchargement au budget et fiabiliser la fin de l'indicateur de chargement.
- Suspendre les animations CSS invisibles et ne plus redessiner le panneau Stats masqué.

### Validation

- Suivi 3D stabilisé sur A53 et S23 ; p95 de soumission CPU du scénario de rebond A53 de
  109,4 à 23,8 ms. Les transitions contrôlées sur S23 passent d'environ 16–17 s à 0,9 s.
- Contrôle terrain S23 contre Garmin sur 2,76 km : écart de distance de 0,72 m, écart spatial
  médian de 1,50 m et p95 de 5,01 m, sans portion de marche perdue ; arrêt REC propre.
- Le contrôle long de 30 minutes en faible réseau reste un suivi post-release accepté par le
  propriétaire. Aucun téléversement Google Play n'est inclus.
- Version `5.88.0`, Android `versionCode 908` ; AAB signé produit par GitHub Actions.

## [5.87.0] - 2026-09-02 — Dépôt de traces pleine fidélité

### Ajouté

- `StoredTrackV1` et un `TrackRepository` IndexedDB séparé de `RouteRepository` conservent la
  géométrie complète ordonnée des imports GPX et REC en blocs atomiques, avec identité stable,
  origine, qualité, statistiques/provenance, bounds et champs optionnels non fabriqués.
- La migration copy-first des cinq entrées `localStorage` est idempotente et reprenable. Elle
  conserve l'ancien stockage, marque la géométrie simplifiée comme approximative et ne déduplique
  jamais sur le seul nom.
- Bibliothèque lit désormais ce dépôt comme catalogue unique. Free garde toutes les traces et les
  ouvre une par une ; Pro conserve le multi-affichage et l'export fichier. Renommer, supprimer et
  convertir explicitement en itinéraire restent disponibles sans altérer l'archive.
- Les STOP REC natifs archivent les points Room complets avant d'acquitter et nettoyer la session.
  Un quota ou une transaction interrompue conserve le marqueur et les points récupérables ; un
  abandon explicite ne crée pas d'archive.
- Architecture, matrice de stockage/migration et limites :
  [docs/TRACK_STORAGE.md](docs/TRACK_STORAGE.md).

### Validation automatisée du socle v5.87

- Tests repository/service avec IndexedDB isolée : CRUD, concurrence, rollback, quota,
  corruption/version inconnue, Unicode, 12 345 points et migration interrompue/reprise.
- Chromium réel : import GPX → Bibliothèque → rechargement → mode hors ligne → ouverture, ainsi
  que chargement et visibilité du calque. Le préflight final relance `npm run check`, 1 710 tests
  Vitest dans 152 fichiers, la couverture (64,48 % statements), le build web, le budget PWA
  2,35 MiB, l'audit i18n des quatre locales et `cap:sync` avec sept pages valides.

### Corrigé

- L'action Android « Arrêter REC » de la notification vide d'abord le dernier lot de points
  Room, finalise une seule fois l'enregistrement, rouvre l'application et transmet le même état
  de sauvegarde/nommage que les boutons STOP de l'interface. Sur Android 14+, la notification
  ouvre désormais directement `MainActivity`, qui relaie ensuite le STOP au service, afin de ne
  plus dépendre d'une ouverture d'activité en arrière-plan interdite par le système.
- Le renommage d'une trace utilise une icône crayon compacte avec nom accessible et infobulle,
  sans ajouter de libellé permanent dans les actions déjà contraintes sur petit écran.
- La pastille rouge du REC est un vrai bouton et ouvre systématiquement le panneau `Sortie`, y
  compris lorsqu'un autre panneau était affiché.
- La recherche générale d'Explorer inclut les sommets distants. Elle interroge Photon avec le
  filtre OSM `natural:peak` et le contexte de la carte, puis conserve uniquement les résultats
  réellement classés comme sommets.
- À fort niveau de détail, une tuile classée simultanément dans plusieurs pays par les polygones
  frontaliers n'utilise plus une source nationale incertaine. Elle bascule sur la source mondiale
  (OpenTopoMap au LOD 17), ce qui supprime les zones blanches observées près de St. Chrischona.

### Validation

- Galaxy S23 `SM-S911B`, Android 16/API 36 : recherche réelle de Matterhorn et St. Chrischona,
  reproduction de la carte blanche à `47.56690, 7.68120` au LOD 17, puis contrôle visuel positif
  du fallback frontalier après réinstallation de l'APK corrigée.
- Le propriétaire a validé sur le même appareil la navigation de la pastille REC et la sauvegarde
  après STOP notification, puis a révélé deux écarts : l'application ne revenait pas au premier
  plan et le renommage était introuvable. L'APK corrigée a été réinstallée en conservant les trois
  traces complètes et la route préparée ; le WebView expose maintenant l'action crayon sur les
  trois cartes. Le nouvel enchaînement STOP notification reste un contrôle terrain recommandé.
- Gradle 9.4.1 valide `testDebugUnitTest`, `lintDebug` et `assembleDebug` (431 tâches). Le smoke
  Playwright final reste bloqué par le lanceur de processus Windows avant création de Chromium ;
  les scénarios Chromium ciblés v5.87 exécutés auparavant restent verts et cette limite d'hôte
  n'est pas présentée comme une validation supplémentaire.
- La release est alignée sur `5.87.0` / Android `versionCode 907`. Commit, tag, push et release
  GitHub sont réalisés ; l'AAB signé est attaché à la release publique. L'APK 907 est installée
  en mise à jour sur le S23 : la date de première installation reste inchangée et aucun crash de démarrage n'est observé. Aucun
  téléversement ni déploiement Play n'est inclus.

## [5.86.2] - 2026-08-21 — Sortie contextuelle et frontière Bibliothèque

### Ajouté

- `Sortie` repose sur un view-model déterministe couvrant repos, route consultée, Guidance, REC,
  Guidance + REC et résumé de fin. Une route consultée dispose d'une carte compacte et d'actions
  profil/guidage ; Guidance expose indication, distance, écart, restant et ETA.
- Le bloc REC met au premier niveau la durée réelle, la distance, l'allure ou la vitesse moyenne
  mémorisée et le D+, puis l'altitude, le D− et la qualité GPS. En mode combiné, le panneau
  Guidance adapte une ligne REC compacte au lieu de dupliquer un second tableau de bord.

### Modifié

- Le packaging Android reconstruit désormais systématiquement Vite avec la base Capacitor
  relative avant `cap sync`. Un contrôle bloquant refuse les URL locales absolues ou les actifs
  absents, afin d'éviter une WebView limitée au HTML brut sans CSS ni JavaScript.
- `Bibliothèque` présente désormais un seul catalogue « Mes parcours » : les GPX et créations
  SunTrail sont « À suivre », les REC sont « Enregistré », et leur origine reste secondaire.
  `Sortie` ne présente que la route courante, le guidage et l'activité en cours.
- Un REC Free peut être nommé et sauvegardé dans la couche interne avec son résumé essentiel.
  L'export de fichier reste Pro et est refusé avant génération de Blob ou écriture Documents/cache ;
  aucun succès « GPX téléchargé » n'est annoncé lorsque l'export n'a pas eu lieu.
- Les anciens textes de tracé Free « éphémère », le rappel `recWarning5min` et l'upsell REC
  permanent sont retirés des quatre locales. Tous les parcours restent accessibles : Free en
  affiche un à la fois ; Pro dispose de « Ajouter à la carte » jusqu'à dix calques. Routes locales
  et REC restent illimités, sans changement offline.
- L'import GPX crée directement une route préparée sauvegardée et prête à suivre. Les activités
  REC restent des activités récentes et ne sont plus confondues avec les imports par les droits
  Free ; ouvrir un autre import remplace la référence affichée sans verrouiller les REC.
- « Refaire » transforme explicitement une activité historique en itinéraire « À suivre » et
  annonce son caractère approximatif lorsque seule la géométrie simplifiée est disponible.
- L'export affiche son verrou Pro sur chaque activité sans verrouiller la carte ; ouvrir et suivre
  restent Free, tandis que la superposition est l'action Pro clairement identifiée.
- Tous les boutons STOP REC utilisent la même finalisation : arrêt natif immédiat, message de
  traitement pendant le géocodage, puis nom de lieu modifiable. Le STOP de la notification
  récupère d'abord le dernier lot Room avant la sauvegarde et la demande de nom.
- Le service terrain natif unique couvre REC, Guidance et leur mode combiné avec une seule source
  GPS/WakeLock. La notification calcule elle-même distance et vitesse depuis Room, affiche la
  prochaine indication utile et conserve un canal séparé prioritaire pour hors-trace/arrivée.
- L'export GPX Android écrit désormais dans **Téléchargements** via `MediaStore`, avec un nom
  Unicode lisible de la forme « Lieu · date HHhMM · SunTrail », déterministe quelle que soit la
  locale de l'appareil. Il reste découvrable depuis le sélecteur Android et ne remplace pas le
  comportement téléchargement Web.
- Après une mise à jour, une WebView qui combine un shell PWA obsolète avec des chunks hachés
  absents détecte l'échec d'import dynamique, retire uniquement le précache Workbox et son worker,
  puis recharge une fois. Les cartes hors ligne, données locales, réglages et enregistrements ne
  sont pas purgés.

### Version et portée

- Version source et Android `5.86.2`, `versionCode 906`, choisi après vérification du maximum
  global Play Console (`905`). Aucun `TrackRepository` ni migration n'est inclus. Le tag et la
  release GitHub sont clôturés le 2026-08-21 ; aucun téléversement Play n'est effectué.
- Les validations automatisées et l'inspection AAB sont consignées séparément des essais physiques
  Galaxy S23 ; aucun résultat appareil n'est déduit d'un test local.

### Validation locale

- Le build Android corrigé est contrôlé avant synchronisation : les sept pages utilisent des
  URL locales relatives et tous les actifs référencés existent dans `dist`.
- TypeScript, Prettier, ESLint, 1 684 tests Vitest, build production, budget PWA 2,33 MiB, audit
  i18n des quatre locales et `cap:sync` sont verts. Les tests ciblés couvrent le view-model, la
  frontière UI, le nom Free, l'absence d'écriture/export Free et la superposition Pro.
- Gradle 9.4.1 valide les tests JVM de l'app, lint release et le bundle release R8 signé. La tâche globale
  `assembleDebugAndroidTest` de tous les plugins reste en échec sur un conflit Kotlin 1.6/1.8
  interne à `capacitor-cordova-android-plugins`, sans affecter l'APK de tests de l'app.
- L'AAB release final de 28 762 457 octets est signé localement et porte 5.86.2/906 ; les assets
  Capacitor synchronisés sont inclus avant la construction.
- Le contrôle du build local confirme Sortie au repos sans import et Bibliothèque avec import,
  routes préparées et catalogue. Chromium E2E n'a pas démarré sur cet hôte (`spawn EPERM`, puis
  préflight Playwright bloqué hors sandbox) ; aucune validation S23 n'est revendiquée.
- Après les derniers correctifs, TypeScript/Prettier/ESLint, les tests Vitest ciblés de reprise,
  les tests JVM Android, le build Capacitor et `assembleDebug` sont verts. L'APK debug de même
  signature a été installé en mise à jour sur le S23 (données conservées). Le propriétaire a
  accepté les parcours terrain de ce lot ; la reprise arrière-plan est confirmée sur le même S23
  par ouverture du panneau Météo après retour dans l'application.

## [5.86.1] - 2026-08-13 — Android 15/16 edge-to-edge et R8

### Corrigé

- Sur Android, le cache de tuiles conserve désormais au plus 120 entrées en profils Équilibré et
  Fluide (160 en Ultra manuel). Les tuiles visibles restent épinglées ; seules les textures déjà
  quittées et le préchargement ancien sont évincés.
- Un compteur de références par texture garantit qu'une tuile encore affichée par un mesh n'est
  jamais libérée par l'éviction LRU : la libération WebGL ne concerne que les textures réellement
  inactives. Les `ImageBitmap` ne sont volontairement pas fermés, afin que toute texture encore
  liée dans un cas limite puisse être ré-uploadée au frame suivant (corrige les tuiles noires
  persistantes apparues en mode suivi avec la première version du correctif mémoire).
- Les quatre insets natifs Capacitor et les `safe-area` WebView sont combinés sans double marge ;
  les contrôles terrain, feuilles, navigation, Préparer et Guidance restent hors encoche et barres
  système en portrait comme en paysage.
- Le mode immersif existant reste limité à la barre de statut. Aucun opt-out edge-to-edge ni
  surcharge `windowLayoutInDisplayCutoutMode` n'est ajouté : Android 15/16 conserve son
  comportement imposé et `adjustResize` reste responsable de l'IME.

### Optimisation Android

- Les `-keep` globaux SunTrail, AndroidX, Capacitor, OkHttp et Gson sont supprimés. Les points
  d'entrée reposent sur le manifeste et les règles consumer de Capacitor, Room et Gson ; les
  informations source/ligne restent disponibles pour les traces désobfusquées.
- L'occurrence `shortEdges` signalée par Play est attribuée aux ressources fusionnées
  `androidx.core:core-splashscreen:1.2.0` pour API 27–29 ; la variante API 30+ utilise `always` et
  aucun thème applicatif actif ne redéfinit cette valeur.

### Version et portée

- Version source et Android `5.86.1`, `versionCode 905`. Le code 904 de v5.86.0 a déjà été importé
  dans Google Play et ne doit jamais être réutilisé.
- Aucun contrat REC, Prepared Routes, Guidance, récupération native, offline/corridors ou Free/Pro
  n'est modifié. Les validations physiques Android 15/16 restent distinctes des gates automatisées.
- La mesure S23 REC de 1 h 21 ayant observé 85 % → 64 % et des évictions mémoire WebView, la
  validation autonomie/mémoire de ce correctif a été rejouée le 2026-08-20 : la conso REC de
  SunTrail écran éteint est désormais ~2-3 %/h (cible ≤ 10 %/h atteinte) ; le drain total du
  téléphone restant provient des apps/fond (GMS, Samsung, Garmin, Bluetooth), hors périmètre.
- Premier relevé par UID (2026-08-19) : SunTrail ≈ 66 % du drain mesuré, dominé par le CPU
  (WebView/WebGL) puis GNSS. Protocole `dumpsys batterystats` et historique : voir
  [docs/archives/plans/V5_86_BATTERY_VALIDATION.md](docs/archives/plans/V5_86_BATTERY_VALIDATION.md).

### Validation du lot edge-to-edge/R8 précédent

- Avant le correctif mémoire ci-dessus, `npm run check`, 1 662 tests Vitest, builds web/Capacitor,
  budget PWA 2,31 MiB et `cap:sync` sont verts.
- Bundle release R8, 6 tests unitaires Android, lint release (0 erreur, 3 avertissements connus)
  et compilation de l'APK d'instrumentation sont verts.
- Bundletool confirme dans l'AAB final `versionName 5.86.1`, `versionCode 905`, minSdk 24 et
  targetSdk 36. Le taux R8 non optimisé baisse de 84,31 % à 61,93 % ; `shortEdges` est absent de
  `resources.pb`, tandis que `always` reste présent.
- Galaxy S23 `SM-S911B`, Android 16/API 36 : les 4 tests instrumentés non destructifs Room/Guidance
  passent sur le build 905. Le test TrackingService destructif pour Room/`TrackingPrefs` n'est pas
  exécuté afin de préserver les données terrain.
- Le build release R8 905 démarre et rend la carte en portrait/paysage. Encoche, gestes, navigation
  trois boutons (inset bas 126 px), IME (inset 991 px), Exploration, Préparer, Bibliothèque,
  Sortie/REC, Réglages et Guidance restent accessibles hors des zones système.
- Guidance démarre avec sa notification foreground et ses actions Pause/Arrêter, puis s'arrête
  proprement. Un `force-stop` restaure l'interface au relancement mais pas le service, comportement
  Android attendu après arrêt forcé : REC réel et reprise après mort normale restent à valider.

### Validation du correctif mémoire terrain

- `npm run check` et 1 664 tests Vitest sont verts ; le build web, le budget bundle et `cap:sync`
  sont également verts après le correctif.
- L'AAB release R8 doit être reconstruit et inspecté avec ce code source avant installation S23 :
  le téléchargement local de Gradle est bloqué par l'environnement d'exécution, pas par une erreur
  de compilation du projet.

## [5.86.0] - 2026-08-13 — prêt à partir et corridor hors ligne

### Ajouté

- **Readiness local en couches** : route, lumière et couverture hors ligne sont déterministes et
  immédiats ; les conditions réseau et l'appareil restent explicitement inconnus sans preuve.
- **Corridor mondial hors ligne** : téléchargement Free à 1 km jusqu'au LOD 14, rayon Pro
  0,5/1/2 km, progression, annulation, reprise et résultat partiel honnête.
- **Persistance sûre** : manifeste IndexedDB dédié, CacheStorage, remplacement Free atomique et
  nettoyage qui préserve les corridors partagés ainsi que les zones manuelles existantes.
- **Préflight réseau et stockage** : confirmation explicite sur données mobiles, avertissement de
  quota et fonctionnement local uniquement lorsqu'il n'y a pas de réseau.

### Corrigé

- La précision affichée dans **Système & Données** est limitée à deux décimales, sans modifier la
  précision GPS conservée par le guidage.

### Validation et publication

- `npm run check`, 1 659 tests Vitest, build, budget PWA, audit i18n et `cap:sync` sont verts.
- E2E Chromium Prepared Routes : 6/6, dont téléchargement, manifeste, CacheStorage, rechargement
  et couverture à 100 % avec réseau externe bloqué.
- Validation terrain communiquée par le propriétaire : corridor Norvège, fermeture complète,
  relance hors connexion, bibliothèque et suivi hors ligne jusqu'au LOD 14.
- L'AAB `versionCode 904` a été importé dans Google Play et ce code ne doit pas être réutilisé.

## [5.85.1] - 2026-08-13 — optimisation terrain, validation en cours

### Performance

- La boussole suit désormais les frames utiles de la carte et ne réveille plus seule le GPU
  pendant le deep sleep.
- Le cache LRU libère les textures remplacées. Le préchargement LOD utilise les clés de la source
  active, traverse réellement la file, reste non épinglé et se déduplique ; le zoom sortant ne
  prend plus le chemin de fondu du zoom entrant.
- Le mesh REC live est borné à 2 500 points et les longues traces sont reconstruites au plus toutes
  les 5 s. La persistance Preferences est débouncée à 15 s avec flush background/STOP ; la trace
  complète reste la source d'export et de récupération.
- Les statistiques REC cachées, le polling Free de l'inclinomètre, l'intervalle stockage et le
  timer permanent de focus recherche ne consomment plus de CPU sans effet visible.
- Le matcher TS/Java limite la projection à la fenêtre de continuité et retombe sur le scan complet
  lorsque nécessaire. Les ticks Android inchangés n'écrivent plus Room et ne diffusent plus de
  snapshot ; les positions acceptées sont persistées au plus toutes les 10 s.

### Démarrage et bundle

- Une seule météo initiale et une seule lecture de session native ; `gpxparser` est chargé seulement
  à la sauvegarde REC, les packs sont prêts avant le terrain et les feuilles secondaires démarrent
  après le chemin critique WebGL.

### Version et validation

- Version source `5.85.1` figée au commit local `b30a1c1`, sans release ni attribution Play. Son
  code de travail provisoire a été repris par la release GitHub v5.86.0, toujours sans upload Play.
- Check, 1 607 tests Vitest, build, budget bundle 2,27 MiB, i18n et synchronisation Capacitor sont
  verts. E2E Chromium est bloqué par `spawn EPERM` sur l'hôte et Gradle par l'absence de JDK ; les
  mesures A53/S23 restent ouvertes. Aucun tag, déploiement ou publication ne fait partie du worktree.

## [5.85.0] - 2026-08-13 — pré-release GitHub interne, gates terrain ouvertes

### Ajouté

- **Guidage natif Android** : port Java pur du matcher et de la machine d'état v5.84 dans le
  service `:tracking`, avec `GuidanceSnapshot` partagé, alerte hors-route/arrivée et reprise
  `recovered` après destruction de la WebView ou du processus principal.
- **Session terrain unifiée** : modes `recording`, `guidance`, `both`, source FusedLocation unique,
  WakeLock/notification uniques et actions pause/reprise/arrêts REC/Guidance indépendantes.
- **Room v2 additive** : copie validée de la route active et état du matcher persistés, migration
  v1→v2, schéma exporté, CRUD/reprise/suppression/corruption couverts par instrumentation.
- **Parité v5.84** : golden produit par le moteur TypeScript non réécrit ; neuf fixtures comparées
  côté JUnit à 0,02 m/0,02°, avec égalité stricte des états, événements et acceptations.
- **Bridge protégé par flag** : `nativeGuidance` reste désactivé par défaut et distinct des
  entitlements ; le chemin TypeScript v5.84 reste inchangé hors Android/flag.
- Documentation architecture/seuils/récupération et protocole terrain A53/S23 complet.

### Robustesse

- GPS coupé, mode avion, stale/accuracy/sauts, permission retirée, route absente/corrompue et
  stockage plein échouent de manière contrôlée sans transformer Guidance en seconde écriture REC.
- Notification foreground persistante et actions sûres ; swipe-away/écran éteint/processus
  principal tué sont architecturés pour la reprise Room, avec preuve physique encore requise.
- **Rotation Android** : le redimensionnement portrait/paysage réarme explicitement le rendu
  WebGL, évitant une carte noire jusqu'au premier geste tactile.
- **Reprise WebView Android** : une session Guidance récupérée recrée désormais le calque de la
  route sauvegardée ; carte et Profil restent disponibles en même temps que REC.
- **Géométrie exacte après reprise** : la restauration partage maintenant le même chemin protégé
  que l'ouverture d'une PreparedRoute et annule le recalcul réactif A/B. Une route de 0,9 km ne
  peut plus être remplacée après relance par un nouveau détour calculé entre les mêmes jalons.
- **Points de préparation sûrs** : en mode Préparer, un toucher court sert seulement à manipuler
  la carte. L'appui long historique reste inchangé pour ajouter un waypoint.
- **Commandes terrain** : le rail droit, dont le bouton de position, reste accessible lorsque le
  reste de l'interface s'efface après inactivité.
- **Direction de position** : une petite flèche rouge bordée de blanc complète le point GPS. Elle
  utilise le cap de déplacement GPS dès 0,55 m/s et l'orientation du téléphone à faible vitesse ;
  elle reste masquée lorsqu'aucun cap fiable n'est disponible.

### Portée et gates

- Version source `5.85.0`, Android `versionName 5.85.0` / `versionCode 903`. La pré-release GitHub
  interne `v5.85.0` inclut l'AAB signé de CI ; aucun téléversement Play Console n'est effectué et
  le code `903` reste provisoire pour Play tant que son maximum n'a pas été revérifié.
- L'instrumentation du Galaxy S23/API 36 est verte. Une sortie exploratoire S23 Guidance+REC de
  8,13 km / 2 h 07 a démontré la continuité foreground et la reprise après plusieurs destructions
  de WebView, mais elle a aussi révélé le recalcul de route corrigé ci-dessus. Les validations
  API 24/33, le retest du correctif, l'A53 et les séries comparatives restent rouges ; la
  pré-release ne levait pas encore ces gates. Cette photographie historique a ensuite été clôturée
  par le propriétaire du projet le 2026-08-13 avant l'ouverture de v5.85.1.

### Validation automatisée

- `npm run check`, 1 599 tests Vitest, build, budget bundle (2,26 MiB), audit i18n et
  `npm run cap:sync` réussis. Les 6 smoke Chromium réussissent avec le runner officiel.
- JUnit : 4 tests matcher/machine d'état/parité (9 fixtures, 30 positions) et 1 test de contrat
  bridge réussis. Le test Android généré `ExampleUnitTest` n'est pas compté comme couverture.
- Gradle `test lint assembleDebug app:assembleDebugAndroidTest` réussi ; lint à 0 erreur et
  2 avertissements historiques de ressources inutilisées. Sur Galaxy S23 `SM-S911B` Android 16 /
  API 36, `app:connectedDebugAndroidTest` réussit : 3 tests Room (CRUD, migration v1→v2,
  corruption), 1 test `:tracking` (notification, pause/reprise et arrêt REC indépendant) et
  l'exemple Capacitor réaligné sur l'applicationId. Cet exemple ne compte pas comme couverture.

## [5.84.0] - 2026-08-11 — jalon interne/fermé clôturé

### Ajouté

- **GuidanceEngine TypeScript pur** : projection sur polyligne, continuité robuste aux boucles,
  allers-retours, lacets et croisements, progression monotone, distance/ETA restantes,
  cross-track, bearing et look-ahead.
- **États et alertes foreground** : `idle`, `acquiring`, `onRoute`, `offRoute`, `recovered`,
  `arrived`, `paused`, avec précision/fraîcheur GPS, hystérésis 20 s/10 s et cooldown 120 s.
- **GuidancePlanV1 séparé** : migration IndexedDB additive v2→v3, empreinte de géométrie,
  instructions ORS/OSRM, waypoints GPX nommés proches et changements de direction dérivés
  explicitement approximatifs.
- **Interface terrain à une main** : prochaine indication, distance, ETA, progression, écart,
  qualité GPS, recentrage, pause/reprise, arrêt et REC indépendant, avec alertes visuelles et
  haptiques. Le release flag `guidanceForeground` reste distinct de Free/Pro.
- **Fixtures et tests déterministes** : droite, boucle, aller-retour, épingles proches,
  croisement, bruit, saut GPS, retour sur route et arrivée, plus E2E démarrer/pause/reprendre/
  arriver/stop et guidance-only/recording-only/both.

### Corrigé

- **Retour terrain Galaxy S23** : rotation du suivi avec hystérésis 12°/5° contre le bruit du
  compas, repositionnement réellement rendu après dépliage/réduction du panneau et flèche de
  direction (suite de la trace ou retour direct hors-trace).
- **Indications localisées** : ORS reçoit maintenant la langue active ; les plans ORS déjà
  sauvegardés affichent au minimum l'action canonique traduite au lieu de conserver une phrase
  anglaise.
- **STOP REC depuis le guidage** : arrêt central identique à Sortie, neutralisation de la course
  entre STOP et la dernière mise à jour de statistiques Android, et suppression explicite de la
  notification native résiduelle.
- **Carte noire ou figée Android** : réarmement de la boucle WebGL au retour au premier plan,
  invalidation explicite après changement de panneau et watchdog de rendu de 3 secondes.
- **Caméra de suivi stable** : démarrer ou déplier le panneau n'active plus le recentrage
  permanent. Le bouton Recentrer reste l'action explicite de suivi caméra et son décalage vers
  le tiers supérieur utilise un axe d'orbite stable, sans boucle d'oscillation.
- **Panneau lisible sur mobile** : le chrome Préparer est retiré de l'affichage pendant la
  session sans perdre le brouillon, le panneau compact réserve un rail aux quatre commandes
  cartographiques et le profil devient une vue exclusive avec un bandeau de guidage essentiel.
- **Interactions du profil** : les boutons placés dans sa poignée ne déclenchent plus en même
  temps un déplacement ou un geste de fermeture ; la croix reste fiable sur petit écran.
- **Nettoyage Préparer et Bibliothèque** : Effacer restaure immédiatement l'instruction de départ
  sans anciennes statistiques ; les états vides/erreur marqués `hidden` ne laissent plus de
  liseré pointillé. Le raccourci explicite « Sauvegarder et suivre » documente la persistance
  nécessaire avant le démarrage du moteur.

### Portée

- Jalon interne/fermé publié comme pré-release GitHub, sans déploiement Play ni promesse publique
  de guidage complet. Aucun guidage écran éteint, notification,
  persistance native de session/route, survie après kill/swipe-away, voix ou recalcul réseau.
- Version source `5.84.0` et Android `versionName 5.84.0` / `versionCode 902` ; validation
  Galaxy S23 acceptée pour le périmètre foreground. L'AAB signé est attaché à la release GitHub ;
  il n'est pas téléversé sur Play Console.

### Validation automatisée

- `npm run check`, 1 577 tests Vitest, builds web/Capacitor, budget bundle (2,25 MiB), audit
  i18n, 6 smoke E2E et 8 E2E Guidance/PreparedRoute/Préparer ciblés réussis.
- `cap:sync` sans diff versionné inattendu ; Gradle `test lint assembleDebug` réussi, lint Android
  à 0 erreur (2 avertissements historiques de ressources inutilisées).

### Corrigé

- **Suppression de compte (RGPD) fonctionnelle sur iOS** : `window.confirm()` retourne toujours
  `false` sur WebKit/iOS sans afficher de dialog, rendant la suppression de compte impossible.
  Remplacement par une modale HTML custom accessible (`confirmDialog`), utilisée aussi pour la
  suppression de routes préparées et la conversion des routes legacy dans la Bibliothèque.
- **Bouton timeline de nouveau visible sur iPhone 12/13/14 (390 px)** : la media query responsive
  passait de `max-width: 390px` à `max-width: 389px` pour ne plus masquer le bouton sur les
  appareils de 390 px exactement.
- **Robustesse au premier lancement** : si la scène 3D ne devient jamais prête (WebGL indisponible,
  ex. environnement headless), le disclaimer de sécurité et l'onboarding s'affichent quand même.
- **Fixes CI quotidienne** :
    - `npm audit` : override `nanoid ^3.3.17` (CVE high, version montée en 3.3.18).
    - E2E `search` : le Service Worker PWA interceptait le géocodage MapTiler avant les mocks
      Playwright ; les tests désactivent désormais les service workers.
    - E2E `expertsheets`/`settings` : en CI headless, le GPU logiciel (SwiftShader) faisait
      détecter le preset `eco` qui masquait la timeline et les réglages rendus ; en mode test,
      le preset est forcé sur `balanced`.
    - E2E `prepared-routes` : la détection de la langue système basculait l'UI en anglais alors
      que la suite attend du français ; en mode test, la langue est forcée sur `fr`.

### Validation

- `npm run check` (tsc + prettier + eslint) et la suite unitaire complète (1551 tests) passent.
- Suite E2E complète sur les 3 navigateurs (Chromium, Firefox, Mobile Safari) : 55 tests passés,
  0 échec, 8 skipped (tests `@smoke` exclus du run complet), identique au contrat CI attendu.

## [5.83.3] - 2026-08-10

### Corrigé

- La langue par défaut de l'app passe au **français → anglais** : au premier démarrage sans
  langue système détectable, l'interface s'affiche désormais en anglais (`en`) au lieu du français.
  La chaîne de repli de traduction (`t()`) utilise aussi `en` comme référence, et le défaut
  d'état (`state.lang`) est `en`. La langue du système reste prioritaire quand elle est prise
  en charge (`fr`/`de`/`it`/`en`).

### Validation

- `npm run check` et la suite unitaire complète (1551 tests) passent.
- Tests ajustés pour le nouveau défaut anglais ; les tests de libellés français ciblés
  (`TopStatusBar`, `sun`) posent explicitement la locale `fr`.

## [5.83.2] - 2026-08-10

### Ajouté

- Au premier démarrage (aucun réglage sauvegardé), l'app détecte la langue du système
  (`navigator.languages` / `navigator.language`) et bascule sur `fr`, `de`, `it` ou `en`
  si disponible, avec repli sur `fr`. Les préférences déjà sauvegardées restent prioritaires.

### Validation

- `npm run check` et la suite unitaire complète (1551 tests) passent.
- Nouvelles couvertures : `detectSystemLocale` (mapping, non-support, absence de navigator)
  et sélection de langue au premier démarrage vs. lancements suivants.

## [5.83.1] - 2026-08-10

### Corrigé

- Le résumé Préparer sur téléphone sépare désormais le contexte du tracé et ses statistiques :
  distance, D+, D− et durée restent lisibles, même avec un nom long.
- Un second clic sur Préparer masque temporairement ce résumé et le bandeau d'actions pour
  libérer la carte, sans quitter le mode de pose ni altérer le brouillon ; le clic suivant les
  restaure.
- Les statistiques résiduelles d'un ancien itinéraire ne sont plus montrées au démarrage d'un
  nouveau brouillon vide ou à un seul point.

### Validation

- `npm run check`, les tests ciblés Préparer/navigation, build Capacitor et `cap:sync` passent.
- Validation manuelle Galaxy S23 effectuée : résumé portrait et basculement de visibilité validés.

## [5.83.0] - 2026-08-09

### État

- Release GitHub `v5.83.0` clôturée et publiée le 2026-08-09.
- Version source `5.83.0` et Android `versionName 5.83.0` / `versionCode 898` ; la vérification
  du maximum Play Console avant un éventuel téléversement reste une action manuelle distincte.

### Ajouté

- `PreparedRouteV1` local sans état cloud, `RouteRepository` IndexedDB injecté et migrations
  additives v1→v2 avec index `updatedAt`, `favorite` et `name`.
- Atelier A/B accessible, métadonnées de départ/allure, sauvegarde, réouverture hors réseau,
  duplication, favori, suppression et undo/redo des waypoints.
- Difficulté ORS SAC avec couverture, résultat inconnu explicite pour données partielles/absentes
  ou OSRM, effort physique séparé, ETA et marge avant coucher du soleil.
- Registre de release flags distinct des entitlements Free/Pro, traductions FR/EN/DE/IT et tests
  `fake-indexeddb` plus scénarios Chromium sur la vraie IndexedDB.

### Compatibilité

- Historique GPX `localStorage` (cinq entrées), traces REC, imports GPX complets, IDs et adaptateurs
  v5.82 conservés. Toute conversion d'une géométrie legacy simplifiée reste explicite,
  `legacy-conversion` et `guidanceQuality: approximate`.
- Sortie et Bibliothèque utilisent toujours le même `TrackSheet`, avec des contenus fonctionnels
  distincts. Aucun guidage, corridor, compte, Supabase ou synchronisation n'est ajouté.

### Validation automatisée finale

- `npm run check`, la suite unitaire complète, build Capacitor, budget PWA 2,20 MiB
  et audit FR/EN/DE/IT passent.
- Chromium réel : 4/4 scénarios Prepared Routes/IndexedDB/legacy/GPX boucle et 6/6 smoke passent.
- `cap:sync` ne crée aucun diff suivi inattendu ; tests Android, lint et APK debug passent
  (`BUILD SUCCESSFUL`, 430 tâches). La validation fonctionnelle Galaxy S23 est terminée.

### Corrigé après validation terrain Galaxy S23

- Séparation explicite des trois rôles : route en préparation, trace consultée pour carte/profil
  et REC indépendant. Une simple sélection ne remplace plus le brouillon.
- Le bandeau Préparer nomme maintenant sa source et sa route ; ses kilomètres et dénivelés ne
  peuvent plus être confondus avec ceux d’un autre GPX consulté dans Profil/Pente.
- Action « Préparer cette trace GPX » et protection Sauvegarder / Remplacer / Annuler avant tout
  remplacement d’un brouillon modifié ou ouverture d’une autre route.
- Compteur de traces affichées, nom de la trace consultée, Masquer les autres / Tout masquer et
  contrôle de visibilité ajouté aussi aux routes manuelles, sans effet sur le REC.
- Pendant REC, Sortie identifie explicitement les statistiques d’enregistrement ; la consultation
  d’une référence reste possible sans mélanger les mesures.
- Réouverture fiable d'une route préparée après import ou suppression d'un GPX : les calculs
  différés obsolètes sont annulés et la géométrie, le profil et le panneau actif restent alignés.
- Ouverture d'une route préparée avec le même cadrage automatique que les traces récentes.
- Conservation du choix Boucle dans `PreparedRouteV1`, avec compatibilité additive pour les
  premières entrées v5.83 qui ne possédaient pas encore ce champ.
- Un GPX ouvert dans Préparer devient un brouillon explicite portant son propre nom et ses
  extrémités ; les champs A/B affichent un nom connu ou, à défaut, les coordonnées.
- L'état « difficulté technique inconnue » n'affiche plus un pourcentage trompeur ; effort,
  ETA et marge avant la nuit restent disponibles.
- Largeur mobile de la Bibliothèque contrainte à l'écran et textes dynamiques du profil,
  de Préparer, du compte et des Packs Pays réactualisés lors d'un changement de langue.
- Cartes, champs et actions internes de la Bibliothèque contraints aux bords du panneau mobile.
- `MainActivity` utilise directement le thème Android d'exécution depuis le manifeste afin que
  les sélecteurs, calendriers et confirmations natifs ne réutilisent jamais `Theme.SplashScreen`.
- En Free, un nouvel import remplace uniquement l'ancien calque GPX chargé, sans supprimer son
  historique local ; le nouveau tracé devient immédiatement actif et visible.
- Identité du GPX brouillon suivie explicitement : un nouvel import remplace les anciennes
  métadonnées et ses extrémités A/B ne recalculent jamais silencieusement sa géométrie complète.
- Validation S23 de l'APK corrigée : menus natifs compacts, import GPX visible sans sauvegarde,
  nom/statistiques immédiats et réouverture avec fly d'une route préparée après le GPX actif.
- Les GPX en boucle conservent leur géométrie complète et exposent désormais quatre jalons
  utiles (départ, deux passages intermédiaires, arrivée au départ), au lieu de deux extrémités
  superposées qui donnaient l'impression d'un point unique.
- Le profil est rouvert explicitement après fermeture de la Bibliothèque lors de l'ouverture
  d'une route préparée ; les nouveaux boutons reprennent les surfaces, bordures, couleurs,
  focus et états tactiles du reste de l'application.
- Les imports d'un même GPX ne créent plus plusieurs entrées identiques dans l'historique local ;
  les traces REC restent volontairement distinctes et la suppression depuis Sortie décharge
  seulement le calque, tandis que la suppression depuis Bibliothèque efface l'historique.

## [5.82.0] - 2026-08-08

### État

- Fondations UX finalisées dans le worktree ; Play Console vérifiée le 2026-08-09 : le maximum
  enregistré est `896`, donc le `versionCode 897` est validé pour v5.82.0.
- `npm run check`, 1 491 tests unitaires, build PWA, budget bundle, audit i18n et les six
  smoke Chromium repassent au vert le 2026-08-09 ; le bundle Android signé est généré.
- Le scénario débutant Planifier passe isolément ; la synchronisation Capacitor, les tests,
  le lint et l'APK Android debug passent également.
- Validation terrain Galaxy S23 clôturée le 2026-08-09 sans anomalie bloquante signalée.
  L'observation Sortie/Bibliothèque est une transition UX P2 documentée pour v5.83. Le tag
  `v5.82.0` et la release GitHub publique avec AAB signé ont été vérifiés le 2026-08-09 ; la
  release est clôturée et publiée.

### Ajouté

- **Mode Planifier explicite** : un tap terrain ajoute un waypoint uniquement dans ce mode ; l'appui long hors mode reste le raccourci expert, annoncé une seule fois sans bloquer.
- **Navigation par intention** : Explorer, Préparer, Sortie et Bibliothèque sur mobile ; mêmes fonctions dans un atelier latéral à partir de 900 px. Les hooks `data-tab`/IDs historiques restent compatibles.
- **Recherche contextualisée** : classement par nom, pays et distance à la vue ; résultats enrichis avec type, région, pays, altitude et distance.
- **Réglages structurés** : navigation Essentiels/Randonnée avancée/Laboratoire développeur, compte/RGPD et catégories extraits de `SettingsSheet`.

### Modifié

- **Onboarding** réduit à trois écrans cohérents avec Explorer/Planifier/Importer, avec dialogue accessible, piège de focus, Échap et mouvement réduit.
- **Interface grand public** : termes techniques remplacés par des libellés randonnée ; contrôles critiques convertis en boutons sémantiques et cibles tactiles portées à 48 px.
- **Promesses de précision** : fiche Store, landing, SOS, GPS et solaire décrivent des estimations et les limites des données/appareils.

### Corrigé

- **Démarrage E2E Vite 8** : Playwright valide désormais un build servi par `vite preview` ;
  les erreurs console, navigation et réseau restent collectées en cas d'échec.
- **PWA multi-page** : le fallback SPA Workbox est désactivé afin qu'un rechargement de
  `app.html` ne redirige plus vers la landing page.
- **Recherche réelle** : filtres, états vide/chargement/erreur et libellés localisés sont
  correctement hydratés lorsque `#search` est lui-même la racine du composant.
- **Responsive et accessibilité** : la barre de route reste centrée lorsque le panneau desktop
  est ouvert ; les libellés ARIA statiques et les distances traduites sont appliqués même si la
  locale active ne change pas.
- **Bibliothèque honnête** : elle annonce les GPX importés et sorties enregistrées récentes, et
  précise que les itinéraires manuels ne sont pas encore sauvegardés.

### Portée

- Aucun modèle `PreparedRoute`, compte/synchronisation ou guidage n'est inclus.

## [5.81.4] - 2026-08-02

### Fixed

- **Conformité RGPD et smoke E2E** : la section Compte reste visible lorsqu'aucune session n'est ouverte, tout en gardant masqués les boutons invité, connexion Google et liaison Google indisponibles.
- **Protection de non-régression** : le smoke test Chromium vérifie désormais à la fois la visibilité de la section Compte et l'absence des contrôles Google/invité.

### Validation

- CI/CD complète validée : qualité, audit i18n, 1 473 tests unitaires, build PWA, budget bundle et smoke E2E Chromium.

## [5.81.3] - 2026-08-02

### Changed

- **Parcours d'authentification suspendus** : la carte « Mode Invité / Continuer avec Google » et la liaison Google sont masquées tant que le retour OAuth mobile n'est pas fiable. Les comptes déjà connectés gardent les actions de déconnexion et de suppression.
- **Achat invité Web suspendu** : la modale d'achat invité ne s'ouvre plus ; les achats Android natifs ne sont pas affectés.

### Validation

- Contrôles TypeScript, Prettier et ESLint, ainsi que les 1 473 tests, passent.

## [5.81.2] - 2026-08-02

### Changed

- **Démarrage de la carte accéléré** : l'overlay est retiré dès la première tuile 3D construite, tandis que le chargement restant continue via la barre fine.
- **RevenueCat réellement différé** : le SDK d'achat web (~210 Kio gzip) n'est plus préchargé avant la carte ; les règles PWA et le budget de bundle suivent ce chunk dynamique.

### Fixed

- **Travail de démarrage inutile supprimé** : double parcours du stockage des packs supprimé, nettoyage des anciens caches déplacé en arrière-plan et requêtes simultanées vers le Gist de configuration mutualisées.

### Validation

- Mesure production sans cache : affichage de la carte ~4,69 s → ~3,72 s sur la machine de référence (~21 %).
- 1 473 tests passent, avec contrôles TypeScript, Prettier, ESLint et budget bundle/PWA.

## [5.81.1] - 2026-06-21

### Fixed

- **S23 classé Ultra au lieu de Performance** : le seuil 'ultra' passe de 92 à 95. Le S23 (Adreno 740) plafonne à ~94pts même en pic CPU, donc reste en `performance`. Desktop RTX/RX reste à ~100pts → `ultra`. Le tier cap précédent a été retiré : un GPU inconnu mais puissant doit être correctement classé par le benchmark.

## [5.81.0] - 2026-06-21

### Fixed

- **Benchmark GPU sous-évalué sur A53 (Mali-G68)** : le multiplicateur GPU `×4.0` dans `runBenchmark()` laissait le raw~4 frames/300ms à 16pts normalisés → totalScore 25 (< seuil `balanced`=30). Passage à `×6.0` : GPU→24pts, total→31, `balanced` restitué.
- **Double démarrage après install/màj** : le `onNeedRefresh` du Service Worker faisait `window.location.reload()` dès qu'un nouveau SW était détecté. Le version check + réinscription déclenchait un faux `onNeedRefresh` pendant le lancement. Ajout d'un cooldown de 5s — le reload ne peut plus survenir dans les 5 premières secondes.
- **CSS animation safety net** : `@keyframes loading-overlay-auto-hide` force la disparition de l'overlay après 20s, indépendamment de JavaScript.
- **Nettoyage DOM `hideOverlay()`** : suppression explicite de la classe `visible` et de l'animation CSS.

### Changed

- **Parallélisation du démarrage** : `resolveMapTilerKey()` (fetch Gist), `initCacheLayer()` (import + IndexedDB) et `initSecondaryUI()` (11 imports de sheets) sont maintenant lancés en parallèle du setup UI et de l'initialisation WebGL. La clé `.env` est posée immédiatement en fallback. Gain TTI : ~500ms-3s.

## [5.80.0] - 2026-06-20

### Fixed

- **Benchmark GPU sous-évalué sur r184** : le per-frame overhead de Three.js r184 (NodeMaterial compatibility layer, textureUnits save/restore) réduisait le nombre de frames en 300ms. Facteur normalisé de `×2.0` → `×4.0` pour que le A53 retrouve `balanced` au lieu de `eco`.

## [5.79.0] - 2026-06-20

### Changed

- **Three.js 0.160.1 → 0.184.0** (24 versions) : upgrade complet du renderer WebGL. Plan détaillé dans `docs/plans/UPGRADE_THREEJS_184.md`.
- **`@types/three`** : 0.160.0 → 0.184.0 (synchronisé).
- **Breaking changes gérés** : aucun impact sur SunTrail malgré 13 changements cassants audités (shaders, shadow maps, materials, textures, Sky, Clock, etc.).
- **Ombres r184** : `PCFSoftShadowMap` → `PCFShadowMap` + normalBias ajusté pour le nouveau backend.
- **suncalc 1.9.0 → 2.0.0** : couche de compat `src/modules/suncalcCompat.ts` (auto-détection v1/v2, deg→rad, nord→sud).
- **TypeScript 5.9.3 → 6.0.3** : `types:["node"]` dans tsconfig + déclarations globales.
- **@mapbox/vector-tile 2.0.4 → 3.0.0** + **pbf 4.0.1 → 5.1.0** : `Pbf` → `PbfReader` dans 3 fichiers.
- **@revenuecat/purchases-capacitor 12.3.0 → 13.2.0** : rétrocompatible (aucun changement de code).

### Fixed

- **Ombre plaine (shadow bias r184)** : normalBias réduit de 0.02/0.01 → 0.005 pour le nouvel algorithme PCF.
- **Soleil cassé post-upgrade suncalc v2** : cache Vite stale servait v1.9, la couche compat double-convertissait. Auto-détection v1/v2 ajoutée.

### Upgrade paliers (Three.js)

- Palier 1 : 0.160 → 0.165 ✅ Build, TypeScript, 1459 tests
- Palier 2 : 0.165 → 0.170 ✅ Build, TypeScript, 1459 tests
- Palier 3 : 0.170 → 0.175 ✅ Build, TypeScript, 1459 tests
- Palier 4 : 0.175 → 0.180 ✅ Build, TypeScript, 1459 tests
- Palier 5 : 0.180 → 0.184 ✅ Build, TypeScript, 1459 tests

### Roadmap

- **v6.5** : WebGPU expérimental (opt-in debug, toggle Paramètres Avancés)
- **v7.0** : WebGPU production (TSL, WebGPU-first, fallback WebGL)

## [5.78.9] - 2026-06-19

### Fixed

- **Double décrément `loadingCount` sur timeout (`tileQueue.ts`)** : Le callback `setTimeout` décrémentait `loadingCount` sans annuler la promesse sous-jacente. Quand celle-ci finissait par se résoudre, le `.finally()` décrémentait une seconde fois, faussant le compteur. Ajout de `cancelTileLoad(activeTaskId)` avant le retry.
- **Shader stale sur changement de preset (`performance.ts`)** : `materialPool.disposeAll()` n'était jamais appelée lors d'un changement de preset. Les nouvelles tuiles réutilisaient des matériaux pré-compilés avec les macros d'ancien tier, causant un décalage rendu/lumière. Ajout des appels dans `applyPreset()` et `applyCustomSettings()`.

### Tests

- **`tileQueue.test.ts`** : +1 test — vérifie que `cancelTileLoad` est appelée quand le timeout 30s expire
- **`performance.test.ts`** : +2 tests — vérifie que `materialPool.disposeAll()` est appelée par `applyPreset()` et `applyCustomSettings()`

- Tous les tests passent : **1459/1459** (126 files, 5 skip).
- Couverture : **58.25% lines**.

## [5.78.7] - 2026-06-19

### Tests

- **`SolarProbeSheet.test.ts`** : 1→8 tests — hydrate, close click/aria, aria-live content, simDate sub, DOM sections, dispose
- **`Tile.test.ts`** : +13 tests (nouveau) — constructor coords/status/retry/textures, isVisible, getBounds, dispose, startFadeOut guard
- **`TrackSheet.test.ts`** : 13→18 tests — close aria+click, stats DOM, empty state, dispose
- **`WeatherSheet.test.ts`** : 1→8 tests — hydrate, close, loading/unavailable/dashboard states, location display, dispose
- **`SearchSheet.test.ts`** : +14 tests (nouveau) — hydrate, close, ARIA input/results, filter chips, empty states, matchesFilter
- **`mobile.test.ts`** : +12 tests (nouveau) — back button (sheet/exit/history), appStateChange background/resume/sync/tracking
- **`WidgetsComponent.test.ts`** : +3 tests (nouveau) — hydrate, insert, dispose
- **`ConnectivitySheet.test.ts`** : +7 tests (nouveau) — hydrate, close, offline toggle on/off, aria-checked, clear cache, dispose
- **`SOSSheet.test.ts`** : +13 tests (nouveau) — hydrate, ARIA, copy/clipboard, resolveAndDisplay, SMS enable, error, dispose
- **`draggablePanel.test.ts`** : +13 tests (nouveau) — pointer state machine, dismiss threshold/velocity, hold timer, cleanup
- **`NavigationBar.test.ts`** : +12 tests (nouveau) — role=tablist, tab click open/close, aria-selected, setActiveTab, dispose
- **`LayersSheet.test.ts`** : +14 tests (nouveau) — layer selection, satellite Pro gate, trails/slopes toggles, LOD, aria
- **`compass.test.ts`** : 2→14 tests — null guards, animation lifecycle, cancel, render sans crash
- **`utils.test.ts`** : 2→16 tests — debounce args, throttle, fmtTime, fmtDuration, simplifyRDP
- **`buildings.integration.test.ts`** : 1→6 tests — guard clauses (SHOW_BUILDINGS, zoom, disposed, cached)
- **`hydrology.integration.test.ts`** : 1→7 tests — guard clauses, PBF null/vide
- **`poi.integration.test.ts`** : 1→6 tests — guard clauses, fetch 404
- **`tileQueue.test.ts`** : +14 tests (nouveau) — queue add/remove/clear, prioritizeNewZoom
- **`gpxTypes.test.ts`** : +19 tests (nouveau)
- **`iap.test.ts`** : +13 tests (nouveau)
- **`packCatalog.test.ts`** : +21 tests (nouveau)
- **`autoHide.test.ts`** : +9 tests (nouveau)
- **`SharedAPIKeyComponent.test.ts`** : +10 tests (nouveau)
- **`UpsellModal.test.ts`** : +9 tests (nouveau)
- **`SolarLockedItem.test.ts`** : +6 tests (nouveau)
- **`SolarTimeline.test.ts`** : +7 tests (nouveau)
- **`packTypes.test.ts`** : +4 tests (nouveau)
- **`storage.test.ts`** : +3 tests (nouveau)

- Tous les tests passent : **1435/1435** (125 files, 5 skip flaky).
- Couverture : **57.16% lines** (vs 50.3% avant audit), seuil 50% franchi.

## [5.78.2] - 2026-06-19

### Tests

- **`compass.test.ts`** : 2→14 tests — null camera/controls, animation lifecycle, dispose/render sans crash
- **`utils.test.ts`** : 2→16 tests — debounce args, throttle, fmtTime, fmtDuration, simplifyRDP
- **`buildings.integration.test.ts`** : 1→6 tests — guard clauses (SHOW_BUILDINGS=false, zoom<15, disposed, déjà caché)
- **`hydrology.integration.test.ts`** : 1→7 tests — SHOW_HYDROLOGY=false, zoom<14, disposed, déjà caché, PBF null/vide
- **`poi.integration.test.ts`** : 1→6 tests — SHOW_SIGNPOSTS=false, zoom<seuil, disposed, déjà caché, fetch 404
- **`tileQueue.test.ts`** : +14 tests (nouveau) — queueBuildMesh, add/remove/clear queues, prioritizeNewZoom, zoom parent préservé

- Tous les tests passent : **1315/1315** (116 files, 5 skip flaky).

## [5.78.1] - 2026-06-19

### Fixed

- **NaN altitude dans getElevation()** : `getElevation()` ignorait le cas `ele=NaN` (`NaN !== undefined` est true), retournant `NaN` au lieu de fallback vers `alt` ou `0`.
- **Accès Pro révoqué partiel** : `revokeProAccess()` ne réinitialisait pas `SHOW_BUILDINGS`, `SHOW_INCLINOMETER`, `SHOW_WEATHER_PRO` à `false`. Un utilisateur révoqué gardait les features Pro actives jusqu'au rechargement.
- **Code smell packCatalog.ts** : `checkForUpdates()` documentée comme immuable (le mutage du paramètre `packStates` est conservé car utilisé par l'appelant).

### Added

- **Coverage config** : Seuil 50% lignes via `@vitest/coverage-v8` activé dans `vite.config.ts`. Rapport HTML dans `./coverage/`.

### Tests

- **`gpxTypes.test.ts`** : 19 tests — getElevation (NaN guard, fallbacks), isValidGeoPoint (null/NaN/objets)
- **`iap.test.ts`** : 13 tests — showUpgradePrompt (labels), grantProAccess (idempotence), revokeProAccess (reset flags)
- **`packCatalog.test.ts`** : 21 tests — embedded catalog, findPackContaining (bbox+country), checkForUpdates, fetchCatalog (promise cache)
- **`autoHide.test.ts`** : 9 tests — init timer, reset, cleanup, idempotence, sheet guard, lastClicked guard
- **`SharedAPIKeyComponent.test.ts`** : 10 tests — hydrate, submit, trim, rejection <10 chars, state.MK sync
- **`UpsellModal.test.ts`** : 9 tests — 3s delay, Pro guard, 24h freq, test mode (webdriver/UA/IS_E2E)
- **`SolarLockedItem.test.ts`** : 6 tests — DOM structure, badge, onClick, showUpgradePrompt fallback
- **`SolarTimeline.test.ts`** : 7 tests — title, container, colors (sun/shadow/night), empty timeline
- **`packTypes.test.ts`** : 4 tests — PackStatus, PackMeta, PackState, PackCatalog interfaces
- **`storage.test.ts`** : 3 tests — unique keys, prefix convention, required keys

- Tous les tests passent : **1259/1259** (115 files, 5 skip flaky).
- Couverture : **51.7% lines** (+1.4% vs v5.78.0), seuil 50% configuré.

## [5.78.0] - 2026-06-19

## [5.77.0] - 2026-06-19

### Fixed

- **Sync REC bloquée (perf)** : `syncPoints()` re-nettoie désormais uniquement les nouveaux points avec contexte de bordure (2 derniers points), au lieu de re-traiter l'intégralité de `state.recordedPoints` via `cleanGPSTrack()` à chaque broadcast — évite la saturation du thread JS sur les longues randos.
- **Mutex `syncPoints()`** : ajout d'un verrou `_syncing` pour empêcher les exécutions concurrentes (race condition sur broadcasts fréquents ~1 Hz).
- **Normalisation de types** : `NativeGPSPoint→LocationPoint` avant stockage dans `state.recordedPoints` (filtrage des champs `id`/`accuracy`).
- **Temps aberrant notification** : `getElapsedTimeString()` protégé contre `mStartTime=0`, négatif ou futur — retourne `"0min"` au lieu d'afficher des heures absurdes (fixe le bug `2543659875h`).
- **`calculateTrackStats()`** : paramètre `skipCleaning=true` évite le re-calcul `cleanGPSTrack` complet toutes les 10s (utilisé par le interval notification).

### Changed

- **`geoStats.ts`** : `calculateTrackStats(points, threshold, skipCleaning)` — la déduplication par timestamp remplace `cleanGPSTrack` complet quand les points sont déjà nettoyés.

### Tests

- **`nativeGPSService.test.ts`** : +4 tests (lock concurrence, sync incrémental, normalisation types, gestion bordures).
- **`geoStats.test.ts`** : +3 tests (skipCleaning distance/déduplication/D+/D-).

- Tous les tests passent : 1157/1157 (105 files, 5 skip flaky).

## [5.76.0] - 2026-06-18

### Fixed

- **Race condition clé MapTiler/ORS** : le fast-path `.env` (quota exceeded) était appliqué avant le chargement du Gist de rotation :
    - `appInit.ts` : `await resolveMapTilerKey()` au lieu de `void` — plus de 403 avant le Gist.
    - `config.ts` : `resolveMapTilerKey()`/`resolveORSKey()` réinitialisent `isDisabled=false` et émettent `serviceDegraded:{disabled:false}` quand une clé valide est trouvée dans le pool Gist.
    - Résultat : l'icône réseau jaune ne s'affiche plus au démarrage, le 3D fonctionne immédiatement.

### Added

- **État DÉGRADÉ dans la carte Réseau** : le statut `#net-status` affiche désormais 3 états :
    - `ONLINE` (vert) → tout OK
    - `DÉGRADÉ` (jaune) → `isMapTilerDisabled` ou `isORSDisabled` actif
    - `OFFLINE` (rouge) → pas de réseau
- **Tests config.ts** : 2 tests pour la récupération de `isMapTilerDisabled` après chargement Gist.

### Changed

- **i18n** : clés `connectivity.status.degraded` ajoutées (fr/en).
- **CSS** : classe `.conn-status-degraded` avec `color: var(--warning)`.

- Tous les tests passent : 1148/1148 (105 files, 5 skip flaky).

## [5.75.0] - 2026-06-18

### Changed

- **Refactoring dette technique** : audit et corrections des doublons critiques :
    - `config.ts` : extraction générique `extractKeys()`, `fetchGistConfig()`, `pickRandomFromPool()`, `rotateServiceKey()` (élimine 80% du miroir MapTiler/ORS, -50 lignes).
    - `geo.ts` : `tilePixelToLatLon()` et `getFiveSamplePoints()` extraits, utilisés dans les 3 fonctions tile-in-country. `yNormToLat()` réutilisé dans `worldToLngLatTarget()`.
    - `packManager.ts` : `isTileInPackRegion()` utilise `tilePixelToLatLon()` de `geo.ts` au lieu de sa copie inline.
    - `scene.ts` : `computeEffectiveDistance()` et `computeTargetZoom()` extraits, utilisés dans `forceImmediateLODUpdate()`, `controls.end` et `throttledUpdate()`.
    - `appInit.ts` : `resetCoordsPillPosition()` et `screenToRaycaster()` extraits ; fonction vide `handleGlobalClick()` supprimée.

### Fixed

- **Fuites mémoire Three.js** : ajout de `disposeEnvironment()` dans `environment.ts` (dispose Sky, sunLight, ambientLight) + cleanup camera, controls, stats DOM dans `disposeScene()`.
- **403 MapTiler incohérent** : `tileLoader.ts:fetchWithCache()` appelle désormais `rotateMapTilerKey()` avant de désactiver le service (aligné avec le worker path).
- **403 gaps sites** : `peaks.ts`, `poi.ts`, `landcover.ts` appellent désormais `rotateMapTilerKey()` sur 403/429 au lieu du `return null` silencieux.
- **Flood « All keys banned »** : `config.ts:rotateServiceKey()` ne retraite pas une clé déjà bannie sans alternative, et n'affiche le message qu'une seule fois (reset au cooldown 2min).
- **Catch muet** : `fetchWithCache()` outer catch log désormais un `console.warn` au lieu de `return null` silencieux.
- **Icône « Mode Dégradé »** : `TopStatusBar` affiche une icône réseau orange quand un service tiers (MapTiler/ORS) est indisponible, via `eventBus:serviceDegraded`.

### Changed (UI)

- **Templates weather.html + solar-probe.html** : sections PRO/free/stats/forecast déplacées dans les templates (55% de createElement en moins dans `makeStat`/`addStat`).

- Tous les tests passent : 1147/1147 (105 files).

## [5.74.0] - 2026-06-13

### Added

- **Tests P0** : `initCacheLayer`, `resetTileLoaderState`, `hasInstalledPackForCountry`, `getMinPackZoom`, `inPackZone` data-driven (+20 tests).
- **Offline cache retention test** : vérifie que les tuiles offline survivent à l'éviction du cache normal (+3 tests).
- **WeatherSheet** : `computeTemperatureChartData()` et `getComfortCategory()` extraites dans `weatherUtils.ts` (+12 tests).
- **SolarProbeSheet** : `findStrongExposureSegments()` extrait dans `solarRoute.ts` (+9 tests).
- **Tests UI** : UpgradeSheet (+4 tests) et PacksSheet (+3 tests).
- **i18n** : clé `terrain.toast.noRelief3D` ajoutée (fr/en/de/it).

### Changed

- **Refactoring** : `packCatalog.ts` extrait de `packManager.ts` (770→629 lignes). Le catalogue est désormais un module séparé, testable.
- **packManager.ts** : `getMinPackZoom()` et `hasInstalledPackForCountry()` délégués à la logique de pack.

### Fixed

- **Pack couleur LOD 8-10** : OpenTopoMap était remplacé par la source HD du pack (IGN France) dès LOD 8 au lieu de LOD 11. Le pack couleur suit maintenant la même règle que `getColorUrl()` : OpenTopoMap mondial jusqu'à LOD 10 inclus, pack couleur à partir de LOD 11.
- **npm audit** : 9 vulnérabilités corrigées → 0. `uuid` ajouté aux `overrides` dans `package.json`.

## [5.73.0] - 2026-06-13

### Added

- **Pack Autriche v2 multi-source** : OpenTopoMap LOD 8-11 + basemap.at HD LOD 12-14 dans le même PMTiles.
- **Filtre polygone assoupli** : 2/5 points au lieu de 3/5 pour combler les trous frontaliers aux LOD 10-11.
- **`packManager.hasInstalledPackForCountry()`** : détection data-driven des packs pays (plus de CH/FR codé en dur).

### Changed

- **`tileLoader.ts`** : `inPackZone` data-driven via `hasInstalledPackForCountry()` au lieu de `(inCH||inFR)`.
- **`tileLoader.ts`** : seuil pack abaissé à `getMinPackZoom()` (LOD 8) au lieu de 12.
- **`appInit.ts`** : `initCacheLayer()` appelé AVANT `loadTerrain()` pour éviter la race condition cache.
- **AT `tileSources.ts`** : `minZoom` 10 → 12 (OpenTopoMap LOD 5-11, HD LOD 12+).

### Fixed

- **Race condition cache** : les caches étaient null au premier `loadTerrain()` → 100% réseau.
- **Pack Autriche ignoré** : `inPackZone` ne permettait que CH/FR, AT était exclu.
- **Trous LOD 10-11** : filtrage polygone trop strict (3/5) pour les tuiles frontalières, passé à 2/5.
- **`tileLoader.blocking.test.ts`** : mock packManager incomplet.

## [5.72.0] - 2026-06-09

### Added

- **Pack Autriche v1** (980 Mo) : basemap.at, uploadé sur R2, catalog v4, locales.
- **Timeout 30s** sur `tile.load()` : empêche le blocage infini si une tuile ne répond pas.

### Fixed

- **Drapeau pack** : PacksSheet affiche maintenant le bon drapeau via `countryCodeToFlag()`.
- **Filtrage Autriche** : Natural Earth AT supporté, build script source `basemap_at` ajouté.

## [5.71.0] - 2026-06-09

### Changed

- **Build script v6** : cache source `.raw` (re-encodage sans re-download), elevation lossy WebP Q40.
- **Pack Suisse v3** : 664 Mo (down from 716 Mo v2), uploadé sur R2.
- **Catalog.json** : version 3 déployée sur CDN, embedded catalog synchronisé.
- **TileLoader mock** : fix type `Request[]` pour passer `tsc --noEmit`.

### Fixed

- **Build polygon filter** : Natural Earth seul (conservateur), plus de duplication OSM+NE.
- **ESLint** : `no-useless-assignment` dans ConnectivitySheet, `prefer-const` dans tileLoader.

## [5.70.0] - 2026-06-09

### Added

- **Badge LOD cliquable** : clic sur `(#top-pill-lod)` ouvre PacksSheet si pack disponible sur la zone, sinon LayersSheet.
- **Indicateur visuel pack** : badge affiche 📦 (disponible) ou ✓ vert (installé) devant le nom de la source.
- **PackHighlight event** : `packHighlight: { packId }` → scroll + surlignage du pack dans PacksSheet.
- **`packManager.findPackContaining(lat, lon)`** : détection publique du pack couvrant une position.
- **Système & Données** : nouvelle section "Données embarquées" avec badge statut pack courant.
- **Clé i18n** : `connectivity.section.embeddedData`, `connectivity.label.packAvailable`.

### Changed

- **TopStatusBar HTML** : `#top-pill-lod` passe en `role="button" tabindex="0"`.
- **Style** : `.lod-badge` transition couleur + `[data-pack-state="installed"]` vert (`#22c55e`).
- **EventMap** : nouveau type `packHighlight` pour le typage fort eventBus.

## [5.62.3] - 2026-06-09

### Changed

- **Pastille REC** déplacée de la barre droite vers la gauche du top-bar.

## [5.62.2] - 2026-06-09

### Fixed

- **Race condition cleanup caches** : `cleanupOldCaches()` passait en `void` (fire-and-forget) pendant que `caches.open()` créait les nouveaux caches → pouvait bloquer indéfiniment sur mobile après mise à jour Play Store. Remplacé par `await` + suppression séquentielle.

## [5.62.1] - 2026-06-09

### Changed

- **Pools adaptatifs par preset** : matériaux (eco:6 → ultra:24) et géométries (eco:32 → ultra:128). Évite la création/destruction de matériaux sur les presets élevés.

## [5.62.0] - 2026-06-09

### Added

- **Cache offline partitionné** : `OFFLINE_CACHE_NAME` séparé du cache navigation. Les zones hors-ligne ne peuvent plus être évincées par le cache normal (P1).
- **Index mémoire CacheStorage** : `Map<string, boolean>` pour lookups O(1) au lieu de `caches.match()` O(n). Warmup au démarrage via `cache.keys()` (P2).
- **Normal map RG compact** : stockage 2 canaux (RG) au lieu de 4 (RGBA). Z reconstruit côté GPU via `sqrt(1 - x² - y²)` + signe. Gain VRAM ~50% sur les normal maps (P5).

### Changed

- **Overview APK** : WebP qualité 80 au lieu de 90 → fichier généré ~20 Mo au lieu de ~30 (-34%) (P3).
- **Country Packs (élévations)** : WebP lossless au lieu de PNG niveau 9 → ~25-35% plus petit pour les tuiles d'élévation (P4).

### Performance (milieu de gamme)

- **VRAM** : -6 à -12 Mo sur les normal maps visibles (P5)
- **CPU** : -1 à -3 ms par cycle de chargement de tuile (P2)
- **Stockage** : -10 Mo APK (P3), -80 Mo par pack pays (P4)
- **Fiabilité** : zones offline protégées contre l'éviction par le navigateur (P1)

## [5.61.3] - 2026-06-09

### Added

- **Marqueur 3D orange au clic** sur la carte (anneau TorusGeometry) — visible immédiatement pour savoir où la sonde solaire va être lancée.
- **Debounce 200ms hide-on-move** : les clics simples ne déclenchent plus `ui-moving` → fini le flicker UI. Seuls les drags/zooms cachent l'interface.

### Changed

- **Auto-hide suspendu** quand le coords-pill est visible (`hasLastClicked`).

### Fixed

- **Redeclaration wheelHideTimer** dans scene.ts.

## [5.61.2] - 2026-06-08

### Changed

- **Top bar refactored** : 3 zones séparées — météo à gauche (clic → panneau), MAP·LVL au centre (informatif), boutons à droite. Fini le pill tout-en-un.

## [5.61.0] - 2026-06-08

### Added

- **Zones tactiles 44px** (`.touch-hit-target`) pour les icônes ⓘ dans TrackSheet, SolarProbeSheet, WeatherSheet — accessibilité grand public.
- **`role="button" tabindex="0" aria-label`** sur toutes les icônes info — navigation clavier + lecteurs d'écran.
- **Bouton repli/dépliage barre haute** (tiroir) : flèche `>` quand la barre est visible (pousse à droite/ferme), `<` quand cachée (tire depuis la droite/ouvre). Animation GPU-composited (`translateX(100%)` + `opacity`).
- **Masquage UI au déplacement** (`HIDE_UI_ON_MOVE`, ON par défaut) : masque toute l'interface pendant le drag/zoom molette/tactile. Option dans Paramètres Avancés.
- **Skeleton shimmer** sur le titre de géocodage SolarProbeSheet (remplace le `...` statique).
- **Support `prefers-reduced-motion`** : toutes les animations respectent la préférence utilisateur.

### Changed

- **Barre de chargement des tuiles** : 3px → 5px + `box-shadow` pour meilleure visibilité.
- **`font-size` normalisée** : 14 occurrences de 9-11px inline → `var(--text-xs)` dans 7 composants.
- **Section Clés API unifiée** : ORS utilise les mêmes classes CSS que MapTiler (`.api-key-form`, `.api-key-input`, `.api-key-hint`).
- **`HIDE_UI_ON_MOVE`** déplacé dans Paramètres Avancés (supprime l'ancienne section Interface vide).
- **Vue `.ui-moving`** : masquage sans `scale(0.92)` (optimisé pour vieux GPU), désactive `backdrop-filter` en mode éco.

### Fixed

- **Overlap toggle/timeline** : le bouton de repli n'était plus positionné en absolute mais en frère flex, plus de chevauchement.
- **Animation slide-out** : suppression de `display:none` sur les enfants qui cassait le calcul de `translateX(100%)`.
- **Fleche inversée** : `>` visible / `<` caché (logique tiroir).

## [5.60.2] - 2026-06-08

### Fixed

- **Calibration benchmark micro recalibrée** (`benchmark.ts:36-39`) : Facteurs de normalisation ajustés CPU `×0.8`→`×0.5`, GPU `×2.5`→`×2.0` pour éviter la saturation du S23 (CPU/GPU à 100). Les scores reflètent maintenant une vraie différenciation entre S23 (performance ~80), Tab S8 (performance ~62) et Snapdragon Elite (ultra ~99).
- **Seuil performance abaissé** (`benchmark.ts:49`) : `65`→`60` pour stabiliser le Tab S8 qui oscillait entre balanced et performance (total ~62).
- **Premier lancement sans micro-benchmark à froid** (`appInit.ts:107-131`) : La détection statique GPU (`detectBestPreset()`) est appliquée immédiatement au lieu d'attendre le benchmark qui donnait des scores bas en période d'initialisation. Le micro-benchmark réel est différé à +15s quand le système est stable.
- **Benchmark différé simplifié** (`appInit.ts:169-195`) : Remplacé le re-benchmark à +8s avec seuil des 30% par un benchmark unique à +15s qui upgrade le preset si nécessaire.
- **Fix TS2683** (`SettingsSheet.test.ts:36`) : `this` implicite typé dans `mockImplementation`.

### Changed

- **`AI_PERFORMANCE.md`** : Mise à jour des seuils et facteurs de normalisation.

### Tests

- 61 tests passants (benchmark, performance, state, appInit).

## [5.60.1] - 2026-06-07

### Changed

- **Réorganisation des paramètres** (`settings.html`, `SettingsSheet.ts`) : Clé MapTiler, Clé ORS, GPU/CPU/Preset détecté et ID Testeur déplacés dans `⚙️ Paramètres Avancés`. Suppression des clés API de "Système & Données" et du panneau itinéraire.
- **Nettoyage** (`connectivity.html`, `app.html`, `appInit.ts`, `style.css`) : Code et CSS orphelins retirés après le déplacement des formulaires de clés.

### Tests

- 3 nouveaux tests unitaires pour les infos matériel, la sauvegarde ORS et l'affichage ID Testeur.
- Tous les tests unitaires (1084) sont passants.

## [5.60.0] - 2026-06-07

### Fixed

- **Zones noires aux frontières (AT, ES, NO)** : Ajout d'un seuil strict (`strictAtHighZoom`) pour le fallback vers OpenTopoMap au-delà du zoom 14, corrigeant l'affichage de tuiles vides/noires à haute résolution.
- **Bouton STOP sans feedback** (`TrackSheet.ts`) : Ajout de `btn-loading` + `disabled` + `aria-busy` pendant l'arrêt, évite les doubles-clics sans retour visuel.
- **Inclinomètre affichait 0° sans données** (`InclinometerWidget.ts`) : Affiche `—° (—%)` quand `getAltitudeAt` retourne 0 partout (offline / pas de relief), au lieu de `0°` trompeur.
- **Zone selection — rotation non prise en compte** (`ZoneSelector.ts`) : Remplacement du plan horizontal unique `baseY` par `findTerrainIntersection()` par coin dans `getViewportBBox()`. La bbox correspond maintenant exactement au cadre orange, même avec la carte tournée.
- **Fly to zone téléchargée trop proche** (`ConnectivitySheet.ts`) : Calcule la distance via la diagonale de la zone + FOV 45° pour voir tout le cadre bleu, au lieu d'utiliser `getDistanceFromZoom(zone.maxLod)` qui zoomait au LOD max.

### Added

- **Toast 3D sans relief** (`NavigationBar.ts`) : Affiche un toast "Relief indisponible en 3D" quand l'utilisateur passe en mode 3D sans données d'élévation (offline zone non téléchargée).
- **Documentation chaîne de cache** (`tileLoader.ts`) : Priorité documentée : embeddedPMTiles > Pack HD > Cache manuel > Réseau.
- **Test inclinomètre sans données** : Nouveau test `should display --° when no elevation data is available`.

### Changed

- **Internationalisation (i18n)** : Correction de la structure JSON (suppression des doublons) et ajout des clés manquantes signalées par l'audit (`gpx.importError`, `gpx.imported`, `track.manual.title`).

### Maintenance

- **Qualité de code** : Formatage automatique avec Prettier sur les fichiers de configuration et modules UI.
- **Audit i18n** : Vérification complète pour assurer la cohérence entre le code et les fichiers de traduction.

### Tests

- Tous les tests unitaires (1081) sont passants.

## [5.58.0] - 2026-06-07

### Features

- **Rotation de clés ORS** (`config.ts`, `routingService.ts`, `appInit.ts`, `state.ts`) : Les clés OpenRouteService sont chargées depuis le GitHub Gist partagé, avec rotation automatique sur 403/429 et fallback silencieux vers OSRM quand toutes les clés sont épuisées. Priorité : localStorage (clé manuelle) > Gist rotation. Même mécanisme que la rotation MapTiler existante.

### Changed

- **computeRoute()** (`routingService.ts`) : Code ORS/OSRM dédupliqué en un seul bloc de traitement commun. Fallback OSRM transparent si ORS échoue.

### Fixed

- **Catch blocks JSON** (`config.ts`) : Les erreurs de parsing du Gist sont maintenant logguées en console au lieu d'être ignorées silencieusement.
- **Race condition** (`appInit.ts`) : `resolveORSKey()` chaîné après `resolveMapTilerKey()` via `.finally()` pour garantir le partage de `gistData` sans double requête.

### Tests

- **routingService.test.ts** : Test `fall back to OSRM silently` mis à jour. Mock `rotateORSKey` ajouté.
- Total : **1080 tests** (101 fichiers).

## [5.57.7] - 2026-06-07

### Features

- **Nommage des zones téléchargées** (`ZoneSelectToolbar.ts`) : Utilisation de `getPlaceName()` pour nommer les zones hors-ligne avec le nom de la ville/région réelle au lieu du générique "Zone visible". Exemple : `"Chamonix (LOD 5→14)"`.
- **Annulation du téléchargement de zone** (`tileLoader.ts`, `ZoneSelectToolbar.ts`, `style.css`) : Pendant un téléchargement, le bouton "Annuler" devient "⏹ Annuler le téléchargement" (rouge). Un clic interrompt le téléchargement et nettoie les tuiles déjà sauvegardées du CacheStorage.

### Fixed

- **Rien n'était cassé.** Le gate Free 1 zone était correct. Comportement S23 dû à un accès Pro actif sur le device.

### Tests

- **ZoneSelectToolbar.test.ts** : 4 tests annulation + 1 test geocode (nom de lieu dans la zone).
- Total : **1080 tests** (101 fichiers).

## [5.57.6] - 2026-06-07

### Tests

- **tileLoader.test.ts** : 7 nouveaux tests pour `getOfflineZoneCount`, `incrementOfflineZoneCount`, `decrementOfflineZoneCount` — fallback, sync, floors.
- Total : **1083 tests** (101 fichiers).

## [5.57.5] - 2026-06-07

### Fixed

- **Panel Parcours Free ne saute plus** (`style.css`) : `overflow-y: auto` → `scroll` sur `.bottom-sheet` + `min-height: 1.2em` sur `.stat-card-value` pour éliminer l'oscillation scrollbar/reflow en mode Free.
- **Écran noir après mise à jour Play Store** (`app.html`, `appInit.ts`, `main.ts`) : L'overlay `#map-loading-overlay` est désormais visible dès le chargement HTML. Un timeout 10s dans `launchScene()` affiche "Erreur de chargement" + bouton Réessayer si `suntrail:sceneReady` n'arrive jamais. Détection de changement de version dans `main.ts` avec nettoyage des précaches Workbox uniquement (préserve les caches runtimes tiles).
- **Reset erreur si sceneReady arrive tard** (`appInit.ts`) : `resetLoadingError()` nettoie l'état d'erreur si la scène se prépare après le timeout.
- **Nettoyage caches Workbox uniquement** (`main.ts`) : Filtre `k.startsWith('workbox-')` pour ne pas effacer les tuiles offline des caches runtimes (MapTiler, SwissTopo).

### Docs

- **MONETIZATION.md** : Précision que le compteur offline zones Free est un soft limit client-side (localStorage).

### Tests

- **appInit.test.ts** : 3 nouveaux tests pour `showLoadingError` / `resetLoadingError` (affichage erreur, restauration, no-op).
- Total : **1076 tests** (101 fichiers).

## [5.57.4] - 2026-06-06

### Fixed

- **Leak classe `is-pro` au stop REC** (`TrackSheet.ts`) : La classe CSS `is-pro` n'était pas retirée quand l'enregistrement s'arrêtait.
- **Pré-incrémentation du compteur zone offline** (`ZoneSelectToolbar.ts`) : Le slot gratuit est réservé avant téléchargement, libéré en cas d'échec. Plus de double-download possible si `localStorage.setItem` échoue.
- **Suppression zone libère le slot gratuit** (`cachedZones.ts`) : `removeCachedZone()` décrémente désormais `getOfflineZoneCount()`.
- **Stale Pro status si RevenueCat indisponible** (`iapService.ts`) : `state.isPro` est réinitialisé à `false` quand la clé API RevenueCat est manquante, évitant un faux Pro hérité du localStorage.
- **Appel redondant `updateRecUI()` supprimé** (`TrackSheet.ts`) : La souscription `state.isRecording` le couvre déjà.

### Performance

- **Parallélisation CacheStorage** (`tileLoader.ts`) : Les 3 appels `getCachedBlob` (color, elev, overlay) s'exécutent en `Promise.all` au lieu de séquentiel.

### Tests

- **ZoneSelectToolbar.test.ts** : 21 tests (render, updateLabels, gate Pro/Free, slot pré-incrémentation, succès/échec/erreur, cancel).
- **ZoneOverlay.test.ts** : 14 tests (show/modes, setMode, hide, updateFromBBox, isLocked, bordures).
- **tileLoader.test.ts** : 2 tests CacheStorage (Promise.all, cache miss).
- **TrackSheet.test.ts** : Nettoyage (-4 redondants, +2 nouveaux : cleanup is-pro, has-notif navTab).
- **TopStatusBar.test.ts** : 3 tests REC indicator (affichage, cache, timer).
- Total : **1073 tests** (101 fichiers).

## [5.57.3] - 2026-06-06

### Fixed

- **STOP button sans clignotement ni mouvement panneau** (`TrackSheet.ts`, `track.html`, `style.css`) : Classe CSS `#track.recording` au lieu de DOM manipulation. Plus de reflow. Banner upsell en `visibility` (hauteur réservée) avec `max-height` animé.
- **REC indicator ne pousse plus la timebar** (`style.css`) : Passage en `position: absolute` sous la barre de statut, à droite. Ne prend plus de place dans la rangée du haut (fix Galaxy A53).
- **Bouton REC sans message PRO erroné** (`style.css`) : Retrait du `!important` qui empêchait le JS de cacher le banner pour les PRO.
- **Timebar mémorise son état 3D** (`TimelineComponent.ts`) : Plus d'ouverture automatique en 3D, restaure l'état précédent.
- **Bbox téléchargement = cadre orange** (`ZoneSelector.ts`, `ZoneOverlay.ts`) : Calcul depuis les pixels du cadre CSS + `getAltitudeAt` au centre écran. Plus de décalage orange/bleu.
- **CacheStorage sur main thread** (`tileLoader.ts`) : Blobs des zones offline injectés directement au worker, bypass réseau même en online lent.
- **Panneau zone-sélection remonté** (`style.css`) : Au-dessus de la nav-bar.

### Tests

- 4 tests `updateRecUI` (classe `.recording`, banner Free/Pro).
- 3 tests REC indicator (affichage, cache, timer).
- 4 tests mémorisation `IS_2D_MODE` timebar.
- Total : 1036 tests (99 fichiers).

## [5.57.2] - 2026-06-06

### Fixed

- **Bouton STOP sans micro-saccades** (`TrackSheet.ts`, `track.html`, `style.css`) : Les icônes SVG sont statiques dans le template, basculées via CSS. `updateRecUI` ne remplace plus l'`innerHTML`.
- **Cache respecté même en online lent** (`tileLoader.ts`) : Vérification CacheStorage sur le main thread avant dispatch worker.
- **Rectangle de sélection unifié + cadre orange fixe** (`ZoneOverlay.ts`, `ZoneSelector.ts`, `ZoneSelectToolbar.ts`, `style.css`) : Cadre CSS 85%×55% comme indicateur unique. Bbox calculé depuis les pixels du cadre.
- **Panneau zone-sélection remonté** (`style.css`) : Au-dessus de la nav-bar.

### Tests

- 4 tests mémorisation `IS_2D_MODE` timebar. Total : 1027 tests (99 fichiers).

## [5.57.1] - 2026-06-06

### Changed

- **Cadre reduit a 50% du viewport** (`ZoneSelector.ts`) : Le rectangle de selection est desormais centre a l'ecran avec des marges de ~25%, le rendant toujours visible en plein ecran. S'adapte automatiquement au format portrait/paysage via NDC.
- **Comptage securise sans OOM** (`ZoneSelector.ts`) : `computeZoneSelection` compte d'abord les tuiles par arithmetique avant d'allouer les tableaux. Plus de crash en dezoomant avec slider max a LOD18.
- **Bouton lock Free** (`ConnectivitySheet.ts`) : Si zone deja utilisee et non-Pro, le bouton affiche un cadenas 🔒 grise. Clic → upgrade prompt.
- **tooLarge assoupli** : Les LODs excedentaires sont ignores, les autres restent telechargeables. Message "Certains niveaux ignores (limite 2000 tuiles)".
- **Tests** : 2 nouveaux tests de verification du cadre de telechargement. Total : 1023 tests (99 fichiers).

## [5.57.0] - 2026-06-06

### Added

- **Selection visuelle de zone offline** (`ZoneSelector.ts`, `ZoneOverlay.ts`, `ZoneSelectToolbar.ts`) : Nouveau mode de selection interactif avec rectangle vert semi-transparent sur le terrain, bordures blanches en mesh, et toolbar flottante avec slider LOD min-max (LOD 5→18).
- **Viewport frustum** : La zone selectionnee correspond exactement a ce qui est visible a l'ecran (intersection frustum camera + plan du sol), pas a l'ensemble des tuiles chargees.
- **Limites intelligentes** : 3 paliers — warning orange a 500 tuiles, hard warning a 1000, blocage a 2000 tuiles totales (tous LOD confondus).
- **Cached zones** (`cachedZones.ts`) : Stockage en localStorage des zones telechargees (bbox, plage LOD, taille, date). Affichage dans le panneau Systeme & Donnees.
- **Fly to cached zone** : Clic sur une zone en cache → la camera vole au centre de la zone au LOD max avec overlay bleu.
- **Feedback visuel pendant download** : Opacite du calque augmentee (0.08→0.25) pendant le telechargement, puis passage en bleu (cached) pendant 3s.
- **Tests** : `ZoneSelector.test.ts` (10 tests — bbox, comptage, paliers). `cachedZones.test.ts` (6 tests — CRUD localStorage).
- **Bouton reordonne** : Telecharger Zone avant Vider le Cache dans le panneau.

### Changed

- **Limites securisees** (`ZoneSelector.ts`) : `computeZoneSelection` ne genere plus les tableaux de tuiles au-dela de 2000 — calcule d'abord le comptage par plage (arithmetique), evite le OOM quand on dezoome avec slider max a LOD18.
- **Bouton lock Free** (`ConnectivitySheet.ts`) : Si deja 1 zone utilisee et non-Pro, le bouton affiche un cadenas 🔒 avec effet grise. Le clic ouvre l'ecran d'upgrade (comme bulletin meteo).
- **tooLarge assoupli** : Le flag n'empeche plus le telechargement. Les LODs excedentaires sont ignores, les autres sont telechargeables. Message "Certains niveaux ignores (limite 2000 tuiles)".

## [5.56.26] - 2026-06-06

### Added

- **LOD5 disponible** (`scene.ts`, `cameraManager.ts`) : Le zoom minimum passe de 6 à 5. Les tuiles LOD5 déjà présentes dans `europe-overview.pmtiles` sont désormais accessibles.

### Changed

- **Qualité overview améliorée** (`build-overview-tiles.ts`) : WebP quality 80→90. Texte et écritures nettement plus lisibles.

## [5.56.25] - 2026-06-05

### Changed

- **Benchmark plus fiable** : Durées de test doublées (CPU 100→200ms, GPU 150→300ms) + warmup CPU avant mesure + frame warmup GPU. Normalisation GPU ajustée (`*5`→`*2.5`) pour compensation.
- **Re-benchmark automatique** (`appInit.ts`) : 8s après le lancement de la scène sur premier démarrage, si le score grimpe de ≥30% → upgrade automatique du preset.

## [5.56.24] - 2026-06-05

### Fixed

- **Boutons Enregistrer/Annuler bloqués** (`TrackSheet.ts`) : Cancel utilisait `finalName || suggestedName` → null devenait le nom suggéré. Fix : `if (finalName !== null)` + garde anti-double-clic `_saving`.

### Added

- **Tests showSaveTrackPrompt** (`TrackSheet.test.ts`) : 7 tests unitaires (confirm, cancel, Escape, Entrée, input vide, clic fond, cleanup DOM).
- **Dialog plus robuste** : Escape dismiss, clic sur fond = annuler, nettoyage des listeners.

## [5.56.23] - 2026-06-05

### Changed

- **Filtrage textures sans mipmap** : `colorTex` et `overlayTex` passent de `LinearMipmapLinearFilter` + mipmaps (défaut Three.js, flou) à `LinearFilter` sans mipmap. Texte et lignes nettement plus nets en 2D comme en 3D.

## [5.56.22] - 2026-06-05

### Changed

- **Tone mapping** : `AgXToneMapping` → `NoToneMapping`. Les tuiles (sRGB) ne sont plus délavées par un tone mapping filmique. Couleurs fidèles à OpenTopoMap original.
- **Éclairage solaire recalibré** : `sunIntensity` max réduite de 10.0→5.0 avec une courbe plus plate (`1.5 + t*3.5`) pour éviter le crâmage blanc à midi sans voile sombre matin/soir. `ambientIntensity` remontée de 0.25→0.6 pour garder les ombres lisibles.
- **Zoom molette plus rapide** : `controls.zoomSpeed = 3.0` (×3 vs défaut).

### Fixed

- **3D surexposé au soleil** : Avec `NoToneMapping`, la DirectionalLight (max 10.0) clippait tout en blanc. Réduction + recalibrage de la courbe d'intensité diurne.
- **Voile sombre matin/soir** : La base d'intensité à l'aube passée de 0.7→1.5 pour éviter le rendu terne aux heures basses.

## [5.56.21] - 2026-06-05

### Changed

- **Fallback global réordonné** : OpenTopoMap (gratuit, optimisé rando) → MapTiler outdoor → OpenStreetMap. Avant : MapTiler topo-v2 → OpenTopoMap. OpenTopoMap est désormais prioritaire sur MapTiler (nécessite clé API).
- **MapTiler outdoor remplace topo-v2** : Le style MapTiler passe de `topo-v2` (fade) à `outdoor` (sentiers, courbes de niveau, relief). La tuile d'élévation (Terrain-RGB) reste inchangée.

### Fixed

- **OpenTopoMap écrasé par mode auto** (`appInit.ts`) : `opentopomap` retiré de `AUTO_SOURCES`. Le choix manuel OpenTopoMap est maintenant respecté — l'auto-détection ne l'écrase plus au moindre déplacement.
- **Badge LOD affichait le pays même en OPENTOPO** (`TopStatusBar.ts`) : Ajout du cas `MAP_SOURCE === 'opentopomap'` → badge `OPENTOPO · LVL XX` au lieu de `SWISS · LVL XX`.
- **getColorUrl ignorait le mode opentopomap** (`tileLoader.ts`) : Ajout d'une branche explicite pour `MAP_SOURCE === 'opentopomap'` — utilise OpenTopoMap directement, sans passer par le fallback MapTiler visuellement identique à SwissTopo.
- **autoSelectMapSource changeait MAP_SOURCE en opentopomap** (`terrain.ts`) : En mode auto, `MAP_SOURCE` reste toujours `'swisstopo'`. Le fallback vers les sources non-HD est géré en interne par `getColorUrl` via son data-driven `COUNTRY_SOURCES`. Suppression de la manipulation DOM directe (.layer-item) qui entrait en conflit avec le système réactif.
- **Pack pays Suisse bypassait getColorUrl** (`tileLoader.ts:483`) : Le blob SwissTopo extrait du pack était injecté directement au worker (priorité absolue dans `fetchTile`), ignorant l'URL OpenTopoMap générée par `getColorUrl`. Fix : garde `state.MAP_SOURCE !== 'opentopomap'` — le pack est ignoré quand l'utilisateur a choisi OpenTopoMap.
- **Packs/PMTiles inaccessibles pour les URLs KVP** (`tileLoader.ts`) : `fetchWithCache` parse désormais les coordonnées de tuile via paramètres explicites `(z, x, y)` au lieu d'une regex sur l'URL (qui échouait sur `?tileMatrix=14&tileRow=4757&...`). Tous les formats d'URL fonctionnent (XYZ, RESTful, KVP).

### Added

- **Documentation des correctifs** (`docs/AI_PERFORMANCE.md`) : nouvelle section `1f. Benchmark v2.1 — Intel IGP & UMA Corrections`.

## [5.56.19] - 2026-06-05

### Added

- Journée photo in Cube — ROADMAP.md section Photography & Light Planning

## [5.56.16] - 2026-06-04

### Fixed

- **Redirection Web (Bypass Login)** : Mise en place d'une redirection temporaire vers le Google Play Store sur `login.html`, `404.html`, `guest-purchase-modal.html`, ainsi que des liens directs dans `index.html` et l'interface Pro (`upgrade.html`) pour contourner la page de connexion défectueuse.

## [5.56.15] - 2026-06-02

### Fixed

- **Double chargement carte au 1er démarrage** (`appInit.ts`) : le benchmark GPU/CPU s'exécutait en parallèle de la création de la scène. Quand il se terminait, `applyPreset()` détruisait toutes les tuiles via `refreshTerrain(true)` et les rechargeait — écran noir + "Chargement de la carte..." puis carte qui réapparaît. Fix : le benchmark est attendu avant `launchScene()`.
- **Tuiles mélangées aux frontières CH à LOD12+** (`tileLoader.ts`, `geo.ts`) : le polygone OSM 54 pts coupait certaines zones hors de Suisse (Bonfol, Damphreux, Aigle, Monthey) → IGN ou OpenTopoMap appliqué au lieu de SwissTopo. Fix : fusion des polygones OSM + Natural Earth (172 pts), logique pro-CH (≥1 point CH → SwissTopo), strictAtHighZoom assoupli (5/5→4/5).

### Changed

- **Démarrage accéléré** (`appInit.ts`) : clé MapTiler `.env` en fast-path immédiat, `packManager.fetchCatalog()` en arrière-plan au lieu de bloquer la scène.
- **Fuite canvas DOM** (`scene.ts`) : `disposeScene()` retire l'ancien `<canvas>` du DOM et nullifie `state.renderer`.
- **needsInitialRender** 60→20 (`scene.ts`) : moins de rendus inutiles sur scène vide.
- **Fallback overlay** 2s→4s (`appInit.ts`) : évite disparition prématurée de l'overlay de chargement.

### Added

- `countPointsInCountry()` dans `geo.ts` — compte les points d'échantillonnage dans un pays.
- 3 tests `countPointsInCountry` dans `geo.test.ts` (total 26 tests).

## [5.56.14] - 2026-06-02

### Fixed

- **Toast manquant à l'export GPX** (`TrackSheet.ts:999-1018`) : le bouton d'export d'un tracé existant (icône flèche ↑) dans le panneau Parcours ne montrait aucun feedback. Fix : ajout de `showToast(i18n.t('track.toast.exported'))` après un export réussi, et `track.toast.exportError` en cas d'erreur. Les clés i18n (`exported`, `exportError`) existaient déjà dans les 4 locales mais n'étaient jamais utilisées.

## [5.56.13] - 2026-06-01

### Tests

- +1 test pour le verrou `_isSaving` dans `recordingService.test.ts` (vérifie qu'un appel concurrent ne sauvegarde pas deux fois).
- 971 tests passants.

## [5.56.12] - 2026-06-01

### Fixed

- **Save REC — verrou anti-doublon** (`recordingService.ts`) : ajout de `_isSaving` flag dans `stopRecording()` pour empêcher les sauvegardes multiples quand l'utilisateur clique plusieurs fois sur le bouton.
- **Save REC — toast de confirmation** (`recordingService.ts:119`) : remplace `⏹️ Recording stopped` par un toast clair `✅ Parcours enregistré` (i18n `track.toast.recSaved` dans les 4 locales).

## [5.56.11] - 2026-06-01

### Fixed

- **Slider timeline vraiment corrigé** : le fix v5.56.9 (check `EventTarget` dans `touchControls`) était un leurre — le canvas et le slider sont dans des branches DOM distinctes, la phase capture ne passe pas par le canvas pour les touches UI. La cause réelle est un conflit CSS : `.timeline-drag-handle` (`touch-action: none`) + `#bottom-bar` (`overflow: hidden`) interfèrent avec le comportement natif du `<input type="range">` sur Chrome mobile.
    - Fix : `touch-action: auto` sur `input[type='range']` dans `style.css`.
    - Revert du check `closest('input,...')` dans `touchControls.ts` (red herring).

## [5.56.10] - 2026-06-01

### Fixed

- **Leak listeners `SheetManager`** (`ui/core/SheetManager.ts`) : `attachSwipeGesture()` ajoutait 4 listeners (`pointerdown/move/up/cancel`) à chaque `open()` sans jamais les retirer au `close()`. Accumulation silencieuse → comportement erratique après plusieurs ouvertures. Fix : stockage des callbacks + nouvelle méthode `detachSwipeGesture()` appelée au `close()`.
- **Leak listeners `profile.ts`** (`closeElevationProfile`) : Les 5 listeners du profil (pointerdown/move/up/leave/cancel) n'étaient jamais retirés. Fix : stockage + cleanup dans `closeElevationProfile()` + reset `profileInteractionsAttached` / `swipeAttached`.

### Changed

- **`console.log` protégés** : `tileLoader.ts` (PMTiles source chargée) et `packManager.ts` (pack monté) — ajout `if (state.DEBUG_MODE)`.

## [5.56.9] - 2026-06-01

### Fixed

- **Slider timeline bloqué en 3D** (`touchControls.ts:258-267`) : `onPointerDown` ne vérifiait pas `event.target` et interceptait tous les pointerdown via `{ capture: true }` sur le canvas. Quand l'utilisateur touchait le slider (`<input type="range">`), les touch controls pannaient la carte en même temps → conflit → slider inutilisable.
    - Fix : `e.target.closest('input, button, select, textarea')` → les éléments de formulaire sont ignorés par touchControls.
    - Fonctionne aussi pour les boutons et selects de l'UI.

## [5.56.8] - 2026-06-01

### Performance (Audit complet 7 optimisations)

- **`scene.ts:803`** — `shadowMap.autoUpdate = true` supprimé du render loop. Évitait un recompute GPU de shadow map à chaque frame rendue (impact Ultra: 4096² shadow map).
- **`terrain.ts:53,357`** — `_terrainMatrix` singleton dans `updateVisibleTiles`. Élimine `new THREE.Matrix4()` par frame.
- **`tileQueue.ts:19-21,73-80`** — `_queueMatrix`, `_queueFrustum`, `_visCache` singletons. Élimine 3 allocations par cycle de queue (impact Ultra: files 500+ tuiles).
- **`tileQueue.ts:123`** — Compteur `for...of` remplace `.filter().length`. Élimine la création d'un tableau temporaire par cycle.
- **`InclinometerWidget.ts:60-61,259-260`** — `_raycaster` + `_ndc` membres de classe. Élimine 2 allocations toutes les 200ms en mode libre.
- **`scene.ts:873-875`** — `new Date(+state.simDate)` évite la conversion string interne (coût Date dans l'animation solaire).
- **`analysis.ts:12,274-284`** — `_hitPoint` singleton + `.clone()`. Élimine jusqu'à 2 Vector3 par itération dans la boucle `findTerrainIntersection` (jusqu'à 5000 itérations).

### Tests

- 970 tests passants (95 test files, 5 skipped).
- Lint et TypeScript : clean.

## [5.56.7] - 2026-05-31

### Fixed

- **Particules météo bloquées visibles** (`scene.ts:850`) : `updateWeatherSystem` n'était appelée que quand `isWeatherActive` était vrai. Si la météo passait de "pluie" à "clair", les particules restaient visibles indéfiniment. Correction : `updateWeatherSystem` appelée à chaque `weatherFrameDue`, sans condition.
- **Particules météo `uTime` figé entre activations** (`weather.ts:323`) : `tickWeatherTime()` retournait tôt si `weatherPoints.visible === false`. Supprimé le guard — `uTime` avance en continu pour des transitions fluides.
- **Allocation Vector3 évitée** (`weather.ts:355`) : `new THREE.Vector3()` à chaque appel → hoisté en module scope (`_windVec`).

### Changed

- **`updateWeatherSystem` déclenché** : `weatherFrameDue` ajouté à `needsUpdate` (ligne 830) pour garantir que le rendu se déclenche même sans `isWeatherActive`.

### Tests

- 965 tests passants (95 test files, 5 skipped).
- Lint et TypeScript : clean.

## [5.56.6] - 2026-05-31

### Added

- **Module tooltip enrichi** (`tooltip.ts`) : Nouveau paramètre `trigger: 'auto' | 'click' | 'hover'` — détection automatique (hover desktop, click tactile). Accessibilité clavier (focus/blur), délai anti-flicker 150ms, fermeture au `touchstart` extérieur. 32 tests (+9).
- **Info-bulles ⓘ WeatherSheet** : Isotherme 0°C, point de rosée, visibilité, index UV (échelle 0-11+).
- **Info-bulles ⓘ SolarProbeSheet** : Azimut (direction du soleil) et élévation (hauteur au-dessus de l'horizon).
- **Info-bulles ⓘ TrackSheet** : D+ (dénivelé positif), D− (dénivelé négatif), durée estimée (4 km/h), points GPS.
- **Info-bulles ⓘ SettingsSheet** : Exagération relief, distance de brouillard, résolution LOD, rayon de rendu, densité végétation, économie d'énergie, intensité/vitesse/opacité météo.
- **Info-bulle ⓘ TopStatusBar** : Badge LOD — source cartographique et niveau de zoom.
- **i18n** (4 locales) : 20 nouvelles clés tooltip (`weather.mountain.*`, `solar.stat.*`, `track.stats.*`, `settings.label.*`, `topbar.*`).

### Changed

- `tooltip.ts` : `show()` annule désormais le `hideTimer` en attente avant l'early return (anti-flicker renforcé).
- `WeatherSheet.ts` : Le listener click manuel sur la rangée Confort Rando est supprimé — le module tooltip gère son propre déclenchement.
- `SolarProbeSheet.ts` : Ajout `disposeStatTooltips()` sur re-render et `dispose()`.

### Tests

- 965 tests passants (95 test files, 5 skipped).
- Lint et TypeScript : clean.

## [5.56.5] - 2026-05-31

### Added

- **Confort Rando enrichi** (`weatherUtils.ts`) : Nouveaux paramètres optionnels `weatherCode`, `visibility`, `cloudCover`. Le score intègre désormais le code météo WMO (orage −3, pluie forte −2, neige −1), la visibilité (<10km jusqu'à −2), la couverture nuageuse (>70% jusqu'à −1) et une pénalité humidité directe au-delà de 70% (−0.03/% excédentaire). Tooltip i18n mis à jour (4 locales, +3 lignes formule).
- **Couverture nuageuse** affichée dans les stat grids (free + pro) — `weather.clouds` déjà traduit.
- **Isotherme 0°C** affiché en version gratuite (utile pour la sécurité en montagne).
- **Spinner de chargement** météo quand `weatherData` est null (feedback utilisateur immédiat).
- **Accessibilité** : Bouton fermeture météo `<div>` → `<button>` focusable au clavier, `padding:0` reset.
- **i18n** (4 locales) : 4 nouvelles clés `weather.mountain.comfortFormula{Storm,Vis,Cloud,Humidity}`.

### Fixed

- **Flèche vent inversée** (`WeatherSheet.ts:672`) : `+180°` — la flèche pointe désormais dans la direction où le vent souffle (convention météo standard).
- **WMO brouillard (45, 48)** (`weather.ts:220`) : Icône `🌫️` au lieu de `☁️`.
- **Texte nearFreezing** : Parenthèse ouvrante retirée des 4 locales (fr: `"Neige possible près de votre position — isotherme à"`, sans `(`).
- **Coordonnées sunrise/sunset** (`WeatherSheet.ts:120`) : Utilise `lastWeatherLat/Lon` au lieu de `lastClickedCoords` (incohérent avec la zone météo fetchée).
- **Valeurs manquantes stats Pro** : `"—"` affiché quand dewPoint/gusts/visibility sont absents (évite "0 km" trompeur).
- **Seuil précipitations graphique** : 30% → 10% (barres visibles dès les faibles probabilités).
- **Locale dates quotidiennes** : `i18n.getLocale()` au lieu de `undefined` (browser locale par défaut).
- **Altitude fallback montagne** (`WeatherSheet.ts:417`) : `controls.target.y` au lieu de `0` quand `hasLastClicked` est false.
- **SunCalc non protégé** : Wrappé dans `try/catch` pour éviter un crash du rendu.
- **Confort rando désormais réaliste** : Exemple 18°C, orage, visibilité 1km → 1.4/10 (était 7.2/10).
- **Particules météo bloquées visibles** (`scene.ts:850`) : `updateWeatherSystem` n'était appelée que quand `isWeatherActive` était vrai. Si la météo passait de "pluie" à "clair", les particules restaient visibles indéfiniment. Correction : `updateWeatherSystem` appelée à chaque `weatherFrameDue`, sans condition. `weatherFrameDue` ajouté à `needsUpdate` (ligne 830) pour garantir que le rendu se déclenche même en météo claire.

### Tests

- 956 (+11) tests passants. Nouveaux tests : codes brouillard (×2), confort étendu paramètres optionnels (×5), weatherCode penalty (×2), visibilité (×2). 5 tests `weatherPro.test.ts` ajoutés.

## [5.56.4] - 2026-05-31

### Added

- **Confort Rando amélioré** (`weatherUtils.ts`) : Nouvelle formule asymétrique. Température idéale 5-22°C (froid −0.25/°C, chaud −0.5/°C × facteur humidité), vent effectif /20 (rafales à 30%), pluie probabilité ×4, UV progressif (UV-3)×0.4. 4 nouveaux paramètres utilisés (humidity, precProb, windGusts) — déjà disponibles dans l'API Open-Meteo.
- **Info-bulle Confort Rando** (`src/modules/ui/tooltip.ts`) : Clic sur le score ouvre un popover fixé sur `<body>` avec explication des 5 facteurs + formule détaillée. Positionnement auto (au-dessus si pas assez de place en bas). Fermeture au clic extérieur. Classes `.rich-tooltip` (wrapper générique) + `.comfort-tooltip-*` (contenu spécifique).
- **Utilitaire tooltip réutilisable** : `createTooltip(anchor, content)` → `{ show, hide, toggle, dispose }`. Prêt à l'emploi pour toute future info-bulle dans l'app. `src/modules/ui/tooltip.ts`.
- **i18n** (4 locales) : 6 clés sous `weather.mountain.*` pour le contenu de l'info-bulle (description, 5 lignes formule, échelle).
- **Tooltip tests** (+23) : Création, show/hide/toggle, positionnement (haut/bas/forcé), clamp gauche, clic extérieur, dispose, coexistence multiple. `src/modules/ui/tooltip.test.ts`.
- **Tests confort rando** mis à jour (+3) : asymétrie chaud/froid, amplification humidité, rafales, pluie progressive, UV progressif.
- **ESLint + Prettier configurés** : `eslint.config.mjs` + `.prettierrc`. 3 nouveaux scripts npm (`lint`, `lint:fix`, `format`). Le check CI inclut désormais la vérification de formatage et de lint.
- **Tests tileSources** (+26) : Couverture exhaustive des 16 builders d'URL et de la config `COUNTRY_SOURCES`.
- **Tests benchmark** (+5) : Validation des seuils de scoring (ultra/performance/balanced/eco).
- **Tests GPX import** (+2) : Détection des imports en double + acceptation de GPX différents.
- **Détection doublon GPX** : `handleGPXImport()` calcule un hash des points (first/last 5 + count). Si un layer existant a le même hash, toast + refus sans importer.
- **i18n `gpx.alreadyImported`** : Clé de traduction dans les 4 locales (fr/en/de/it).
- **Tests météo (+11)** : WMO 80/82/95 → rain, WMO 71 températures, codes lourds 57/67/82 density, hourly null safety, WEATHER_RAIN_OPACITY.
- **Tests getWeatherIcon (+8)** : Codes 78, 79, 80, 82, 85, 86, 99 — couverture complète des plages WMO.
- **Slider opacité pluie** : Nouveau slider `OPACITÉ` dans Réglages → Météo (range 0.1–1.0, défaut 0.55). Contrôle la transparence des particules de pluie. `state.WEATHER_RAIN_OPACITY`.

### Fixed

- **Particules météo affichant de la neige à 19°C avec pluie** : Les codes WMO 80-82 (averses) et 95-99 (orages) étaient classés comme `snow`. Mapping corrigé en plages explicites + garde-fou température (>5°C → pluie forcée). `weather.ts:136-147`.
- **Crash potentiel `data.hourly` null** : `data.hourly?.time?.findIndex(...) ?? -1`. `weather.ts:85`.
- **Icônes WMO 78-79** : `getWeatherIcon()` mappait 78-79 sur `🌦️` (pluie) au lieu de `🌨️` (neige). `weather.ts:214`.
- **Angle du vent inversé** : `windDir - 90` → `windDir + 90` (le vent du Nord poussait vers -Z/Nord au lieu de +Z/Sud). `weather.ts:346`.
- **Particules saccadées** : `tickWeatherTime()` jamais appelée → ajoutée à la render loop chaque frame. `scene.ts:742`.
- **Opacité pluie trop faible** : 0.4 → pilotée par `state.WEATHER_RAIN_OPACITY` (défaut 0.55).
- **Codes lourds ignorés** : 57 (freezing drizzle), 67 (freezing rain), 82 (violent rain) → 10000 particules au lieu de 4000. `weather.ts:149-152`.

### Changed

- **`fmtWindDir`** : `SO` → `SW`, `O` → `W`, `NO` → `NW` (abréviations anglaises standard). `weatherUtils.ts:52`.
- **Nettoyage state.ts** : Suppression `weatherIntensity` (dead code) et `windDirDeg` (redondant avec `windDir`). `precip?: number` → `precip: number`.

### Tests

- **919 tests passent** (+11 vs v5.56.4). Zéro régression.

### Changed

- **Refactoring SolarProbeSheet** : Extraction de `SolarTimeline.ts` et `SolarLockedItem.ts` dans `solarprobe/` (préparation pour extraction complète).
- **Corrections qualité code** (42 erreurs ESLint) : empty catch blocks documentés, `@ts-ignore` avec descriptions, `no-useless-assignment` nettoyés, `no-case-declarations` fixés, `no-unused-expressions` corrigés, `no-self-assign` supprimé.
- **`check` script** : Inclut désormais `prettier --check` et `eslint` en plus de `tsc --noEmit`.

### Added

- **Bouton refresh météo** (🔄) : Dans le header du bulletin, icône SVG synchro. Force `fetchWeather()` sur la position caméra actuelle. Re-fetch auto à l'ouverture du bulletin.
- **Format GPX `Ville (Pays)`** : La liste des parcours importés affiche désormais le pays entre parenthèses quand la ville et le pays sont connus.

### Changed

- **Unification geocoding** : `fetchWeather()` utilise `getPlaceName()` + `getCountryName()` au lieu de `fetchGeocoding()` + `extractLocationName()` directement. Suppression de `extractLocationName()` (code mort). `COUNTRY_NAMES` déplacé de `gpxHistoryService.ts` vers `geo.ts`.
- **Seuil re-fetch météo** : 5 km → 3 km pour une meilleure réactivité en montagne.
- **`getPlaceName()`** : Corrigé — gérait mal le format retourné par `fetchGeocoding()` pour MapTiler (chemin Nominatim seulement fonctionnel).

### Fixed

- **Label source carte bloqué** : Le badge LOD en haut à gauche (`Swiss · LVL 14`) ne se mettait pas à jour après le clic GPS si le zoom restait identique. Ajout des souscriptions `MAP_SOURCE` et `TARGET_LAT` dans `TopStatusBar.ts`.
- **Bouton refresh écrasé par i18n** : `data-i18n` remplaçait le SVG par le texte de traduction. Passage à une attribution via JS dans `WeatherSheet.ts`.

### Tests

- **-15 tests** : `extractLocationName()` supprimé (code mort, 9 cas de test retirés de `weather.test.ts`).
- **920 tests passent** : Aucune régression. Tests `gpxHistoryService.test.ts` adaptés au déplacement de `COUNTRY_NAMES`.

## [5.56.2] - 2026-05-31

### Added

- **Historique GPX persistant** : Les 5 derniers GPX importés ou REC sauvegardés sont conservés en localStorage et affichés dans une liste unifiée (`gpxHistoryService.ts`).
- **Mini-carte de prévisualisation** : Canvas avec tuiles OpenTopoMap + polyline du tracé pour chaque entrée d'historique (64×45 px, retina).
- **Nom de lieu automatique** : Reverse geocoding (MapTiler/OsmNominatim) + fallback pays via base interne de 55 polygones (`getCountryCode`). Affiche ville/région + pays + date.
- **Bouton profil avec état actif** : Icône bleue remplie quand le panneau d'élévation est ouvert pour ce tracé. Toggle ouvrir/fermer.
- **Module de types centralisé** : `gpxTypes.ts` avec `GeoPoint`, `GPXRawData`, `isValidGeoPoint()`, `getElevation()` — remplace `Record<string, any>` et `(p: any)` dans tout le pipeline GPX.

### Changed

- **Fusion des panneaux GPX** : L'ancien "Tracés importés" et le nouveau "Récents" sont fusionnés en une seule liste unifiée. Les routes manuelles (planificateur) sont affichées séparément en dessous.
- **Robustesse du mesh REC** : Le mesh enregistré est construit AVANT de disposer l'ancien — plus de perte de tracé si la reconstruction échoue.
- **Extraction de code dupliqué** : `disposeTrackMesh()`, `getPerformanceEpsilonMultiplier()`, `createGlassModal()`.
- **Cache mémoire pour l'historique** : `loadHistory()` utilise un cache invalidé par `persistHistory()`/`clearHistory()`.
- **Remplacement `setTimeout(0)` → `requestAnimationFrame`** dans `addGPXLayer`.
- **Guard `GPX_COLORS` vide** : Évite un crash si le tableau de couleurs est vide.

### Fixed

- **Suppression de tracé** : `removeFromHistory()` est appelé avant `removeGPXLayer()` pour éviter qu'une entrée fantôme réapparaisse.
- **`getCountryCode` sans try/catch** : Wrappé dans un try/catch pour éviter de perdre le save si la détection pays échoue.
- **Nom trompeur** : `simplifyPointsRDP` renommé `simplifyPointsUniform` (n'implémente pas RDP).

### Tests

- **+21 tests** : `src/test/gpxHistoryService.test.ts` — save, load, dedup ID/hash, FIFO, country, malformed entries, update location, cache. Suite complète : 880 tests passent.

## [5.56.1] - 2026-05-26

### Added

- **Sources cartographiques HD par pays** : Système data-driven `COUNTRY_SOURCES` dans `tileSources.ts`. Ajout de 3 nouvelles sources gouvernementales gratuites :
    - 🇦🇹 **Autriche** : basemap.at (`geolandbasemap` + `bmaporthofoto30cm`) — CC-BY 4.0, zoom max 20
    - 🇩🇪 **Allemagne** : BKG TopPlusOpen (`sgx.geodatenzentrum.de`) — dl-de/by-2-0, zoom max 18
    - 🇪🇸 **Espagne** : IGN España Mapa Base (`IGNBaseTodo-nofondo`) — CC-BY 4.0 scne.es, zoom max 20
- **Détection automatique** : Basculement transparent vers la source HD quand l'utilisateur se déplace dans un pays couvert.
- **Architecture extensible** : Ajouter un pays = une entrée dans `COUNTRY_SOURCES` + une fonction helper URL. Zéro changement dans `tileLoader.ts` ou `geo.ts`.

### Tests

- **+5 tests** : tileLoader (AT×3, DE×1, ES×1) et terrain.source (AT, DE, ES auto-sélection). Suite complète : 859 tests passent.

## [5.55.4] - 2026-05-26

### Changed

- **Frontières vectorielles (Polygone Suisse OSM)** : Remplacement des 5 rectangles CH chevauchants par un polygone simplifié de 54 points (OSM relation 51701, Ramer-Douglas-Peucker ~2 km de précision). Suppression des `REGIONS.CH`.
- **Sélection multi-points par tuile** : `isTileInCountry()` teste centre + 4 coins (seuil 3/5 pour LOD ≤ 14, 5/5 pour LOD > 14). Élimine l'oscillation de source entre LODs aux frontières.
- **LOD cap 14 Swisstopo** : Si `zoom > 14` et la tuile n'est pas STRICTEMENT en Suisse (5/5), bascule automatique sur IGN (France) ou MapTiler. Zéro tuile vide aux frontières.

### Fixed

- **Tessin/Chiasso** : La pointe sud du Tessin (~45.83°N, 9.03°E) est maintenant correctement classée en Suisse (point manquant dans le polygone simplifié corrigé).
- **Issenheim (Alsace)** : Les tuiles à LOD 14+ affichent désormais IGN au lieu de blanc (Swisstopo expire à LOD 14 hors CH).

### Architecture

- **Système extensible** : `COUNTRY_POLYGONS` / `COUNTRY_BBOX` dans `geo.ts` permet d'ajouter n'importe quel pays en polygone (FR, IT, AT...). `isPointInPolygon()` ray-casting O(n) zéro allocation. Pré-filtre BBox calculé une seule fois au chargement du module.
- **Tests** : +28 tests `geo.test.ts` (polygone, 31 localisations réelles, Issenheim, Chiasso, LOD consistency). +1 test LOD cap dans `tileLoader.test.ts`. Suite complète : 828 tests passent.

## [5.55.3] - 2026-05-19

### Fixed

- **Menus (High/Ultra)** : Correction de la transparence (glassmorphism) — uniformisation de l'opacité (0.95) pour une lisibilité constante en mode portrait et paysage, quel que soit l'appareil.

---

## [5.55.2] - 2026-05-17

### Fixed

- **Trial Period Harmonization** : Clarification des essais gratuits (7 jours) dans l'interface et suppression des mentions obsolètes "3 jours" (Discovery Trial).
- **Traductions** : Correction des erreurs de syntaxe JSON dans `en.json` et `fr.json`.

---

## [5.55.1] - 2026-05-17

### Fixed

- **Carte noire au démarrage (Race Condition)** : Correction d'un conflit entre le benchmark initial et le chargement de la scène. `refreshTerrain(true)` force désormais une mise à jour même si une autre est en cours, garantissant l'affichage de la carte dès la fin du benchmark.
- **Initialisation Longitude** : Correction d'une faute de frappe dans l'état initial où `initialLon` prenait la valeur de la latitude.
- **Robustesse chargement tuiles** : Les tuiles passent désormais en état `failed` au lieu de rester bloquées en `loading` si aucune donnée n'est renvoyée (timeout/erreur worker).
- **Récupération WebGL mobile** : Ajout d'un rechargement automatique de la page après 2 secondes en cas de perte du contexte WebGL (manque de mémoire GPU), permettant à l'application de se relancer proprement.

### Added

- **Tests de non-régression** : Ajout de tests pour vérifier le forçage du rafraîchissement terrain et la validité des coordonnées initiales.

## [5.55.0] - 2026-05-16

### Added

- **Benchmark de performance dynamique v2.0** :
    - Remplacement de la détection statique par un micro-benchmark (<500ms) au premier démarrage (test CPU/GPU/Mémoire).
    - Calibration automatique des presets (Eco, Balanced, Performance, Ultra) basée sur le score réel de l'appareil.
    - Ajout d'une section "Test de Performance" dans les Réglages Avancés permettant de relancer le test et d'afficher les scores techniques (CPU/GPU/Total).
    - Intégration d'un système de synchronisation réelle (`gl.readPixels`) pour éviter les scores artificiels sur mobile.
    - Classification intelligente : S23 (Adreno 740/750) classé en 'Performance' (High) par défaut ; 'Ultra' réservé aux stations de travail.

### Changed

- **Ajustement des seuils de preset** :
    - Seuil 'Ultra' relevé à 92+.
    - Seuil 'Performance' ajusté à 65+.
    - Seuil 'Balanced' à partir de 30+.
    - Réduction de la pondération de la liste GPU statique au profit du benchmark réel.

### Fixed

- **Granularité CPU** : Correction du test CPU pour éviter les scores à 0 sur mobile grâce à une boucle de mesure plus fine (1024 ops).
- **Stabilité GPU** : Forçage de synchronisation (readPixels) pour mesurer les frames réelles et éviter la saturation du buffer.

## [5.54.4] - 2026-05-12

### Fixed

- **Authentification Google (temporaire)** : Masquage de l'UI de connexion et des options de compte en raison de problèmes de stabilité. Les tests unitaires associés sont également ignorés.
- **Fuites mémoire DeviceOrientation** : Correction des listeners d'orientation mobile dans `location.ts` (ajout d'un cleanup systématique).
- **Build TS (TS6133)** : Suppression des imports et méthodes inutilisés suite au masquage de l'auth.
- **Manifest PWA** : Correction des chemins des icônes pour une compatibilité multi-plateforme (Web & Android). Utilisation de chemins relatifs (`./assets/...`) au lieu de chemins absolus.
- **Dom Warning (ORS Key)** : Correction de l'avertissement console "Password field is not contained in a form". Le champ est désormais enveloppé dans un formulaire `<form>`.

### Added

- **Robustesse OAuth Supabase** : Amélioration de la récupération de session après redirection Google (gestion des fragments hash et handshake localStorage).
- **Centralisation Storage** : Migration vers `STORAGE_KEYS` pour tous les accès `localStorage` afin d'éviter les collisions et les chaînes magiques.
- **Cache Tuiles v30** : Synchronisation de la version du cache entre le worker et le loader principal pour assurer la cohérence des données.

### Changed

- **Logs MapTiler** : Réduction du bruit dans la console en limitant les logs non-essentiels au mode DEBUG.

## [5.54.3] - 2026-05-07

### Fixed

- **Profil/pentes restant visible après suppression tracé** : Quand `removeGPXLayer` supprimait le dernier layer GPX, il ne faisait que `prof.style.display = 'none'` sans appeler `closeElevationProfile()`. Résultat : la classe `is-open` restait, le marker 3D (`profileMarker`) restait actif sur la scène, et la pastille continuait à bouger en interactif sur l'ancienne trace. Fix : appel à `closeElevationProfile()` qui nettoie l'état complet (retire `is-open`, cache marker 3D, dispose géométrie).

### Added

- **Tests removeGPXLayer** : 6 tests pour couvrir tous les cas (fermeture profil dernier layer, mise à jour reste, suppression mesh, id inconnu, bascule activeGPXLayerId, reset à null). Impact : tous les chemins de suppression (route manuelle, imports GPX, enregistrements) dorénavant testés.

## [5.54.2] - 2026-05-07

### Fixed

- **Fuite mémoire Capacitor listeners** : `nativeGPSService.setupListeners()` ne stockait pas les handles retournés par `RecordingPlugin.addListener()`, empêchant le cleanup des 3 listeners (onNewPoints, onLocationUpdate, onServiceStopped). Fix : stockage dans tableau `_listenerHandles[]` et cleanup systématique avant `removeAllListeners()`.
- **Listener orphelin iapService.addListener('message')** : Le listener créé dans `purchase()` pour la modale guest persistait si l'utilisateur naviguait pendant l'attente. Fix : fonction `cleanup()` centralisée + event `pagehide` comme filet de sécurité. Stockage dans `_purchaseCleanup` pour cleanup dans `resetForTest()`.
- **Promesses fire-and-forget silencieuses** : `iapService.initialize()`, `packManager.syncPackPurchases()`, `packManager.mountPack()` n'étaient pas loggées en cas d'échec. Fix : logging DEBUG en cas d'erreur.
- **Erreurs géométrie bâtiments non loggées** : Catch vides dans `buildings.ts` empêchaient de détecter les erreurs de rendu. Fix : warn DEBUG sur `renderBuildingsPBF()` et `createBuildingManualGeometry()`.
- **npm audit : 7 vulnérabilités** : @xmldom/xmldom (3 high), fast-xml-parser + postcss + protocol-buffers-schema (4 moderate). Fix : `npm audit fix` (ajout @xmldom@>=0.8.13, fast-xml-parser@>=5.7.0, etc.). 0 vulnérabilité restante.

### Added

- **Tests haptics, theme, toast, weatherUtils** : Couverture complète des 4 modules manquants. +66 tests (814 total, 90 fichiers).
- **Centralisation clés localStorage** : Nouveau fichier `src/constants/storage.ts` avec 14 clés `suntrail_*` (SETTINGS, PRO, ORS_KEY, ACCEPTANCE_V1, GPS_DISCLOSURE_V1, ONBOARDING_V2, RECORDED_POINTS, CURRENT_COURSE_ID, RECORDING_START_TIME, PACK_STATES, PACK_CATALOG, BATTERY_EXEMPTION, REC_SNAPSHOT_V1, UPSELL_LAST_SHOW). Migré dans 9 modules (state, packManager, nativeGPSService, etc.).
- **Logging ui/mobile.ts** : App listeners (backButton, appStateChange) loggent en DEBUG.

### Changed

- **appInit.test.ts, nativeGPSService.persistence.test.ts** : Mocks `iapService.initialize` et `RecordingNative.addListener` retournent maintenant Promise (au lieu de void) pour être compatibles avec `.catch()` et `.then()`.

## [5.54.1] - 2026-05-06

### Fixed

- **CI release Android (régression v5.53.8)** : Le workflow GitHub Actions ne passait pas `CAPACITOR=true` lors du build Vite, générant des chemins d'assets absolus (`/suntrail_threejs/...`) incompatibles avec la WebView Android. Résultat : page blanche sur mobile (Google Play) alors que les builds Android Studio fonctionnaient. Fix : ajout de `CAPACITOR: true` dans les env du step "Build web (Vite)" de `release.yml`.

## [5.54.0] - 2026-05-06

### Added

- **Freemium multi-tracés GPX** : Remplacement du gate binaire (`state.gpxLayers.length >= 1`) par une logique basée sur l'index. Utilisateurs Free peuvent importer illimité de tracés GPX, mais seul le 1er est sélectionnable/visible 3D/exportable (teasing).
- **Distinction routes manuelles** : Nouveaux champs `isManualRoute?: boolean` dans `GPXLayer` et option dans `addGPXLayer()`. Routes planificateur exclus du comptage des imports GPX (jamais verrouillées en Free).
- **Verrouillage UI par index** : Tracés importés 2+ affichent cadenas + couleur doré en Free. Clic ou sélection → `showUpgradePrompt('multi_gpx')`. Export aussi verrouillé pour multi-GPX.
- **Visibilité 3D conditionnelle** : `initialVisible = forceVisible || isManualRoute || isProActive() || isFirstImport`. Routes manuels + 1er import toujours visibles. Multi-imports masqués visuellement en Free (mais présents en mémoire).
- **Feedback import visible** : Toast de succès après import réussi. Toast + console.error si import échoue (au lieu du silence total).

### Fixed

- **Bug : import GPX bloqué avec route manuelle existante** : Le gate `state.gpxLayers.length >= 1` (ancien code v5.53.x) bloquait l'import du 1er GPX si une route manuelle était en mémoire. Résolu en supprimant le gate et en filtrées les tracés par `isManualRoute`.
- **Export cadenas même pour le 1er tracé Free** : Bouton export montrait cadenas + upgrade prompt pour TOUS les Free. Maintenant : cadenas seulement sur les tracés verrouillés (2+). 1er tracé est entièrement exploitable en Free.
- **Import échoue silencieusement** : Si `addGPXLayer` levait exception, rien n'était affiché. Maintenant : toast + console.error visible.

### Changed

- **gpxLayers.ts** : `addGPXLayer()` signature étendue (`{ silent?, forceVisible?, isManualRoute? }`). Logique visibilité 3D + anti-actif pour tracés verrouillés. Import `isProActive` ajouté.
- **gpxService.ts** : Gate freemium supprimé (ligne ~25). Import autorisé pour tous jusqu'à 10 tracés. Toast succès après ajout. Imports inutilisés supprimés.
- **routingService.ts** : Routes via ORS/Dénivélé passent `isManualRoute: true` à `addGPXLayer()`.
- **TrackSheet.ts** : Refonte `renderLayersList()` — index-based locking + export lock cohérent (seuls tracés `isLocked = true` bloqent export). Catch import silencieux → toast + console.error. Import `lngLatToWorld` supprimé (inutilisé).
- **state.ts** : `GPXLayer.isManualRoute?: boolean` (optionnel pour compatibilité).
- **Tests** : `routingService.test.ts` et `gpxService.test.ts` mis à jour pour v5.54 (appels `addGPXLayer` avec options, gate suppr). 765 tests passent.

## [5.53.10] - 2026-05-06

### Fixed

- **Pastille GPS en 3D** : Offset vertical réduit de +10 à +2 unités monde. L'ancienne valeur créait un décalage de parallaxe visible sous angle oblique, donnant l'impression que la pastille était à côté du chemin.
- **Graphique de profil bloqué à 2fps** : `state.isInteractingWithUI` n'était pas inclus dans `isIdleMode`. Le deep sleep (1.5fps) se déclenchait même lors d'une interaction avec le graphique, bloquant le rendu avant la vérification de `needsUpdate`.
- **Bouton Se connecter / S'inscrire** : Remplace le `btn-secondary` générique et l'emoji 👤 par un design cohérent avec le thème bleu — gradient `var(--accent)`, icônes SVG `ICON_LOG_IN` / `ICON_LOG_OUT` / `ICON_USER`, avatar avec fond bleu. État déconnecté : bouton bleu plein. État connecté : bouton neutre avec icône logout.

### Changed

- **icons.ts** : 3 nouvelles icônes — `ICON_USER`, `ICON_LOG_IN`, `ICON_LOG_OUT`.

## [5.53.9] - 2026-05-06

### Fixed

- **Animation solaire fluide rétablie** : Le passage à `setInterval(200ms)` en v5.53.8 causait une animation saccadée (5 Hz visible). Retour à l'animation rAF-driven (60 fps) avec timer indépendant pour vitesse frame-rate-indépendante. Sun position updated immédiatement avant rendu du même frame.
- **FPS drop après flyTo** : `lastInteractionTime` n'était jamais réinitialisée quand `isFlyingTo = false`, causant un throttle immédiat à 20fps (ou 1.5fps en deep sleep). Grace period de 800ms ajoutée après la fin du vol.
- **Slider figé pendant animation** : `syncUI()` avait un guard `!state.isSunAnimating` qui gelait le slider. Guard supprimé — slider suit maintenant l'heure en temps réel.
- **Avancement du temps en onglet caché** : `setInterval` continuait d'avancer `simDate` quand `document.hidden = true`. Guard `if (document.hidden) return;` ajouté (bien que setInterval soit maintenant supprimé en faveur du rAF).

### Changed

- **Architecture animation solaire** : Déplacée du `setInterval(200ms)` de TimelineComponent vers la boucle de rendu (scene.ts). Accumulateur `sunAnimFractMins` pour précision sub-minute. Subscriber `simDate` n'appelle `updateSunPosition` que hors animation (la boucle de rendu s'en charge pendant animation).
- **Tests** : 7 nouveaux tests pour TimelineComponent (slider, updateSunPosition, button state) et scene.ts (flyTo grace period). Total: 765 tests (757 + 8 nouveaux).

## [5.53.5] - 2026-05-05

### Changed

- **Restructuration panneau Parcours** : Bouton REC/STOP ne change plus de position lors du basculement. Bannière PRO déplacée après les actions (plus avant les stats). Import GPX et liste des tracés masqués pendant l'enregistrement pour réduire la distraction. Nouvel indicateur REC en top bar basé sur CSS (dot animé) au lieu de l'emoji 🔴.

### Fixed

- **Bouton REC sautant visuellement** : La bannière PRO était injectée avant `.track-stats`, décalant tout le contenu vers le bas. Elle est maintenant insérée après `.track-actions`, stabilisant la position du bouton REC/STOP.

### Icons

- **SVG remplace tous les emojis dans la liste des tracés importés** : Les icônes 📈(profil), 👁/🚫(visibilité), 💾(export), ⏱️(durée) et 📥(import GPX) sont remplacées par des icônes SVG Lucide-style. Cohérent avec la modernisation v5.53.8.
- **Locales i18n** : Emojis retirés des clés `track.btn.import`, `track.btn.export` dans les 4 locales (fr, en, de, it). Le test E2E `tracksheet.test.ts` mis à jour pour utiliser `data-visible` au lieu du texte emoji.

## [5.53.4] - 2026-05-04

### Added

- **Paiements web via RevenueCat + Stripe** : Les utilisateurs web peuvent maintenant acheter Pro (mensuel, annuel, lifetime) et les packs pays (Suisse, France Alpes) directement via Stripe Checkout, au lieu d'être redirigés vers Play Store.
- **SDK web RevenueCat** : `@revenuecat/purchases-js` chargé dynamiquement sur web (pas sur Android). App User ID persistent dans localStorage.
- **Cohérence web/Android** : Pack Suisse HD est maintenant **payant sur web** (était gratuit en v5.53.3). Gating des features Pro identique web/Android.

### Changed

- **Masquage offline sur web** : La section "Télécharger zone" est cachée sur web car le stockage OPFS n'est pas disponible dans un navigateur. Les zones restent téléchargeables sur Android.
- **Révocation packs sur web** : `syncPackPurchases()` réinitialise d'abord tous les états `purchased` en localStorage avant de les re-confirmer via RevenueCat. Élimine les auto-unlocks résiduels de v5.53.3.

### Fixed

- **Entrée gratuite Pack Suisse sur web** : Suppression du code qui auto-débloquait Pack Suisse pour tous les utilisateurs web.

## [5.53.3] - 2026-05-04

### Fixed

- **Point profil sur carte** : Le marqueur cyan (sphère 3D synchronisée avec le survol du graphique d'élévation) disparaissait après fermeture et réouverture du panel "Profil et pentes". La création du `profileMarker` était bloquée par le flag `profileInteractionsAttached` qui n'était jamais réinitialisé dans `closeElevationProfile()`. Fix : la création du marker est maintenant placée avant le garde, indépendamment de l'état des event listeners.

## [5.53.2] - 2026-05-03

### Fixed

- **Exemption batterie opt-in** : Au premier démarrage de REC, Android ouvre le dialogue "Désactiver l'optimisation batterie pour SunTrail". Mémorisé dans localStorage — une seule demande. Corrige le kill agressif par OEM (Samsung/Xiaomi/OPPO) qui ignoraient `stopWithTask=false`. Remet la permission `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` retirée en v5.40.14.
- `RecordingPlugin.java` : `requestBatteryOptimizationExemption()` rétablie.
- `nativeGPSService.ts` : méthode + interface TypeScript rétablies.
- `recordingService.ts` : appel opt-in avec guard `localStorage` (une seule fois).

## [5.53.1] - 2026-05-03

### Fixed

- **OEM agressifs (Samsung/Xiaomi/OPPO)** : `onTaskRemoved()` dans `RecordingService` replanifie un redémarrage via `AlarmManager` (1s délai) si l'OS tue le service au swipe. Corrige la perte de trace partielle observée sur certains appareils.
- **Permission `SCHEDULE_EXACT_ALARM`** ajoutée au Manifest pour le redémarrage AlarmManager.

## [5.53.0] - 2026-05-03

### Fixed

- **Foreground Service survit au kill de l'app** : Processus Android séparé `:tracking` pour `RecordingService` + `TrackingActivity`. Communication via Broadcasts (`ACTION_POINTS_UPDATED`, `ACTION_SERVICE_STOPPED`) au lieu d'interface statique cross-processus. État partagé : fichier `rec_state.json` dans `filesDir`. Room SQLite : `enableMultiInstanceInvalidation()` pour synchronisation cross-processus. Impact: GPS continue même après swipe de l'app des recents (v5.52.9 tuait les deux processus).

### Changed

- `RecordingService.java` : Plus d'interface `RecordingCallback` statique. Broadcasts + JSON state file.
- `RecordingPlugin.java` : `BroadcastReceiver` au lieu d'implémentation `RecordingCallback`.
- `AndroidManifest.xml` : Ajout `android:process=":tracking"` sur Service + TrackingActivity.

### Tests

- Tests existants inchangés (744 tests vitest passent).

## [5.52.9] - 2026-05-03

### Fixed

- **Détection forêt globale** : Pré-fetch des tuiles landcover Z10/Z14 avant analyse solaire élimine cache-froid. Fonctionnalité détection forêt maintenant opérationnelle hors Suisse (MapTiler Z10).

## [5.52.8] - 2026-05-02

### Added

- **Détection de forêts dans analyse solaire** : Nouvelle couleur verte (forêt/canopée) dans bande solaire du profil et overlay 3D. Réutilise `isPointInForest()` depuis `landcover.ts` (cache partagé avec arbres 3D). Fallback silencieux si cache froid.
- **Heure estimée au profil** : Survol du graphique d'élévation affiche l'heure d'arrivée estimée (mode hikerTimeline) ou l'heure du slider (snapshot).
- **Info forêt dans panel** : Ligne `🌲 X km sous forêt` sous grille stats si tracé traverse zone boisée.
- **Fix alerte exposition UV** : Forêt exclue du calcul "forte exposition" (pas d'UV direct sous les arbres).

### Fixed

- **Mercator distortion** : Profile.ts corrige écart distance vs route-bar via facteur `stats.distance/cumulativeDist`, rescale aussi les pentes inversement.
- **solarRoute stats** : `sunPct` maintenant = soleil direct / total km (forêt et nuit exclus, vrai % de soleil).

### Tests

- Added 3 tests forestKm (buildAnalysis), total 750 tests.

## [5.52.7] - 2026-05-02

### Fixed

- **Crash solarRoute** : Guards `samples` vide, `originTile` null, `catch (e: any)`→`unknown`.
- **Fuites mémoire** : 8 subscriptions routeManager stockées + disposeRouteManager(), subscribe originTile déplacé dans lifecycle location.ts, dispose Three.js compass + marker profile, MutationObserver TimelineComponent disconnect.
- **Version sync** : `build.gradle` versionName 5.52.5→5.52.7, versionCode 793→794.
- **Script cassé** : `audit:i18n` → `python scripts/audit_i18n.py`.
- **Nettoyage code mort** : Système Overpass mort (135 lignes), `clearAllGPXLayers`, `buildQueue` export.
- **CSS mort** : 287 lignes de classe `rp-*` (Route Planner Sheet) supprimées.

### Added

- **Tests solarRoute.ts** : 25 tests unitaires (sampleRoutePoints, buildAnalysis, cache, mode/speed, gardes).
- **GPX_SURFACE_OFFSET** : Constantifiée dans `analysis.ts`, importée par `gpxLayers.ts` et `solarRoute.ts`.

### i18n

- **de.json / it.json** : 25 clés manquantes ajoutées (`solarRoute.*`, `peaks.*`, `track.stats.duration`, etc.).
- **it.json** : 9 corruptions FR corrigées.
- **en.json** : 2 clés extra de `fr.json` ajoutées.
- **fr.json** : `track.btn.import` et `weather.stat.uvIndex` traduits.

- Sentiers Suisse (SwissTopo) : affichage restreint aux niveaux de zoom 13 et supérieurs (LOD 13+).

## [5.52.6] - 2026-05-02

### Added

- Solar Analysis panel: Instructional hint "Click the terrain first" removed for cleaner UI.

### Fixed

- UI Mobile: Elevation Profile header layout (Title/Analysis button) and stat line.
- UI Mobile: Solar Analysis panel time slider layout and redundancy cleanup.
- Bug: Fixed `ReferenceError: timeBadge is not defined` in Solar Analysis panel.

## [5.52.5] - 2026-05-02

### Fixed

- Test `routingService.test.ts` : expectations `ele` mises à jour après le changement `orsResponseToPoints` (ele forcé à 0).

## [5.52.4] - 2026-05-02

### Fixed

- **D+/D− tracé manuel erroné (823m au lieu de 305m)** : `recalcLayerStatsFromTerrain()` utilisait `getAltitudeAt()` qui retourne 0 pour les tuiles terrain non chargées. L'algorithme d'hystérésis voyait des chutes 400→0→400 et les comptait comme D+ fantômes. Fix : interpolation linéaire des trous d'altitude entre les points valides voisins (résultat immédiat, converge vers l'exact quand les tuiles chargent).
- **ORS elevation supplantait le terrain** : `computeRoute()` utilisait l'altitude de l'API ORS (DEM SRTM) au lieu du terrain local via `_computeDrapedResult()`. Fix : les deux chemins (ORS/OSRM) passent maintenant par `recalcLayerStatsFromTerrain()`.
- **Guard `estimatedTime > 0` bloquant la re-correction** : Le guard ajouté en 4f83e7e empêchait le recalcul correctif après chargement des tuiles. Supprimé — seul le guard `hasRawElevation` est conservé (GPX importé).

## [5.52.3] - 2026-05-02

### Fixed

- **Solar Route — départ optimal** : Double bug dans `analyzeOptimalDeparture()` : (1) utilisait `pt.y ≈ 12` (altitude GPX drappée avant tuiles) → tout détecté comme ombre → score 0% pour tous les créneaux → résultat `00h00 → 0%`. Fix : utiliser `getAltitudeAt(pt.x, pt.z) + 12` comme dans `analyzeRouteSolar()`. (2) Durée parcours hardcodée à 2h pour tous les tracés → heures d'arrivée fausses sur 30-40min. Fix : calculer durée réelle = `totalDistKm / avgSpeedKmh`.
- **Profile interaction mobile** : `setPointerCapture` introduisait des effets de bord. Solution robuste : `touch-action: none` sur le container empêche le browser d'intercepter le scroll natif, donc `pointercancel` n'est jamais déclenché pendant le drag. Revenir à event listeners 9d4b4d4 (sans setPointerCapture).

## [5.52.2] - 2026-05-02

### Added

- **GPX import limit** : Free = 1, Pro = 10. Message toast + haptic quand le max est atteint. Prévient la surcharge GPU/CPU mobile.
- **ORS key UI** : Lien d'inscription (openrouteservice.org) sous le champ clé dans les réglages. Feedback toast à l'enregistrement (validé / invalide).
- **Détection Suisse** : Si les waypoints sont en Suisse sans clé ORS, un toast suggère d'ajouter une clé OpenRouteService pour les sentiers de randonnée.
- **i18n** : Clés `gpx.limitPro`, `routePlanner.toast.invalidKey`, `routePlanner.hint.orsSwiss` ajoutées aux 4 locales (FR, EN, DE, IT).

### Perf

- **Rebuilds redondants supprimés** : `setTimeout(updateAllGPXMeshes, 3000)` retiré de `addGPXLayer` (déjà couvert par le trigger `isProcessingTiles`). Passe de 3 rebuilds par nouveau tracé à 2.
- **`recalcLayerStatsFromTerrain()` skip** : Ne recalcule pas les stats si D+ > 0 et provient de données fiables (GPX importé) ou déjà recalculé (OSRM avec `estimatedTime > 0`). Évite le recalcul inutile lors des rebuilds multiples.

## [5.52.1] - 2026-05-02

### Fixed

- **D+/D− et profil 2D** : Le calcul des stats utilisait `v.y` (position visuelle forcée à 12 en 2D). Utilise maintenant `getAltitudeAt()` directement — indépendant du mode 2D/3D.
- **Stats GPX importés écrasées** : `recalcLayerStatsFromTerrain()` préserve les stats d'origine des GPX importés (qui ont des élévations brutes réelles). Seuls les layers OSRM sans élévation sont recalculés.
- **Pinch-zoom ajoutait des waypoints** : Le long-press détecte maintenant les gestes multi-touch et annule le timer quand un 2e doigt est présent.
- **Parcours non synchronisé** : `TrackSheet` appelle `updateStats()` sur chaque changement de `gpxLayers`, et `updateBar()` est appelée (via `renderBar()`) après mise à jour des stats layer.
- **Inclinomètre caché par route-bar** : Remonté en haut de l'écran via CSS `body.route-planner-active #inclinometer-widget`.

### Changed

- **Refactor** : `recalcLayerStatsFromTerrain()` extrait comme source unique de vérité pour le calcul D+/D− depuis le terrain. Utilisé par `_computeDrapedResult`, `_doUpdateAllGPXMeshes`, etc.
- **D− ajouté** dans la barre (`↓Zm`) et dans la liste des tracés du Parcours.

### Added

- **Limites de distance** : Free = 25 km, Pro = 500 km. Vérifié dans `computeRoute()` avant appel API.
- **Reverse geocode waypoints** : Les noms de lieux sont résolus automatiquement après un long-press, avec cache et throttle 1.5s.
- **Nettoyage code** : `reverseGeocodeWaypoint` mort supprimé, `GPX_SURFACE_OFFSET` unifié à 12.

## [5.52.0] - 2026-05-02

### Added

- Refonte complète du tutoriel d'onboarding (v6.0) :
    - Immersion totale plein écran avec flou d'arrière-plan.
    - Structure en 6 slides pédagogiques.
    - Animations SVG conceptuelles et mockups UI réels.
    - Menu de démarrage actionnable (Explorer, Importer, Chercher).
    - Internationalisation complète (FR, EN, DE, IT).
- Roadmap mise à jour : analyse solaire détaillée sur GPX/manuels planifiée pour la v6.2.

- **Stats OSRM à 0** : Les stats (D+/D-, temps) sont recalculées depuis les points drapés sur le terrain pour les routes OSRM (sans élévation API). Les routes ORS conservent leurs stats API.
- **Auto-flyTo intempestif** : Nouveau paramètre `{ silent: true }` dans `addGPXLayer()`. Les calculs d'itinéraire automatiques n'émettent plus l'événement `flyTo`, évitant le saut de caméra pendant la pose de waypoints.
- **Placement 2D décalé** : En mode 2D, l'intersection se fait avec le plan y=0 au lieu du `findTerrainIntersection` 3D, qui utilisait l'altitude réelle du relief.
- **Profil recouvert par route-bar** : Ajout CSS `body.route-planner-active #elevation-profile` pour remonter le panneau au-dessus de la barre d'itinéraire.
- **Race condition auto-compute** : Compteur de génération annulant les calculs concurrents (2e appel annule le 1er).
- **i18n missing** : Clés `routeBar.computing` et `routeBar.onePoint` ajoutées aux 4 locales.
- **Nominatim conformité** : L'appel raw a été remplacé par `getPlaceName()` via `geocodingService.ts`, respectant User-Agent et rate limits.
- **Filtre d'intersection long-press** : Le long-press ignore les GPX tracks et waypoint-markers existants.
- **D− ajouté à la barre** : Affichage `↓Zm` dans `rb-info`.
- **Inclinomètre caché par route-bar** : Ajout CSS `body.route-planner-active #inclinometer-widget` pour le remonter en haut de l'écran.
- **Code mort** : Suppression de `reverseGeocodeWaypoint` (plus utilisé depuis v5.51.0).
- **Noms de waypoints** : Reverse geocode automatique après long-press via `getPlaceName()`, avec cache et throttle 1.5s.
- **Offset 2D sprites** : Aligné sur `GPX_SURFACE_OFFSET` (12) au lieu de 2.
- **Limites de distance** : Free = 25 km, Pro = 500 km. Vérifié dans `computeRoute()` avant appel API. Clés i18n dédiées.

### Changed

- **Sprite scaling** : Formule révisée `20 × 2^(17-zoom)`. Sprites plus grands à bas LOD (160@14) vs (80@14) avant, masqués en dessous de LOD 14. Hauteur flottante proportionnelle.
- **D+ API ignoré** : ORS conserve ses stats d'élévation API. OSRM recalculé depuis le terrain drapé.

## [5.51.2] - 2026-05-02

### Fixed

- **Sprites adaptatifs** : Échelle basée sur le zoom (formule `20 × 2^(16-zoom)`) pour visibilité à tous les niveaux. À zoom 10-12 (vue 2D), sprites de 1.2km visibles ; à zoom 16+, 20-30m. Élimine l'invisibilité en mode 2D et adapte automatiquement.
- **Stats unifiées (route bar = Parcours)** : `computeRoute()` retourne maintenant `layer.stats` (haversine distance, D+ hystérésis, temps Munter) au lieu des valeurs API. Ancien temps ORS (1h28 pour 7.4km/590m) était irréaliste ; Munter (3h05) cohérent partout.

## [5.51.1] - 2026-05-02

### Fixed

- **Parallaxe sprites + LOD** : Ajout subscribes à `originTile` + `ZOOM` + `IS_2D_MODE` + `isProcessingTiles` pour que `rebuildMarkers()` soit appelée quand le contexte change. Les sprites suivent maintenant le pan de caméra et s'adaptent lors du changement de LOD.
- **Sprites flottants en 2D** : `getAltitudeAt()` retourne l'altitude exagérée (~2400m) mais en 2D le terrain est à y=0 → sprite utilisait `h + 18` (flottait massivement). Fix : `h = state.IS_2D_MODE ? 0 : getAltitudeAt(...)`.
- **Boucle bouton illisible** : Checkbox native cachée (opacity:0, width:0), label stylé comme pill-bouton clair. CSS sibling selector `#rs-loop:checked + .rs-loop-btn` pour l'état actif.
- **Stats Parcours 0.00 km** : `buildGPXCompatibleData` assignait le même timestamp ISO à tous les points → `cleanGPSTrack` les considérait comme doublons (< 2 points unique) → distance=0. Suppression du champ `time` ; fallback `i*1000` dans `addGPXLayer` garantit l'unicité.

## [5.51.0] - 2026-05-02

### Changed

- **UX planificateur "zero-mode"** : Suppression du mode planificateur et de l'onglet "Itinéraire". Appui long 500ms sur la carte = waypoint posé directement, sans activation préalable. Feedback visuel SVG (cercle qui se remplit). La route se calcule automatiquement (debounce 800ms) dès 2 waypoints.
- **Markers 3D cliquables** : Chaque waypoint est représenté par un sprite Three.js orange numéroté (●1 ●2…) placé sur le terrain. Un tap dessus le supprime.
- **Route bar simplifiée** : Boutons [⚙ Réglages] + [✕ Effacer] — plus de [+ Tap] ni [▶ Calculer]. La barre se masque automatiquement quand un menu est ouvert.
- **Panel réglages inline** : Profil + boucle sur une seule ligne. Liste des waypoints avec boutons ↑↓✕ pour réorganiser ou supprimer. Clé ORS toujours accessible.
- **Trace unique** : `computeRoute` remplace la trace précédente au lieu d'en ajouter une nouvelle — plus de doublons dans "Parcours".

### Added

- `src/modules/routeManager.ts` — module centralisé : markers 3D, auto-compute, gestion barre

### Removed

- `RoutePlannerSheet.ts`, `route-planner.html` — remplacés par `routeManager.ts`
- `state.isPlacingWaypoint`, `state.isRoutePlannerActive` — notion de "mode" supprimée

## [5.50.0] - 2026-05-01

### Added

- **Planificateur d'itinéraire mondial (GRATUIT)** : Nouvel onglet "Itinéraire" dans la navbar. Moteur de routing OpenRouteService `foot-hiking` (avec clé gratuite) + fallback OSRM `foot` (sans clé). Profils : Randonnée, Marche, Vélo, VTT.
- **Waypoints clic carte** : Ajout par clic sur la carte (mode placement), suppression, inversion, boucle retour au départ. Géocodage inverse automatique des waypoints via Nominatim.
- **Rendu 3D automatique** : Réutilisation du pipeline GPX existant (`gpxLayers.addGPXLayer`) — tracé TubeGeometry drappé sur le terrain, stats distance/D+/D-/temps Munter, profil d'élévation.
- **Boucle (↻)** : Option checkbox pour créer un itinéraire aller-retour (A → B → A).
- **Clé ORS** : Saisie optionnelle dans le panel. Stockée dans localStorage. Sans clé, routage via OSRM gratuit.
- **Tests** : 34 nouveaux tests (routingService 27, RoutePlannerSheet 6, state 5 mis à jour).

### Fixed

- **UI Planificateur** : CSS complet dans le thème de l'app (design tokens, glass-morphism, accent).
- **NaN dénivelé** : Correction du parsing ORS — `ascent`/`descent` lus depuis `properties.*` au lieu de `properties.summary.*`.
- **Clic carte bloqué** : L'overlay du sheet n'intercepte plus le mode placement — le sheet se ferme temporairement pendant le clic, se rouvre après.

## [5.40.40] - 2026-04-30

### Added

- **GPX Track : épaisseur zoom-based Komoot** : La trace s'agrandit en dézoomant et s'amincit en zoomant, via formule exponentielle `base × 2^(18-ZOOM)`, cap à 200m (import) / 250m (enregistrement). Fonction partagée `computeTrackThickness()` dans `gpxLayers.ts`.
- **Rebuild épaisseur sur mobile** : `touchControls` dispatche désormais `controls.dispatchEvent({ type: 'end' })` quand le doigt se lève → le `controls.end` handler recalcule le zoom et reconstruit les tracés à la bonne épaisseur.
- **Materials cachés** : Matériau du tracé enregistré mis en cache (`getRecordedMaterial()`) — plus de `new Material` à chaque mise à jour GPS.

### Fixed

- **STOP/Save bloqué sur A53 STD** : Le géocodage réseau (`getPlaceName`) ne bloque plus l'affichage du modal d'enregistrement. Le nom fallback (date locale) s'affiche immédiatement, le géocodage tourne en arrière-plan. Ajout d'un `try/catch` global pour éviter l'UI freeze.
- **Profil d'élévation : touch inactif sur mobile** : Ajout `touch-action:none` sur le conteneur du profil et exclusion de `isInteractingWithUI` du deep sleep — le curseur suit maintenant le doigt en continu.
- **Profil d'élévation : performance** : Recherche binaire O(log n) au lieu de linéaire O(n) dans `onMove`.
- **Rebuild GPX robuste** : `_doUpdateAllGPXMeshes` utilise `for...of` + `try/catch` par layer (`.map()` précédent faisait échouer tous les layers si un seul plantait).
- **Surface offset GPX** : `GPX_SURFACE_OFFSET = 12` utilisé partout (`drapeToTerrain`, `addGPXLayer`, rebuild) au lieu du 30 hardcodé qui causait du Z-fighting.
- **E2E Search** : Correction du bug où le route handler Playwright interceptait `geocodingService.ts` (Vite ajoute `?t=...`), résolu en utilisant `pathname` au lieu de `href` pour la détection `.ts/.js`.
- **Dette technique** : `gpxDrapePoints` supprimé (31 lignes en doublon de `drapeToTerrain` de `analysis.ts`). Import `getAltitudeAt` retiré de `gpxLayers.ts`.

### Housekeeping

- **.gitignore** : Nettoyé des caractères binaires corrompus, ajout `coverage/`.
- **Artefacts supprimés du tracking git** : `coverage/`, `playwright-report/`, `test-results/` retirés du suivi de version.

## [5.40.39] - 2026-04-30

### Fixed

- **Pentes monde entier** : Suppression de la double correction de latitude dans le shader GLSL (`Tile.ts`). La normal map était déjà corrigée dans le worker (`tileWorker.ts` via `pixelSize × cos(lat)`), mais le shader multipliait une seconde fois `normal.y` par `latFactor`. Résultat : une pente réelle de 30° en Suisse (46°N) s'affichait à ~40°. L'erreur augmentait avec la latitude. Fix : suppression de `* uLatFactor` dans les shaders vertex et fragment.

## [5.40.37] - 2026-04-30

### Added

- **Tests (Audit)** : +54 tests unitaires couvrant `gpxService`, `acceptanceWall`, `gpsDisclosure`, `onboardingTutorial`, `workerManager`.
- **Couverture** : Passage de 47.5% à ~51% de lines coverage.

### Fixed

- **Warning Vitest** : `vi.mock("./scene")` déplacé au top-level dans `init_integrity.test.ts` (prépare compatibilité future).
- **E2E Flaky Chromium** : 4 tests E2E stabilisés (weather sheet, connectivity sheet, GPX toggle, trial) via `waitForTimeout`, `scrollIntoViewIfNeeded`, timeout explicite.

### Chore

- **TypeScript strict** : 20 erreurs TS `unused-vars` éliminées dans les nouveaux tests.
- **Docs** : Mise à jour CLAUDE.md.

## [5.40.36] - 2026-04-30

### Fixed

- **Android Notifications** : Le bouton "Arrêter REC" de la notification ne fonctionnait pas sur Galaxy A53 (One UI). Forçage d'une réinscription systématique du BroadcastReceiver à chaque `onStartCommand()`.
- **Profil GPX** : La croix de fermeture du panneau "Profil d'élévation & Pentes" était inactive. Ajout du handler `click` manquant.
- **Profil 2D** : Le point GPX était saccadé en mode 2D (render loop en idle). Ajout de `isInteractingWithUI = true` pendant l'interaction souris/touch sur le graphique.
- **Profil (Listeners)** : Les event listeners `pointermove/pointerdown/...` s'accumulaient à chaque ouverture du profil. Ajout d'un flag guard `profileInteractionsAttached`.

## [5.40.35] - 2026-04-30

### Fixed

- **Menus (High/Ultra)** : Correction de la transparence (glassmorphism) — uniformisation de l'opacité (0.95) pour une lisibilité constante en mode portrait et paysage, quel que soit l'appareil.
- **Worker Timeouts** : Timeout passé de 15s à 45s pour éviter les faux positifs sur les grandes files d'attente (ultra preset, 625 tuiles).
- **Worker Load Balancing** : Ajout du least-loaded scheduling avec cap à 4 tâches concurrentes par worker + file d'attente. Évite la saturation intra-worker et les timeouts en cascade.
- **Vegetation Crash** : Race condition corrigée dans `createForestForTile()` — pendant `await landcoverPromise`, `dispose()` pouvait nullifier `pixelData`. Double null-guard ajouté.
- **Render Loop** : Recompute du `sharedFrustum` déplacé dans le bloc `needsUpdate` (plus exécuté pendant le deep sleep).

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Added

- **Inclinom├¿tre R├®actif** : Distance d'anticipation r├®duite ├á 8m pour une lecture imm├®diate et fid├¿le en mode suivi.
- **Support Rotation GPX** : Redessin automatique du profil d'├®l├®vation GPX lors du basculement portrait/paysage pour assurer une visibilit├® compl├¿te du trac├®.

### Fixed

- **Inclinom├¿tre (Crash)** : Correction d'une erreur de r├®f├®rence sur `ANTICIPATION_DISTANCE_M`.
- **UI Inclinom├¿tre** : Harmonisation de l'affichage (tout en %) et persistance du panneau de d├®tail.
- **Positionnement UI** : D├®calage intelligent de 120px au-dessus de la barre de temps.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Fixed

- **Swiss 3D Buildings** : Passage au Zoom 14 pour les donn├®es vectorielles SwissTopo, garantissant des empreintes de b├ótiments individuelles pr├®cises et corrigeant les effets de "blocs urbains" g├®n├®ralis├®s.
- **Building Density** : Correction du bug de quota de b├ótiments et augmentation de la limite ├á 500 objets par tuile pour les zones denses.
- **Hydrology & Vegetation** : Alignement de la pr├®cision vectorielle sur le Zoom 14 en Suisse pour une coh├®rence g├®ographique totale.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Fixed

- **Recorded Track Cleanup** : Correction du bug o├╣ la trace rouge (REC) persistait apr├¿s avoir ├®t├® effac├®e.
- **Altitude Consistency** : Harmonisation de l'altitude de survol (surfaceOffset) ├á 12m pour tous les trac├®s (GPX et REC) dans tous les modes pour ├®viter les disparit├®s de visibilit├® 2D/3D.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Fixed

- **Mode Toggle Correction** : Suppression syst├®matique des objets 3D (Signalisation, B├ótiments, For├¬ts) lors du passage 2D/3D pour garantir leur plaquage imm├®diat ├á la bonne altitude.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Changed

- **Architectural Stabilization** : Finalisation du d├®coupage modulaire (GPX, Init, Environment) pour la v6.0.
- **Improved Testing** : Correction des types de tests et extension de la couverture ├á 609 tests unitaires.
- **Performance** : Optimisation de la VRAM via des mat├®riaux partag├®s pour les trac├®s GPX.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Added

- **Extended Unit Testing** :
    - `appInit.test.ts` : Validation de la s├®quence orchestr├®e de d├®marrage.
    - `gpxLayers.test.ts` : Test de la simplification RDP adaptative selon les presets de performance.
    - `ui.test.ts` : Refonte pour s'aligner sur la nouvelle architecture modulaire.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Added

- **Integrity Testing** : Introduction de `environment.test.ts` pour valider la structure du graphe de sc├¿ne (Lights, Fog, Sky). Pr├®vient les r├®gressions visuelles silencieuses lors des refactorisations 3D.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Fixed

- **3D Visuals Fix** : Restauration de la luminosit├® solaire et des ombres port├®es suite ├á la modularisation de l'environnement.
    - Correction de l'ajout de la lumi├¿re directionnelle et de sa cible ├á la sc├¿ne 3D.
    - Harmonisation de l'activation du ShadowMap avec l'├®tat global.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Changed

- **Engine Modularization** :
    - **Environment Service** : Extraction de la gestion de l'atmosph├¿re (Ciel, Brouillard dynamique, Lumi├¿res) de `scene.ts` vers un nouveau module `environment.ts`.
    - **Scene Cleanup** : R├®duction de la complexit├® de `scene.ts`, recentr├® exclusivement sur l'orchestration du rendu et la physique de la cam├®ra.

## [5.40.32] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added uHasNormalMap check in fragment shader to ensure slopes only display when data is ready.

## [5.40.31] - 2026-04-29

### Fixed

- UI/UX: Fixed transient red flashes on tiles during rapid zoom/dezoom when slope shading is enabled.
- Rendering: Added `uHasNormalMap` check in fragment shader to ensure slopes only display when data is ready.

## [5.40.30] - 2026-04-29

### Fixed

- Precision: Fixed 30┬░ slope shading accuracy using latitude correction (correcting ~30% error in Alps).
- Rendu: Slope shading now works in 2D mode (Pixel-Perfect Fragment Shader).
- Performance: Fixed dark tiles at low zoom levels by restoring optimized material selection.
- 3D/Inclinometer: Fixed inclinometer accuracy using latitude correction; restored perfect 3D tree/house positioning.
- Stability: All tests pass (613/613).

## [5.40.29] - 2026-04-29

### Changed

- **Architecture Refactoring (v6.0 Preparation)** :
    - **Modular GPX Engine** : Extraction de toute la logique de gestion des trac├®s GPX (rendu 3D, mat├®riaux partag├®s, simplification RDP adaptative) de `terrain.ts` vers un nouveau module `gpxLayers.ts`.
    - **App Orchestration** : Cr├®ation de `appInit.ts` pour centraliser la s├®quence d'initialisation complexe (Services, UI, Sc├¿ne), transformant `ui.ts` en un point d'entr├®e l├®ger.
    - **Cohesion & SRP** : R├®duction de la dette technique en appliquant le principe de responsabilit├® unique (SRP) aux modules fondamentaux du moteur.

### Fixed

- **Test Stability** : Adaptation de la suite de tests (604 tests) pour valider la nouvelle structure d'imports et les espions de modules.
