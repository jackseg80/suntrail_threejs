# Reprise — capture brute et tri sur PC

- Objectif : qualifier le coût sur A53 de la capture complète préparée localement,
  avant une comparaison contrôlée des normales RG/gardes. Three.js reste le moteur.
- Base Git : `68fa3c80c3c7428d8fa99cd75b81ecbbd3091ea8`. Nouveaux APK/lanceur dans
  `normal-capture-apks-prepared-2026-10-13`, sans nouveau worktree ni code produit.
- Contrat : schéma brut 2, restitution canonique 1 sur PC, capture téléphone 5 ms,
  attente totale 60 s, erreurs bloquantes, référence puis candidat 30 s chacun.
- Sources locales réutilisées seulement après vérification SHA ; anciens APK et
  campagnes préservés. Nouvelle invocation `--authorized-normal-raw-capture-pilot`.
  `pilot/run.mjs` vérifie qualification et empreintes avant toute action ; interdit
  tout retry si `pilot/run-1` existe. Ne pas importer/exécuter les CLI de préflight
  pour des tests locaux : seules les fonctions inertes et les mocks sont utilisés.
- État au 13 octobre : deux APK signés/vérifiés, deux apps minifiées démarrées ;
  41 tests Node et cinq Python. Démarrage n'est pas qualification du terrain/FPS.
  Aucun accès ADB ni installation dans la préparation. Sources et preuves petites
  archivées sous `docs/research/experiments/normal-capture-apks-prepared-2026-10-13`.
- Prochaine action après commit et autorisation précise : vérifier appareil/état,
  sauvegarder l'entrant et ses réglages/données actuellement présents, lancer une
  seule fois ce nouveau pilote, analyser aussi transfert/tri, restaurer exactement.
  Installation distincte requise par `CLAUDE.md` ; aucun push ou publication.
