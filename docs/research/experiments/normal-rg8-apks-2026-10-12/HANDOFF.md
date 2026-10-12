# Reprise — Diagnostic RG — 12 octobre 2026

Objectif : terminer l'étape 7 locale, avant l'admission native A53.
Deux builds web virtuels et deux APK réutilisent la coque Diagnostic vérifiée,
sans copie de dépôt ni Gradle. La référence conserve le produit courant.
Le candidat ajoute uniquement les huit sources RG/pool et la garde Three ;
le bridge de diagnostic est identique hors étiquettes de variante.

Vérifié : TypeScript complet des deux applications ; 2 015 tests complets réussis ;
deux smokes construits ; 67 fichiers web et 546 charges natives par APK ; signature
debug Diagnostic et alignement 16 Kio ; pack Suisse v6 canonique sans compression.
Les APK font 654 676 369 octets chacun. Aucun accès téléphone, installation ou push.

Fichiers utiles : assembly.mjs, main-source-pins.json, native-source-reuse.json,
tests-full-v2.json, independent-apk-check.json, apk-verification.json, PROTOCOL.md,
reference/packaging.json et candidate/packaging.json. Les APK portent
`suntrail-normal-reference-diagnostic.apk` et `suntrail-normal-candidate-diagnostic.apk`.
Consulter le rapport documentaire avant tout test.

Incidents : la suite initiale sans plugin PWA a 2 échecs/2 010 ; la suite corrigée
réussit 2 015. Le premier script ZIP modifiait ZipInfo en mémoire et arrêtait le
candidat après une référence vérifiée ; copy.copy corrige l'offset, un test de
régression préserve deux lectures du donneur. La référence est réutilisée par
empreinte, pas reconstruite. Les négatifs et leurs sources sont conservés.

Ouvert : coût natif du snapshot, couverture réelle, ombres complètes, frames
présentées, pics/rétention PSS, admission et campagne A53, confirmation S23.
Le smoke sans réseau ne constitue pas une preuve de terrain natif. Les seuils
128 tuiles/5 ms sont des gardes de mesure, pas une qualification de leur coût.

Prochaine action : obtenir l'autorisation pour l'installation de ces nouveaux APK,
puis vérifier l'A53 et sauvegarder/restaurer exactement le Diagnostic entrant et
les réglages. Commencer par une paire fonctionnelle courte ; le protocole exige
une preuve de couverture et de présentation avant une campagne prolongée. Les
autres variantes et campagnes closes restent inchangées. Ne pas reconstruire
les APK si leurs empreintes et les sources sont inchangées.

Commit et reçus après revue à compléter ; garder uniquement ces APK finaux et
réutiliser l'APK entrant comme restauration lors d'un test autorisé.
