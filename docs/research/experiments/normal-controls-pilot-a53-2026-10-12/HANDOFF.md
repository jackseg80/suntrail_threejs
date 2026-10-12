# Relais du pilote A53 — 12 octobre 2026

Pilote autorisé exécuté depuis `6f09cc3b`. Référence installée, admission 2D passée
avec 65 entrées/45 actives et coût maximal 3,2ms. Arrêt sur garde de coût du
snapshot résident pendant la préparation 3D ; durée exacte de l'échec absente.
État d'entrée 3D encore en chargement (`processing=true`). Aucune fenêtre de
30s, trace fraîche, PSS ou installation du candidat. Pas d'évaluation de gain.

Restauration complète des APK et des fichiers sauvegardés vérifiée à
2026-10-12T19:41:29Z : six contrôles vrais, Diagnostic arrêté, production et
Progressive préservés. Tars/settings privés dans le `run-1` du lot préparé,
hors Git. Aucun APK/pack supplémentaire copié ; récupération entrante réutilisée
après égalité SHA. Les cinq espaces Git et sources produit sont préservés.

La campagne `normal-measurement-pilot-prepared-2026-10-12/run-1` est consommée.
Ne pas la relancer, vider les caches ni augmenter le seuil 5ms. Three.js reste
le moteur ; candidat RG/gardes isolé et gates mémoire/fluidité ouvertes.

Prochaine action locale : étudier un contrôle léger de fin de chargement 3D
avant le manifeste complet, et conserver coût/phase precise en cas d'erreur.
Préparer et tester le nouveau contrat avant éventuelle installation distinctement
autorisée. Ne pas attribuer l'échec actuel au candidat ou à un coût précis absent.
Rapport : `docs/research/NORMALES_PILOTE_CONTROLES_A53_2026-10-12.md`.
