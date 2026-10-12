# Relais — attente légère avant admission complète, 12 octobre 2026

Objectif : préparer en local un contrôle de fin de chargement avant le manifeste
résident complet. Le pilote A53 précédent, arrêté en préparation 3D, reste
consommé. Three.js reste le moteur ; candidat RG/gardes non intégré.

`runtime.mjs` : lecture scalaire des collections/files privées/workers sans
parcours du cache/tuiles ; 5ms avec validation incluse. Snapshot complet de forme
identique, mais erreurs avec durée totale et sept phases, sans retenir d'owner.
Durée de phase non inventée si lecteur échoue avant son horodatage final.

`collector.mjs` : attente de trois lectures calmes sur >=1s, puis trois snapshots
complets stables sur >=1s, délai total unique 60s incluant les lectures. Reprise
de travail invalide les précédents samples immédiatement. Budget dépassé arrête
sans relance favorable. La lecture `ready()` n'admet jamais la résidence seule.

`assembly.mjs` : ajoute ces helpers aux quatre vrais modules, dans les deux
assemblages existants (référence / RG et gardes révision2), seulement `mode=test`.
Fingerprints/fenêtres précédents restent présents ; pas de mutation de `src/`.

25 tests Node, quatre tests des modules par variante et TypeScript à valider
dans `qualification.json` avant usage. Aucun APK ni accès A53 dans cette phase.
Le coût des horodatages supplémentaires reste à mesurer sur téléphone.

Suite : raccorder ce collecteur dans une nouvelle préparation isolée du pilote,
réutiliser les helpers de restauration validés dans un répertoire frais, et
préparer deux APK portant `ready()`. Ne pas réutiliser le `run-1` consommé ni les
anciennes APK pour prétendre tester le nouveau contrat. Vérifier minification,
hash/signature/budgets puis obtenir la nouvelle autorisation d'installation.
Ne pas copier de pack/APK hors besoin ; conserver les petites preuves et les
fichiers étrangers. Rapport `NORMALES_ATTENTE_QUIESCENCE_LOCAL_2026-10-12.md`.
