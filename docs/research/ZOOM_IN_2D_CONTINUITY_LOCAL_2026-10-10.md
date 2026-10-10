# Continuité de la carte 2D pendant un zoom avant

Date : 2026-10-10. Base : **f909fb009797be83222f061aa76617ea4c826450**, correction caméra déjà intégrée. Moteur Three.js conservé.

## Décision

**Candidat qualifié localement, conservé comme patch expérimental ; pas activé dans le produit.** La suite est une préparation Diagnostic puis une comparaison ciblée sur l'A53 avant décision d'intégration. Ce lot ne constitue ni un gain global de fluidité/mémoire ni une qualification du relief 3D.

## Défaut et correction proposée

Le zoom arrière attend déjà le parent de remplacement. Au zoom avant, l'ancienne image disparaît après 2,5 secondes même si les enfants ne sont pas chargés. Deux tests reproduisent cette disparition et le maintien inutile du fondu pendant l'attente sur la référence.

Le candidat retient uniquement les images plates déjà chargées pendant un zoom avant en mode 2D. Il attend les descendants **effectivement demandés**, avec mesh, fondu terminé et véritable image plutôt qu'un aplat de secours. Il reprend ensuite le fondu existant. Aucun parent grossier, chargement d'aperçu, nouvelle géométrie ou changement de concurrence n'est ajouté. L'ancienne tuile reste hors de l'index physique, conformément au retrait existant.

Les enfants demandés sont actualisés à chaque changement de vue. Un ancien fond sans enfant demandé est libéré ; un autre zoom libère la précédente génération en attente, et reset/changement de source nettoient les ressources. L'attente seule ne demande aucune frame. Le chemin 3D conserve son comportement actuel.

Cette hypothèse est plus étroite que les prototypes B–J rejetés : elle ne crée aucune demande de parent ou de payload supplémentaire et ne modifie pas le budget de construction.

## Preuves locales

- **2 015 tests réussis** dans une exécution complète, dont 13 nouveaux cas de continuité, sources, reset, zooms rapides, changement de mode et demandes inchangées.
- TypeScript, ESLint sur tout src, format des deux fichiers modifiés, compilation standard et budget du bundle réussis. Le contrôle global conserve exactement les **sept défauts de format préexistants**, tous byte-identiques à la base ; il n'est pas entièrement vert.
- Chromium, vrais Tile.buildMesh et shaders WebGL, textures synthétiques de couleurs distinctes, profondeur logarithmique comme dans SunTrail, chargements rendus volontairement indisponibles. Le temps d'attente de 20 secondes est **simulé**, pas une durée réelle de téléchargement.
- Image de 320 × 320 pixels : après l'attente, référence **102 400 pixels vides**, candidat **0**. Avec trois enfants sur quatre : référence **25 600 vides**, candidat **0**, avec **76 800 pixels détaillés** et **25 600 de l'image précédente**. Les détails ne sont donc pas masqués par le fond retenu.
- Demandes de tuiles identiques aux quatre étapes ; six appels de charge admis dans chaque variante. L'image finale PNG est byte-identique et le fond précédent a été libéré.
- Sur les 200 appels simulés d'animation : référence 24 demandes de poursuite du fondu avant sa frame de libération, candidat aucune pendant l'attente. Ce compteur ne mesure ni FPS, ni coût GPU, ni consommation sur téléphone.

## Limites et prochaine étape

SwiftShader dans Chromium ne représente pas le GPU du téléphone. Les textures, l'attente, la vue et les couleurs du banc sont contrôlées ; le chargement et la précision du relief réel, les ombres, la navigation complète, la PSS et le confort tactile ne sont pas qualifiés par ce lot. Les anciennes textures restent vivantes plus longtemps : la mémoire et le coût du dessin doivent être comparés sur l'appareil, même sans nouvelle requête.

