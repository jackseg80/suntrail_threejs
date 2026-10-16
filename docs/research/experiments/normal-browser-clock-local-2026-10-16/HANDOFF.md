# Reprise — lecteur navigateur préparé, admission native absente

- Base 70c7e087. reader.mjs : BrowserClockReader + Evidence, aucun accès à l'import.
  Pas de SDK ADB/appareil/forward, navigation ou commande libre. Ne pas lancer de
  nouveau pilote ni réexécuter un ancien pilote consommé.
- WebSocket page CDP 127.0.0.1, URL locale mode=test, frame/contexte unique/epoch
  attendus. Page.getFrameTree, Runtime.enable, expression sample() fixe uniquement.
  Vérifie URL avant/après, domaine, monotonie, contexte détruit ; ferme sur erreur.
- Préparation 1 s, lecture 250 ms, évaluation CDP 200 ms. Persistance comprise dans
  le contrôle au retour, mais fsync non préemptible. Fermer la connexion ne prouve
  pas l'arrêt de toute exécution distante. Coûts/perturbations restent non qualifiés.
- ws local 8.21.1, pas d'installation. 19 fichiers épinglés ; bufferutil/utf-8-validate
  absents et refus s'ils apparaissent. Messages 16 Kio, total reçu 256 Kio,
  64 requêtes, 128 événements, fichiers 32 Kio et magasin 512 Kio ; refus des excès.
- Reçus d'observation provisoires ; une présence de fichier ne remplace pas le
  retour accepté du callback. Dossier neuf, originaux préservés, double panne explicite.
- Une seule horloge Node createHostClock fournie aussi au collecteur d'ancres.
  Ne pas mélanger Node hrtime et Python perf_counter. PSS en passages séparés.
- 12 tests passent (tests-qualified.tap). Première tentative EACCES en bac à sable
  conservée ; exécution locale normale avec serveurs simulés. Délais/erreurs,
  stockage lent, concurrence, commandes interdites et changements de document testés.
- installed-browser-final/result.json : vrai Chromium, document minimal possédé,
  runtime d'horloge original, deux lectures + huit ancres, rechargement même epoch
  refusé, zéro erreur de page. BOOTTIME synthétique, aucune fenêtre A53/FPS/PSS.
  Premier essai installé également conservé ; profils temporaires supprimés.
- Suite produit 2015 tests/172 fichiers et TypeScript passent ; sept défauts de
  formatage préexistants, preuve ESLint précédente réutilisée sources inchangées.
- Rapport docs/research/NORMALES_LECTEUR_HORLOGE_NAVIGATEUR_LOCAL_2026-10-16.md.
- Prochaine action : assemblage local du futur conducteur, prérequis/arrêts et
  séparation PSS/fluidité. Attribution cible Android, compatibilité WebView A53,
  bornes physiques, coût/neutralité et manifeste initial 5,6 ms > 5 ms restent ouverts.
  Aucun APK/pilote natif justifié par ce seul lot.
