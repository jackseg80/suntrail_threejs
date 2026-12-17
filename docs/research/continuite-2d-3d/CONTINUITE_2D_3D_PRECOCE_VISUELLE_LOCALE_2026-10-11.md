# Continuité précoce 2D→3D — preuve visuelle locale

**Le prototype conserve bien les images disponibles, mais ne garantit pas
un remplacement sans trous. Cette version est close sans intégration ni nouveau
test A53 recommandé.** Three.js, la caméra corrigée et le zoom 2D déjà adoptés
restent la référence. Ce lot exécute le banc défini dans le
[bilan du plan](BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md), sans modifier le produit.

## Banc et population

Chromium/WebGL avec SwiftShader, vrais modules terrain, Tile, shaders, index
physique et cache applicatif. Réutilisation de la copie qualifiée du prototype,
seul terrain.ts différent de la référence ; 361 entrées source/configuration
et preuves antérieures revérifiées. Aucune copie d’application, de pack ou
d’APK, aucun appel ADB. Les 2 034 tests et 17 contrôles WebGL antérieurs du
code inchangé restent applicables, sans répétition de leur campagne.

Grille **synthétique** 9×5 de 45 tuiles, zoom14, résolution64, balanced/range5,
Swisstopo ; textures Terrain-RGB 1×1 et couleurs identifiables. Vue perspective
300×300, profondeur logarithmique, caméra fixe identique dans chaque paire.
Les neuf tuiles centrales couvrent la vue. La géométrie de cette grille et
la pose ne reproduisent pas le cadrage natif de l’A53.

- Départ parcellaire : une vraie image centrale, six tuiles en statut loading,
  38 autres inachevées. Dans cette vue, l’image couvre 10 000 pixels sur 90 000.
- Départ couvrant : neuf images couvrent les 90 000 pixels de la vue, six
  tuiles loading et 30 autres inachevées. La grille reste donc partiellement chargée.
- Passage par le vrai rebuildActiveTiles, puis admission **manuelle** des
  remplacements de mêmes clés. Attente de 20 secondes **simulée** par les
  incréments d’animation. Aucun stockage, worker ou chargement Android mesuré.
- Comparaison avant premier relief, après livraison partielle, puis à
  convergence ; altitudes uniformes −200, 0 et +200 m dans les essais couvrants.
  Seule la hauteur du relief change entre ces contre-épreuves locales.

L’admission et les livraisons manuelles sont identiques entre variantes.
Cela prouve la parité du banc, pas celle des requêtes réelles en navigation.

## Résultats en pixels

Les PNG sont reconstruits indépendamment de la lecture WebGL dans la revue,
puis recomptés. Blanc = RGB supérieur à245 sur les trois canaux, dans le canvas
entier ; rouge = image ancienne, bleu = véritable remplacement synthétique.
Ce canvas contrôlé n’est pas une mesure de couverture générale de SunTrail.

| Scénario                             | Blanc initial | Blanc avant premier relief, référence → candidat | Blanc au remplacement partiel, référence → candidat | Détails bleus visibles, identiques A/candidat |
| ------------------------------------ | ------------: | -----------------------------------------------: | --------------------------------------------------: | --------------------------------------------: |
| Une image disponible, relief −200 m  |        80 000 |                                  90 000 → 80 000 |                                     80 880 → 71 072 |                                         9 120 |
| Vue initiale couverte, relief −200 m |             0 |                                       90 000 → 0 |                                      62 735 → 3 309 |                                        27 265 |
| Vue initiale couverte, relief 0 m    |             0 |                                       90 000 → 0 |                                          60 000 → 0 |                                        30 000 |
| Vue initiale couverte, relief +200 m |             0 |                                       90 000 → 0 |                                        60 600 → 600 |                                        29 400 |

Avec une seule image, le candidat évite sa disparition, mais **80 000 pixels
restent vides avant le relief**. Aucun pixel hors de la couverture initiale
n’est inventé. Conserver l’image ne signifie donc pas afficher une carte complète.

Quand la vue est déjà couverte, le candidat évite son effacement initial.
Cependant **3 309 pixels blancs à−200m** et **600 à+200m** réapparaissent après
le remplacement partiel ; la contre-épreuve plane conserve zéro blanc. Le
critère fixé « zéro trou pendant le remplacement » reste en échec pour les
deux cas non plats. Il n’est pas remplacé par un seuil de95% après observation.

