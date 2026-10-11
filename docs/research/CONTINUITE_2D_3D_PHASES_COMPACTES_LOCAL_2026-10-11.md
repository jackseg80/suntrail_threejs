# Continuité 2D→3D : lecture compacte des phases, 11 octobre 2026

Le prototype local de collecte est validé. Il lit les seules phases utiles des tuiles actives, sans recopier l'historique global, les ressources, l'environnement ou les statistiques du cache. **La référence applicative reste retenue ; le candidat de continuité n'est pas intégré. Aucun gain de moteur ou résultat A53 supplémentaire n'est revendiqué.**

Ce lot répond à la [limite observée sur l'A53](CONTINUITE_2D_3D_CONTROLE_ALLEGE_A53_RESULTATS_2026-10-11.md) : le dernier contrôle d'admission avait pris 5,6 ms pour un plafond de 5 ms, dont une copie détaillée à 3,6 ms. Le budget n'est pas relevé. Les campagnes natives précédentes restent consommées et leurs preuves sont vérifiées inchangées.

## Prototype et périmètre

Le changement proposé ajoute `phaseSummary(traceIds)` à l'API de diagnostic et un helper `summarizeTilePhases`. Le sélecteur accepte au plus 128 identifiants entiers positifs uniques. Il effectue un accès à la Map par identifiant demandé et lit au plus 256 événements par trace sélectionnée. Un identifiant absent/évincé ou incohérent entraîne une erreur ; rien n'est ignoré pour fabriquer un départ comparable. Diagnostics désactivés : aucun détail de trace antérieure n'est renvoyé.

Le résultat détaché contient un numéro de schéma et, par trace, son identité, sa clé, son mode, sa provenance `cacheOnly` et six bits de phases cumulées : début de chargement, cache mémoire, envoi au worker, retour du worker, échec et destruction. Les bits conservent la sémantique des présences d'événements dans le contrôle précédent. La lecture ne modifie ni les traces, ni les files, ni les charges et ne conserve pas une deuxième copie permanente des diagnostics.

Le contrôle local de basculement utilise ce résumé, vérifie son schéma, ses identités et ses clés exactes et conserve les autres critères : opacité réelle, préparation non envoyée au worker, ensembles de phases/grille identiques, profil et pose finie à 0,001 m près, bouton disponible et découvert. Le budget de 5 ms, l'attente maximale de 20 s et la cadence de 100 ms sont conservés. Les fenêtres courtes peuvent donc toujours être manquées ; cela clôturerait l'essai sans conclusion comparative.

L'API de copie détaillée existante reste inchangée, pour les preuves après le passage. L'ancien APK n'expose pas la nouvelle lecture : le prototype refuse explicitement ce cas, sans repli sur une copie complète qui réintroduirait le coût. **De nouveaux APK Diagnostic, avec la même instrumentation sur référence et candidat, seront nécessaires avant un essai natif.** Aucun coordinateur d'installation compatible ni nouvelle qualification APK n'est produit ici.

Les sources applicatives, workers, builds et APK existants sont inchangés. Le code proposé est une copie isolée dans les outputs et un patch de deux fichiers, destiné au diagnostic. La dépendance cache du laboratoire est un double de test ; elle ne fait pas partie du patch produit. Le contrôle de compatibilité TypeScript du projet utilise en mémoire les deux fichiers proposés avec la vraie arborescence applicative et ses vraies dépendances, sans écrire dans `src/`.

## Validation et portée des chiffres

- `npm run check` du laboratoire passe : types, formatage, ESLint et compatibilité du patch avec les **328 fichiers TypeScript** du projet en mémoire.
- `npm test` du laboratoire passe : **16 tests**, dont les cinq tests historiques du diagnostic et onze nouveaux contrôles. Ils vérifient notamment les 64 combinaisons des six phases, les événements manquants/évincés, les limites, le détachement et l'absence de lecture des ressources/statistiques du cache.
- **25 tests du contrôle de basculement** passent, avec refus des anciens APK, des schémas inconnus et des réponses de traces inexactes, plus les critères de sécurité et d'admission précédents.
- **10 contrôles Chromium** passent : bouton/obstacle/attente, phase seule qui change, observateur étranger conservé et lecture de l'API isolée réellement compilée. Les tuiles et le drapeau natif de la fixture sont synthétiques, et sa dépendance cache est un double de test.
- Le patch final a été appliqué et comparé au prototype dans une copie locale hors du contexte Git du produit. Les cinq espaces Git, les sources qualifiées et les APK antérieurs sont revérifiés préservés.

Sur le jeu synthétique de 2 000 traces, dont 45 demandées, le résumé renvoie **45 traces et 3 420 octets**, contre **2 000 traces et 1 927 192 octets** pour le diagnostic complet. La lecture compacte ne consulte pas les statistiques du cache ; les tests de sélection empêchent également toute lecture des événements des 1 955 traces historiques non demandées.

Les trente lectures alternées dans Chromium donnent une médiane murale de 0,5 ms pour la copie complète et une médiane arrondie à 0 ms pour le résumé, avec p95 respectifs 1,2 et 0,1 ms. La résolution du chronomètre et les données synthétiques interdisent d'en faire un facteur d'accélération. Le cache est simulé et aucun GPU/rendu SunTrail, téléphone, pic RAM, FPS ou énergie n'est mesuré. Ces chiffres justifient la réduction de collecte ; ils ne certifient pas que toute admission A53 restera sous 5 ms.

Les premiers reçus non concluants restent conservés : le cache temporaire Windows a empêché le démarrage de la première suite ; l'import de la vraie arborescence dans la copie isolée créait deux déclarations globales de l'API ; un premier patch utilisait des chemins Windows non normalisés. La validation finale utilise un cache accessible, un double de test pour le module isolé, une vérification TypeScript virtuelle avec les vraies dépendances et le patch `diagnostic-phase-summary-v2.patch`. Les sources produit n'ont pas été corrigées pour ces problèmes du laboratoire.

## Fichiers et prochaine action

Répertoire exécutable : `outputs/progressive-terrain/loading-phase-summary-local-2026-10-11/`. Qualification : `qualification-local.json` ; preuves : `module-tests-final.json`, `local-tests.json`, `browser-checks.json`, `project-types.json`. Patch final : `diagnostic-phase-summary-v2.patch`, limité à `src/modules/tileDiagnostics.ts` et au nouveau `src/modules/tileDiagnosticPhases.ts`.

[Archive de revue](experiments/phase-summary-2026-10-11) : sources proposées, contrôles, patch et preuves avec manifeste SHA-256. Exécuter les outils dans les outputs d'origine ; les imports et scripts de laboratoire supposent cette arborescence et les dépendances locales déjà installées.

La prochaine action est **locale** : préparer des APK Diagnostic appariés exposant cette API, conserver exactement l'APK entrant et éviter toute copie inutile du pack. Les APK devront être contrôlés avant de proposer une nouvelle comparaison et son autorisation distincte. Aucun test appareil n'est lancé avec les APK actuels incompatibles, et aucun gain d'affichage du produit n'est revendiqué à ce stade. La qualification générale de formatage du produit conserve ses sept écarts historiques documentés ; le check vert ci-dessus concerne ce laboratoire, pas une remise à niveau de tous les fichiers du produit.
