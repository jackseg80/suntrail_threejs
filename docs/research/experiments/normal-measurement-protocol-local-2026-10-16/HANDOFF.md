# Reprise — protocole fixé, préparation native non prête

- Base `5a5afc41`. Lot documentaire : aucun runtime, APK, appareil ou benchmark.
- Le rapport `NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md` fixe trois étapes :
  A, admission technique sur référence seule (30 s) ; B, calibration (cinq paires
  de 60 s par question) ; C, comparaison seulement après A/B admis, avec les cinq
  répétitions de 60 s par scénario du plan. Ce document n'est pas un lanceur.
- Le dernier manifeste à 5,6 ms reste refusé sous le plafond de 5 ms. Six contrôles
  de restauration positifs ; aucune fenêtre ou comparaison de candidat admise.
- Garde et réglages qualifiés localement ; ils ne changent pas ce contrôle initial.
- B distingue le garde ajouté au calcul de pose commun, la trace et le collecteur
  avec un indicateur indépendant, les effets de préparation avec des états d'entrée
  prouvés sans dupliquer dans le témoin le traitement évalué.
- Marge technique prospective : les cinq écarts, pour chaque indicateur requis,
  doivent tenir dans ±1 %, incertitudes comprises. Aucun acquis de calibration
  A53, de neutralité universelle ou d'autorisation de régression du produit.
- PSS futur : cadence 1 s, six relevés sur au moins 5 s, étendue ≤1 % de la médiane
  positive, attente maximale 60 s sans GC forcé. Plateau stable ne signifie pas
  retour au niveau sans préparation. Attribution et coût restent à qualifier.
- La trace historique de 70 s ne couvre pas automatiquement une fenêtre de 60 s
  et ses contrôles. Les paramètres 2 ms/100 ppm ne sont pas des bornes physiques
  mesurées. Une nouvelle capture bornée doit être préparée avant usage.
- Aucun nouvel APK justifié. `nativePilotReady`, `candidateComparisonReady`,
  `performanceQualified` et `memoryComparisonAdmitted` restent à `false`.
- Prochaine action locale : nouvel analyseur hors ligne inerte raccordant
  `frame_window.account_bounds` et l'attribution de `frames.py`, avec provenance,
  fixtures et refus des données incomplètes. Ne pas exécuter l'ancien analyseur
  natif ou un pilote consommé ; conserver les admissions natives à `false`.
- Pas de répétition des suites produit inchangées ni de tests recopiant seulement
  ce protocole documentaire. Vérifier les sources et la préservation des cinq
  espaces de travail, archiver les petites preuves et commiter ce lot sans push.
