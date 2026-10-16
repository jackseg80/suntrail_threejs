# Reprise — conducteur local, 16 octobre 2026

Objectif : assembler la référence en local sans relancer les campagnes natives fermées.

Décisions : Three.js conservé ; parcours fluidité/PSS séparés ; seuil 5 ms intact ; aucune entrée native ni comparaison candidat.

État vérifié : 12 tests ciblés, cinq replays persistants, 2 015 tests produit/172 fichiers ; TypeScript valide, sept défauts de formatage antérieurs. Premier échec d'alignement conservé, marges de 20 ms rétablies. Annulation, erreurs doubles et restauration conditionnelle testées. Lignes de présentation, BOOTTIME et PSS restent synthétiques.

Fichiers : driver.mjs, fixture.mjs, fixture_bridge.py, driver.test.mjs, replay.mjs, qualification-local.json et review.json. Rapport : docs/research/NORMALES_CONDUCTEUR_LOCAL_2026-10-16.md. Archive légère dans docs/research/experiments/normal-driver-local-2026-10-16.

Suite : définir le raccordement natif de référence et traiter la capture initiale refusée à 5,6 ms. Puis qualifier identité, restauration appareil, coût et horloges avant toute nouvelle campagne autorisée. Ne pas relancer normal-camera-pair-local-2026-10-13/pilot/run.mjs. Ne pas déduire un gain téléphone de ces fixtures.

Autorisation permanente : commit après validation du lot, sans push. Aucun accès A53 dans ce lot. Vérifier commit-receipt.json pour le commit final et les cinq workspaces préservés.
