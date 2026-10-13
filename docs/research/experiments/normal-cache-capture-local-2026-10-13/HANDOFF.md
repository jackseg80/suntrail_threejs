# Reprise — coût du contrôle cache en local

- Base Git `f132d845dd0811f276462f278df98dabe3252b7e`, sources produit inchangées.
  Dernier pilote A53 clos/restauré : première tentative 2D 6,2 ms, cache 5,2 ms,
  plafond 5 ms. Aucun contenu compact/3D/candidat/fenêtre, aucune relance autorisée.
- Banc local : recherches Map divisées par deux mais gain du premier appel
  irrégulier ; 100 cas minifiés, trois classes de rasters, deux layouts A53
  reconstruits et tailles 160/512. Cause A53 et taille du cache au refus inconnues.
- Piste `capture.mjs` non sélectionnée pour APK ; option `lookupProbe` fausse.
  Assembly par défaut conserve le manifeste existant et raccorde `snapshot.mjs`.
- Snapshot réussi identique. Après dépassement uniquement : tailles cache/actives/
  fading + marqueur refus, O(1), sans parcours/horloge en plus. Budget 5 ms et
  collecte 60 s inchangés, contenu compact SHA et décodeurs inchangés.
- 19 cas Node, six vrais modules par variante, TypeScript zéro diagnostic,
  formatage sémantiquement identique, syntaxe/ESLint. Pas d'A53, nouveau APK,
  GC forcé, purge ou gain général de rendu/RAM. Profils desktop non natifs.
- Cinq espaces et sept fichiers étrangers préservés ; preuves publiques
  compressées, aucun gros binaire, push ou publication.
- Suite locale : préparer le lanceur avec le complément d'erreur seulement,
  décider d'une prochaine mesure native bornée après APK vérifiés/autorisés.
  Ne pas reconstruire pour la piste Map ni rejouer une campagne consommée.
