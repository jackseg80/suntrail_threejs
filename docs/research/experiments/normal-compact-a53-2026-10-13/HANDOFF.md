# Reprise — pilote compact A53 clos

- Objectif : comparaison contrôlée RG/gardes, Three.js conservé. Base native
  `28b5f6a2039b686917bc3611ca7808bd5084730b`, pilote précisément autorisé.
- `normal-compact-apks-prepared-2026-10-13/pilot/run-1` consommé, aucune relance.
  Référence installée, première tentative complète 2D rejetée à 6,2 ms/5 ms,
  cache 5,2 ms. 18 observations légères, maximum 0,8 ms ; attente 10940 ms.
- Aucun cache complet admis, 3D, contenu compact, candidat, fenêtre ou trace.
  Aucun gain mémoire/FPS, pas de décision de promotion ; compact SHA validé PC
  mais coût/détection complets A53 toujours ouverts.
- Restauration le 13 octobre 2026 à 13:58:06 Suisse : six vérifications vraies,
  APK entrant SHA d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331,
  fichiers sauvegardés exacts, production/Progressive préservés, Diagnostic arrêté.
- Résultats et petites preuves archivés, privés exclus ; sources qualifiées et
  cinq espaces Git préservés. Aucun push/publication ; commit du lot de résultats.
- Prochaine action locale : profiler les opérations internes du manifeste complet
  du cache et préserver toutes les gardes, seuil 5 ms inchangé. Aucun téléphone
  requis pour cette analyse, nouvel essai uniquement après correction qualifiée
  et autorisation propre aux APK futurs. Ne pas confondre maxFullMs=0 sans sample
  avec coût zéro ; message d'échec conservé contient 6,2 ms.
