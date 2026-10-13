# Reprise après pilote A53 du lecteur canvas

- Objectif : admission de méthode avant comparaison RG/gardes, Three.js conservé.
  Base `15ddcc4215addcf108da6090436d5302df009a7e`, autorisation spécifique reçue
  pour ces deux APK et ce pilote. `normal-canvas-apks-prepared-2026-10-13/pilot/run-1`
  est désormais consommé ; aucune relance.
- Vérifié le 13 octobre : référence 2D 65/45 (captures max 4,1 ms), 3D 120/55
  (max 2,2 ms), états complets stables. Couverture terrain réelle 100 % en 45,7 ms.
  Résidence, coûts hôte 3D et couverture conservés avant l'empreinte.
- Arrêt : témoins mutables >4 Mio dans le lecteur, compteur/classes exacts non
  enregistrés. Le lecteur reconnaît des canvas ; contenu complet non admis.
  Aucun candidat/trace/fenêtre/PSS/gain produit ; seuil conservé.
- Entrant restauré à 13:14:17 Suisse, six checks exacts. Sources, cinq espaces
  et sept fichiers étrangers préservés. Données privées seulement au dossier natif,
  petites preuves sous docs/research/experiments/normal-canvas-a53-2026-10-13.
- Fichiers utiles : review.json, reference-2d-residence.json, reference-3d-residence.json,
  six bruts, reference-coverage-before-content.json, erreur et restauration.
- Prochaine action locale : alternative de vérification mutable sans conserver
  tous les pixels simultanément, mêmes critères/limites ; instrumenter compteur
  et classe en cas de refus. Évaluer avant nouvel APK/pilote distinct ; pas de
  seuil relevé, purge ou GC. Téléphone inutile pour cette préparation.
