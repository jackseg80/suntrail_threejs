# Contrôle d'éclairage du banc — correction locale, 20 octobre 2026

Le banc utilise maintenant une sonde explicitement éclairée et vérifie que sa
texture d'éclairage est réellement utilisée par le programme graphique et
allouée sur le GPU. Les deux variantes passent les contrôles locaux, avec des
images exactement identiques aux images admises avant correction. La correction
sur A53 n'est pas encore qualifiée : aucun téléphone utilisé dans ce lot.

## Changement et portée

Le premier essai natif s'était arrêté avant le terrain : zéro texture contre une
attendue dans une sonde sans lumière. La version installée de Three.js utilise
la table DFG pour le calcul de l'éclairage physique. Une élimination de cette
ressource par le compilateur graphique reste une hypothèse, pas une cause
confirmée sur A53. Le contrôle non éclairé conserve d'ailleurs une texture sur
SwiftShader ; l'écart natif n'est pas reproduit localement.

Le nouveau pilote, dans une copie distincte, ajoute une lumière ambiante et une
lumière directionnelle à la sonde, avec une caméra explicite. Avant libération
de la sonde, il vérifie : DataTexture DFG_LUT, dimensions 16×16, format RG et type
HalfFloat, programme WebGL existant, sampler `dfgLUT` actif et texture WebGL
vivante. Après libération, l'attendu reste exactement une texture et zéro
géométrie. Il n'a pas été remplacé par zéro ni par une tolérance.

Chaque cycle de terrain vérifie la même ressource partagée sur les quatre
matériaux et exactement treize textures et une géométrie. Ces lectures sont en
phase d'admission, en dehors des fenêtres de rendu. L'ordre fixe des quatre
tuiles, le profil réel Suisse et les huit différences du candidat restent
inchangés. Sources produit et Android préservées. Aucun réglage utilisateur,
contrôle d'image ou budget de capture de 5 ms n'est modifié.

## Vérification

- Six cycles : référence et candidat, premier chargement, reprise avec cache puis
  reconstruction après libération. Images et framebuffers identiques entre les
  cycles, entre les variantes et à la référence antérieure. Une capture a aussi
  été inspectée visuellement.
- Six fenêtres de douze rendus : aucun chargement, réponse ou contrôle lourd
  dans les fenêtres. Vingt refus de concurrence/phase maintenus.
- Six refus supplémentaires sur des ressources réelles volontairement invalidées :
  géométrie encore vivante, mauvais nom de texture, ressource absente, allocation
  GPU absente, programme sans sampler DFG et allocation supplémentaire. Le cas
  positif est réadmis après restauration de ces conditions de test.
- TypeScript du pilote référence et candidat, contrôles des nouveaux scripts et
  builds Web réussis. Les contrôles spécifiques restent distincts du produit.
- Produit : 172 fichiers, 2015 tests réussis ; TypeScript et lint réussis.
  `npm run check` reste en échec sur les sept problèmes de formatage préexistants,
  sans correction de ces fichiers dans ce lot.

Le premier lancement des tests produit dans le bac à sable a échoué avant leur
exécution sur un refus de renommage de fichiers temporaires. Le navigateur déjà
installé était également inaccessible depuis ce contexte. Les exécutions finales
hors bac à sable passent ; les traces initiales sont conservées. Le premier
contrôle des types avait refusé deux accès à des propriétés `unknown` ; ils ont
été remplacés par des lectures vérifiées, et les cas graphiques sont inclus dans
les contrôles TypeScript finaux. Les builds et essais graphiques ont été refaits
après cette correction. Aucun téléchargement de navigateur ou dépendance.

## Suite et limites

Préparer les assets Android et les APK Banc avec ce nouveau pilote, puis vérifier
leurs contenus et signatures avec la clé locale dédiée conservée. Les APK
antérieurs restent inchangés ; aucun APK nouveau n'est créé ici. Une mise à jour
ultérieure du Banc déjà installé nécessitera un accord concret distinct, après
préparation. Aucun effacement implicite de son état.

Three.js reste le moteur retenu. Coût réel de capture, comportement du nouveau
contrôle sur A53, isolation native complète et comparaison de vitesse/CPU/PSS/
énergie restent ouverts. Les fenêtres locales ne sont pas une mesure de gain.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-lighting-local-2026-10-20/`,
notamment `lighting-control.ts`, `fixed-bootstrap.ts`, `lighting-cases.json`,
`browser-tests-fixed.json` et `quality.json`. Les versions initiales et leurs
limites sont conservées séparément. Archive compressée :
`experiments/isolated-bench-lighting-local-2026-10-20/manifest.json`.
