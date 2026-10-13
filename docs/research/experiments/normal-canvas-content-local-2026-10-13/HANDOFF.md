# Reprise — lecteur canvas et preuves 3D validés localement

- Objectif : lever l'arrêt de préparation des empreintes avant comparaison RG/gardes.
  Base Git `346d87dc72776ee71e05f384bcf437e8529d72f4`, moteur Three.js conservé.
- Reader : ImageBitmap / canvas HTML / OffscreenCanvas explicites, propre canvas
  de lecture, types refusés identifiés dans l'erreur. Témoins des pixels mutables
  limités à 4 Mio au total ; passe synchrone finale, classes des propriétaires
  complètes/identiques exigées entre variantes. Budget de contenu 30 s et limites
  antérieures conservés ; cette nouvelle limite peut arrêter un état riche en canvas.
- Adaptateur 3D : résidence et couverture enregistrées avant empreinte. Persistance
  échouée bloque ; couverture rejetée reste enregistrée. Aucun run.mjs natif nouveau.
- Vérifié le 13 octobre : 44 tests Node, 23 module/contenu par variante, 35 tests
  Chromium par variante, TypeScript/syntaxe/ESLint et cinq espaces préservés.
- Type d'image exact du dernier arrêt A53 encore inconnu. Pas de téléphone, APK,
  trace, PSS/FPS, changement produit ou nouvelle autorisation native dans ce lot.
- Fichiers utiles : reader.mjs, content.mjs, assembly.mjs, pilot/native.mjs,
  pilot/persistence.test.mjs, review.json et rapport NORMALES_CANVAS_CONTENU_LOCAL.
- Prochaine action : raccorder le lanceur complet, nouveau protocole/flag et
  APK corrigés, vérifier minification/native avant demande précise d'installation.
  Ne pas relancer normal-capture-apks-prepared-2026-10-13/pilot/run-1, consommé et restauré.
