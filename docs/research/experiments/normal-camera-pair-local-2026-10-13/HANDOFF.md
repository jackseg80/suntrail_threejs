# Reprise — paire compacte à contrôle caméra corrigé prête

- Base ed87b51e ; scope camera-checked-compact-pair, autorisation propre
  --authorized-normal-camera-pair-pilot. Aucun téléphone/installation ici.
- 64 tests Node passent, cinq Python réutilisés après SHA ; syntaxe/ESLint/format
  sémantique, 238 empreintes et liaison revue/APK relues indépendamment.
- Réutilisation des APK compacts, référence067bc2d4/candidat97a0dd12, pas le
  diagnostic unique à compteurs76086d20. Deux observateurs embarqués identiques.
  Signature/native/web/pack inchangés, 207 sources qualifiées inchangées.
- Caméra corrigée exigée avant/après les deux fenêtres30s ; format bitmap/RG,
  résidence/contenu/scène/couverture de paire avant fenêtre candidat.
- Sauvegarde actuelle avant install ; nettoyages indépendants puis six contrôles
  de restauration explicites. Budgets5ms/60s/4MiB/384MiB/30s inchangés.
- qualification-native.json: prêt technique, installationAuthorized:false.
  pilot/run-1 absent ; ancien résultat natif/reférence fermé inchangé.
- Avant nouveau lancement : accord distinct puis readiness en lecture seule
  sur A53 branché/déverrouillé, sansREC/guidage, thermique0. Ne pas consommer
  run-1 si appareil absent. Commande exacte dans rapport/PROTOCOL.md.
- Pas de gain FPS/PSS/mémoire/horloges physiques qualifié, RG non promu,
  Three.js conservé. Pas de build/copie APK/pack, push ou publication.
