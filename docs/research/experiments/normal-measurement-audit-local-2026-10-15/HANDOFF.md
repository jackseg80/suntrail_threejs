# Reprise — audit de méthode terminé, 15 octobre 2026

- Base `59265b34`. Audit local seulement, aucun accès appareil/APK/runtime.
- Plafonds 5 ms/60 s/1 500 ms/30 s/384 Mio inchangés. Échecs natifs conservés.
- Empreinte : N+ressources+canvas+3 snapshots internes. Six cas comptés valident
  la formule ; 440 déduits pour N120/R274/M43 enregistrés, pas un compteur A53.
- Préparation enregistrée 4 347,1 ms ; vérification synchrone165,8 ms dont98,4SHA.
  Scratch logique3 147 104B, témoins1 376B : ne sont pas un PSS/pic mesuré.
- Pas de garde de retour mémoire après préparation ; trois relevés de structure
  espacés550ms ne prouvent pas la neutralité ou le retour thermique.
- Garde caméra et horloge actifs dans la fenêtre ; vraie composition locale,
  100callbacks simulés,900toArray/100poses/102horloges. Pas timing/heap/GPU.
- Trace peut contenir contrôles après fin de fenêtre. Analyse actuelle horloges
  seulement ; helper présentations séparé pas raccordé, aucun collecteur PSS.
- Précision2ms/dérive100ppm hypothèses non calibrées matériellement.
- Suite : banc local ciblé coût/temporaires des deux hooks, contrôle exact conservé.
  Aucun nouvel APK ni relance d'une campagne consommée. Avant natif : question,
  critères, neutralité et calibration défendables, autorisation selon scope.
- Three.js conservé, RG/gardes non promu ; aucun gain général FPS/PSS/autonomie.
