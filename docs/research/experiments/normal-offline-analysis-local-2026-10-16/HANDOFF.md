# Reprise — comptage raccordé localement, admission native toujours absente

- Base `ccc9806f`. Outil : `outputs/progressive-terrain/normal-offline-analysis-local-2026-10-16/analyze.py`.
- Nouveau programme hors ligne ; import inerte, aucun ADB/APK/collecteur. Ne pas
  appeler l'ancien `normal-camera-pair.../pilot/analyze.py` ni un pilote consommé.
- Chaîne : requête avec SHA trace/origine déclarée → alignement réutilisé → cinq
  requêtes fixes via lecteur SHA épinglé → processus/horloges/bornes/liens vérifiés →
  `frame_window.account_bounds` → `frames.summarize` → JSON conditionnel.
- Compte des tokens de présentation dédupliqués sur deux enveloppes ; pas des RAF,
  ni du temps GPU. P95 intérieur/extérieur descriptifs, sans borne du vrai p95.
- Origine APK/source seulement déclarée. Durée de vie du processus inconnue si
  dates nulles. Paramètres physiques 2 ms/100 ppm non qualifiés ; alignement actuel
  borné à 35 s, refus de 60 s intentionnel. Toutes admissions natives/perf/PSS à faux.
- Sortie exclusive, refus conservé avec phase, pins des entrées/lecteur/helpers,
  CSV à en-tête exact, limites de taille/lignes/durée. Exécution explicite :
  `python -B analyze.py request.json NEW_OUTPUT_DIRECTORY` depuis son dossier.
- 16 tests Python passent (tests-validated.log). Oracle séparé de 81 fenêtres,
  SQL SQLite, corruption/provenance, adaptateur de fichiers synthétique complet.
- schema_smoke.py a été consommé une fois : cinq requêtes lisent une trace historique
  intacte avec le vrai lecteur, sans analyse de fenêtre ni réhabilitation de campagne.
  278 lignes extraites ne signifient pas 278 présentations comptées.
- Suite produit : 2 015 tests/172 fichiers passent hors bac à sable ; tentative
  initiale EPERM sans test conservée. TypeScript et ESLint passent. Contrôle global
  de formatage toujours bloqué par sept fichiers préexistants ; sources inchangées.
- Rapport : docs/research/NORMALES_ANALYSE_PRESENTATIONS_LOCALE_2026-10-16.md.
- Raccordement clos localement. Pré-requis encore ouverts : coût natif initial
  (dernier manifeste 5,6 ms > 5 ms), horloges physiques/attribution complète,
  calibration instrumentation/préparation, PSS attribué et conducteur futur.
  Aucun nouvel APK justifié par ce lot ; pas besoin du téléphone pour sa préparation.
