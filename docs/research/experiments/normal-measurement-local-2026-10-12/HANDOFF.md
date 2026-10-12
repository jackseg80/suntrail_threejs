# Relais — préparation des mesures de normales, 12 octobre 2026

Objectif : comparer RAM/fluidité de référence et candidat RG/gardes après
admission A53 f0f14d45. Ce lot est uniquement local, sans ADB, APK nouveau ou
modification de src/Three/ROADMAP/travaux étrangers. Autorisation permanente de
commit des lots validés ; aucun push.

Qualifié localement : caméra Three réelle (7 tests,1000 soumissions,42 composantes
corrompues détectées, restauration exacte), masque viewport entier sur les vrais
Tile et renderer minifié (4 cas,100 %/0 %/11,3 %/0 %,61 assertions de chaîne),
comptage de frames présentées (6 tests ; trace historique278→242 hors36marges),
ancienne paire fonctionnelle explicitement refusée comme comparaison de performance.
Scripts ciblés lint/syntaxe/format et équivalence sémantique passent.

Masque actuel : coverage-v4 uniquement. v1 : navigateur inaccessible en sandbox,
réutilisé sous permission normale d'exécution locale sans installation ; v2 :
uniformes d'éclairage originaux contaminés, correction aux seuls uniformes terrain
enveloppés séparément ; v3 : pixels passent, mais compteur de dessins rembobiné,
retiré en v4. Toutes les versions conservées. Coût logiciel144×112 :14,8ms pour
cas complet, strictement hors FPS/PSS. Budget préparation1500ms,4millions de pixels,
128tuiles ; bridge normal toujours5ms. Aucun relèvement des gardes closes précoces.

Pilote native-pilot.mjs préparé mais jamais exécuté. Autorisation distincte requise
pour deux passages30s référence/candidat dans Diagnostic avec APK existants,
nouvelle sauvegarde des réglages/données actuels, reprise conditionnelle de l'APK
entrant déjà sauvegardé si SHA live identique, puis restauration exacte. La pose
et la couverture95 % sont contrôlées, population/profil/origine/projection doivent
correspondre. Arrêt au premier écart. Pas de trace ni PSS dans ce pilote ; aucune
campagne de performance prolongée ou intégration autorisée par cette préparation.

Prochaine action : autorisation du pilote court de méthode sur A53 branché et
déverrouillé, puis admission native des contrôles. Ensuite seulement qualifier
horloges de la fenêtre mouvement et mémoire attribuée avant cinq paires répétées.
Les compteurs RSS/PSS/pics et les frames de couche/GPU WebGL restent distincts.
Three.js reste le moteur ; caméra et zoom2D restent les seuls changements adoptés.
