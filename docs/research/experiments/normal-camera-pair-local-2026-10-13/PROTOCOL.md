# Pilote de méthode à contrôle caméra corrigé

1. Accord distinct, A53 branché/déverrouillé, thermique0 et sansREC/guidage.
2. Vérifier readiness avant CLI : pas de consommation de campagne sur absence.
3. CLI unique :
   `node outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/run.mjs --authorized-normal-camera-pair-pilot`.
4. Liaison revue/sources/APK vérifiée avant import natif ; campagne unique.
5. Sauvegarder entrant/fichiers actuels, référence puis candidat depuis baseline.
6. Résidence2D puis3D/caméra/couverture/contenu entier sous budgets existants.
7. Deux fenêtres30s et traces si gardes passent ; paire préparée identique avant
   fenêtre candidat ; caméra/contenu/résidence/couverture à nouveau exigés après.
8. Arrêt immédiat sur erreur, pas de retry/seuil modifié, nettoyages indépendants.
9. Restauration entrant/fichiers, six checks, production/Progressive préservés.
10. Auditer preuves, archiver sans privé/APK/pack, commiter lot validé sans push.

Pas de qualification mémoire/fluidité générale ou marges physiques par ce pilote.
