# Reprise — référence 3D et contenu compact prêts en local

- Base Git `d7ef54c2c04f2f1bc9eebfba49db9d540b731bed`, Three.js conservé,
  RG/gardes non promu, aucun gain FPS/PSS. Dernier 2D A53 clos/restauré, coût 5 ms
  au premier échantillon, cache 65/45 actives ; aucune marge native garantie.
- Nouveau lanceur référence seule : 2D complète → 3D/cadrage/couverture ≥95 % →
  empreinte compacte entière → résidence identique aux bornes. Aucun candidat/
  trace/fenêtre. Adaptateur natif historique octet exact, preuves 3D avant empreinte.
- 5 ms brut, 60 s par collecte, transport 4 Mio, couverture 1500 ms ; contenu
  160 entrées/4 Mio ressource/384 Mio cumulés/30 s et témoins 4 Mio conservés.
  Marqueur sha256-32 exigé, compteurs de relecture/classes/budgets vérifiés sur PC.
- 52 tests Node, pages/I/O simulées, syntaxe/ESLint/format sémantique ; dépendances
  qualifiées réutilisées après SHA. Six vérifications de restauration exigées.
- APK existant 654684650 octets, SHA
  76086d202439ee87bb2994364434050b340e75830135cb7c06391ef59d02311e,
  signature/manifest/pack exacts, actifs relus ; aucun nouveau APK/téléphone/worktree.
- `qualification-native.json` propre à ce lanceur lie revue/snapshot/contenu/APK.
  Ancienne liaison 2D intacte. Native prêt techniquement, essai non autorisé,
  `pilot/run-1` inexistant. Ne pas appeler le CLI natif pour vérifier en local.
- Après accord propre au parcours, A53 vérifié/backup actuel, flag unique
  `--authorized-reference-3d-compact-content`. Arrêt sur garde, restauration
  entrant/fichiers sauvegardés et six contrôles, production/Progressive préservés.
- Pas de relance de campagne consommée, seuil relevé, purge/GC ou promotion.
  Aucun push/publication ; cinq espaces et sept fichiers étrangers préservés.
