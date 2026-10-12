# Relais — résidence locale, 12 octobre 2026

Objectif : comparer les normales sans attribuer à RG une différence de cache ou
de préchargement. Three.js conservé, candidat isolé. Travail local autorisé par
« continue » ; commits par lots validés autorisés ; aucun nouveau test téléphone.

État : source produit/anciens APK inchangés. Plugin assembly.mjs ajoute des accès
en lecture seule à tileCache, tileQueue, workerManager et terrain. Bridge global
seulement mode=test. residency.mjs retourne des valeurs copiées, sans owner GPU.
Contrôle structurel : 3–16 échantillons monotones sur ≥1 s, zéro tâche/worker/
préchargement/fondu, profil/origine/cache/LRU/résidence CPU/partages équivalents.
Normales RG et bitmap : format/bytes enregistrés mais différence autorisée.
Plafond observateur 5 ms non encore qualifié A53, aucun coût natif revendiqué.

Preuves : tests-reference.json et tests-candidate.json, 32 réussites chacun ;
typecheck-reference.json et typecheck-candidate.json, zéro diagnostic TypeScript.
Tests réels : cache/éviction inchangés après 20 observations, meshes privés,
voisins, saturation worker 4+1 puis zéro. Transport worker et démarrage réseau
neutralisés dans les tests ; logique de cache/file/distribution réelle conservée.
Premier échec d'infrastructure et essais inline conservés ; version finale
importe le helper JS et est validée TypeScript puis retestée.

Relecture de l'archive native-v3 : anciens relevés insuffisants, cache 105/105 vs
84/104. Refus mémoire conservé, cadrage/60 rasters/100 % du pilote restent acquis.
Pas de contenu raster inactif hashé, pas de PSS/FPS/horloges/énergie ni adoption.
memoryComparisonAdmitted/contentMatched/performanceAdmitted restent false.

Suite : empreintes des ressources résidentes hors fenêtre, vérification du départ
2D stabilisé puis 3D, contrôles aux bornes. Nouveaux APK nécessaires avant pilote
de ce bridge ; aucune installation de ces APK autorisée par la préparation locale.
Ne pas vider le cache ou relancer les campagnes closes pour obtenir une admission.
Disque D : 16,07 Gio libres ce tour ; pas de duplication d'APK/pack/worktree.