Préparer A/candidat dans Diagnostic avec la même base caméra, les mêmes assets/packs et réglages. Comparer un zoom 2D pendant un chargement lent : image réellement présentée, convergence finale, requêtes, réactivité et mémoire. Vérifier aussi retour 3D et nettoyage. Installation uniquement avec autorisation distincte ; production et Progressive préservés, puis restauration de A et des réglages. Ne pas annoncer un nouveau moteur ou un gain de vitesse global.

## Reprise et conservation

Le [patch qualifié](fixtures/zoom-in-2d-continuity-2026-10-10.patch) contient uniquement terrain.ts et ses 13 tests. Son application à la base est vérifiée avec git apply --check ; il n'a pas été appliqué au checkout principal.

Preuves et copie de travail : outputs/progressive-terrain/loading-zoom-in-continuity-local-2026-10-10/. Fichiers utiles : qualification-final.json, handoff-final.json, preservation-before.json, full-tests-v6.json, candidate-check-v3.log, candidate-build-v1-result.json, visual-results-v3.json, run-visual.mjs et les PNG référence/candidat. La caméra reste le seul changement produit adopté de cette campagne. Le patch et ce bilan seront versionnés par un commit local conformément à l'autorisation de commits après lots validés ; aucun push, tag, APK, installation ou publication dans ce lot.

## Préparation Android qualifiée — 2026-10-10

Les deux APK Diagnostic sont maintenant construits et admis. La référence **A utilise aussi la caméra corrigée** ; ce nouvel A ne doit pas être confondu avec l'ancien Diagnostic d6948358 installé lors des campagnes précédentes. La différence produit A/candidat est exclusivement terrain.ts, identique au patch local qualifié. Le fichier ajouté est son test de continuité.

Les dix étapes build/assets/budget/sync/Gradle réussissent. Lint Debug et dix tests Android existants passent. Les APK ont le même certificat connu, le même paquet com.suntrail.threejs.diagnostic / 5.92.2-diagnostic / 920, le même pack Suisse v6 non compressé, les mêmes workers et les mêmes DEX/bibliothèques natives. Tous les assets APK correspondent byte pour byte à leur build. Un pont de diagnostic commun limité au mode test est inclus, sans code d'expérience solaire.

- A : SHA-256 c47e1c42b0452fcd8a318de2a55c7855afdebc01af6d0fc62d3430b655ae4615.
- Candidat : SHA-256 ff7d626785287ccd66cc313c819a7790dc11edf10ad6cc8e295361dc78d71d88.

Le coordinateur et ses garde-fous sont préparés ; douze tests locaux passent, sur fixtures synthétiques : neuf cas de restauration et trois tests du nouveau pilote (erreur de geste, conflit de wrapper temporaire, autorisation invalide). Cela ne constitue pas une mesure appareil.

Protocole borné : A/candidat avec retard temporaire contrôlé de cinq secondes, puis candidat/A en chargement naturel ; quatre observations de 30 secondes après zoom, avec captures Android, PSS application + WebView, ressources retenues et convergence. Les deux passages naturels comprennent aussi un retour 2D/3D. Le retard injecté prouve un comportement sous attente, jamais une accélération réelle. Le zoom CDP n'est pas un geste physique ni un avis de confort humain. L'APK **initialement installé** et les réglages exacts seront restaurés, contrôlés sur deux redémarrages avec délais de persistance de 5 + 15 secondes. Les caches et les autres applications sont préservés.

Artefacts et relais : outputs/progressive-terrain/loading-zoom-in-continuity-android-prepared-2026-10-10/ ; lire qualification-prepared.json, apk-verification.json, PROTOCOLE_ET_REPRISE.md, run-comparison.mjs et le dernier handoff-final.json. Les cinq checkouts sont préservés pendant la préparation. Au dernier inventaire ADB, aucun téléphone connecté. **Aucune installation, adoption produit, mesure A53, publication ou push dans cette préparation.** Prochaine action : branchement/déverrouillage et accord distinct d'installation/comparaison, puis analyse avant toute décision d'intégration.