Le code libère un fond quand le remplacement de même clé est chargé, réel et
a fini son fondu ; il ne vérifie pas sa couverture projetée à l’écran. Le
changement de projection du relief par rapport au fond plat est compatible
avec les bandes observées et le résultat des contre-épreuves. Cela situe une
limite locale du mécanisme, sans attribuer tous les trous du terrain réel à
cette seule cause. Conserver plus longtemps tous les fonds n’est pas un
correctif qualifié : cela changerait leur coût et leur durée de vie.

![Remplacement partiel à−200m : bandes blanches, nouveaux détails bleus et fond rouge conservé](experiments/early-continuity-visual-2026-10-11/visual-v4/covered-candidate-partial.png)

Les quatre images finales référence/candidat sont identiques par SHA256,
avec zéro blanc, zéro fond retenu, mêmes 45 rasters physiques, hauteurs et
positions. Les détails nouveaux restent visibles : mêmes nombres de pixels
bleus dans chaque paire, sans masquage par les fonds. Le relief négatif en
cours de fondu se mélange aussi au fond sans réutiliser une fausse altitude.

## Ressources et contrôles

**75 contrôles fonctionnels réussissent**. Les trois gardes visuelles de
continuité couvrante donnent deux échecs et un succès. Le dernier processus
termine avec le code1 attendu pour ces deux échecs, **sans erreur de page,
de shader ou de requête externe**. Le résultat global n’est pas déclaré vert.

Les images retenues quittent l’index physique ; les hauteurs restent inconnues
avant les vraies données puis prennent exactement la valeur Terrain-RGB.
Les six sorties réelles du prototype sont vérifiées sur cette grille partielle :
échec du remplacement, retour2D, départ des clés, changement de source, LOD et
reset. Chaque propriétaire de texture créé est libéré exactement une fois.
Huit cycles de rendu partiel/complet reviennent chacun au même compteur GPU
d’une texture interne restante. Ce n’est ni une mesure de RAM native, ni une
garantie de navigation indéfinie sans fuite.

Les contrôles syntaxe, format et lint des nouveaux scripts sont propres.
Aucun contrôle global du produit relancé ou annoncé vert : les sept défauts
de formatage hérités persistent. Sources principales et prototype inchangés,
cinq espaces Git et travaux sans rapport préservés ; navigateur et serveur fermés.

Les tentatives et leurs sources sont conservées :

- visual-v1 : imports dynamiques du banc, garde de construction bloquée avant
  mesure ; remplacés par des imports explicites normalisés par Vite.
- visual-v2 : 33 contrôles passent, puis arrêt sur le véritable défaut visuel
  de 3 309 pixels blancs. Cet échec n’est pas effacé ni requalifié.
- visual-v3 : diagnostic distinct à trois hauteurs, gardes visuelles toujours
  en échec ; 72 contrôles passent, puis assertion du fondu simulé échoue.
  Le banc avait forcé l’opacité après un fondu terminé sans réactiver la
  transparence. Seul cet état synthétique est corrigé, pas le produit.
- visual-v4 : diagnostic terminé, 75 contrôles fonctionnels, gardes visuelles
  conservées et échouées aux mêmes 3 309/600 pixels ; tous les nettoyages exécutés.

## Décision et suite

Clore **cette version** du prototype de continuité2D→3D. Son bénéfice de maintien
est démontré localement, mais il ne remplit pas l’objectif de raffinement sans
trous ; les essais natifs antérieurs n’établissaient pas non plus un gain
utilisateur reproductible. Pas d’intégration, d’APK reconstruit ou de nouvelle
campagne téléphone pour cette version. Les corrections caméra et zoom2D sont
distinctes et restent acquises.

La prochaine action indépendante du plan est **locale** : auditer les
propriétaires et représentations du relief parent résident (étape4), pour
savoir si un partage pourrait supprimer de vraies copies tout en conservant
exactement interpolation, altitudes et restauration. Les constats du cache
compressé F ou de la texture K ne constituent pas cette qualification.
Avant tout prototype, préciser les octets effectivement dupliqués et le
contrat d’échantillonnage ; ne pas relancer les campagnes closes F/K/I/J.

Ce banc ne prouve aucun gain FPS, vitesse de chargement, picPSS, autonomie,
confort tactile ou couverture native à95%. Il ne clôt pas le plan global.
Preuves : [qualification et revue](experiments/early-continuity-visual-2026-10-11/qualification-final.json)
et [manifeste](experiments/early-continuity-visual-2026-10-11/manifest.json).
