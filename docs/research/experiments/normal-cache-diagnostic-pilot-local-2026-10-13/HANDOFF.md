# Reprise — diagnostic de référence 2D, préparation locale

- Base Git `82cbacad2f56a47a11d205dc9afa670824f9cb68`. Three.js conservé,
  RG/gardes isolé, aucun gain natif. Dernier pilote compact clos/restauré.
- Nouveau lanceur `pilot/pilot.mjs` : référence seule, une collecte 2D, aucun
  candidat/3D/contenu/trace/fenêtre ; 5 ms, 60 s partagés et transport 4 Mio.
- `failure-telemetry.mjs` interprète les compteurs après refus, borné et strict.
  Ancien A53 demeure ancien sans cache count ; erreur brute conservée. Réussites
  inchangées, budget non relevé, aucune relance favorable ou admission partielle.
- 48 tests Node, vrai adaptateur/snapshot avec I/O simulées ; erreurs/sauvegardes/
  nettoyage et six contrôles de restauration, syntaxe/ESLint/format sémantique.
  Preuves des trois lots précédents réutilisées après SHA, cinq espaces préservés.
- Aucun APK/téléphone, `pilot/run-1` et `qualification-native.json` absents.
  `nativeExecutionReady:false`, installation future non autorisée.
- Prochaine action locale : un seul APK de référence avec observateur par défaut
  `normal-cache-capture-local-2026-10-13/assembly.mjs` (lookupProbe faux), le qualifier
  et lier `qualification-native.json` à la revue courante et au SHA snapshot.
- Nouveau flag `--authorized-cache-counts-reference-2d` seulement après autorisation
  propre à cet APK et état A53 actuel. Anciennes campagnes/qualifications refusées.
- Entrant et fichiers sauvegardés à restaurer exactement, production/Progressive
  préservés ; ne pas promettre cookies/caches hors sauvegarde. Pas de push/publication.
