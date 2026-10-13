# Reprise — APK Diagnostic canvas et pilote prêts

- Objectif : poursuivre l'admission de méthode après l'arrêt du précédent pilote
  à l'empreinte d'une image de type inconnu. Three.js reste le moteur, RG/gardes isolé.
- Base Git `c27240fc18744714720a50077d9d9eaf9fc7fe5e`. Dossier préparé
  `normal-canvas-apks-prepared-2026-10-13`, aucun nouveau worktree ni code produit.
- Deux APK signés/vérifiés ; 546 contenus natifs/67 fichiers web exacts chacun,
  workers/Three inchangés. Démarrage minifié et contrat canvas inclus vérifiés.
- 44 tests Node et cinq Python : contenu/sauvegardes, arrêts, capture, nettoyage,
  restauration et persistance 3D. Qualification locale canvas précédente réutilisée
  après ses SHA : pixels/mutations et garde des classes, 4 Mio de témoins maximum.
- Capture téléphone 5 ms, attente/capture/tri 60 s ; empreinte 30 s. État 3D et
  couverture enregistrés avant empreinte ; budgets/type/contenu invalides arrêtent.
- Aucun téléphone, installation, trace, gain produit ou autorisation native dans
  cette préparation. `pilot/run-1` inexistant ; ancien pilote de capture brute clos.
- Prochaine étape après commit et autorisation précise : état actuel A53, backups
  actuels, invocation unique `--authorized-normal-canvas-content-pilot`, restauration
  exacte et analyse des contrôles. Ne pas appeler les CLI natifs sans cette autorisation.
  Pas de push/publication ; aucune intégration des normales compactes décidée.
