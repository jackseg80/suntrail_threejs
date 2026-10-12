# Relais natif — méthode de mesure, 12 octobre 2026

Objectif : préparer comparaison normales RG/gardes, Three.js conservé, aucun
code produit modifié. Autorisation humaine explicite du pilote des nouveaux
contrôles, deux passages30s avec APK existants et restauration exacte, reçue
dans ce tour. Installation/comparaison courte exécutées ; pas campagne prolongée.

Résultat natif admis : native-v3/native-admission.json completed=true, deux versions,
60 rasters finaux identiques, même origine/pose/projection/inverse de vue, quatre
masques100 % à432×960. Coûtsmasque63,7/76,8ms référence,166,9/70,1ms candidat,
horsFPS/PSS sous1500ms. Bridge max1,9ms sous5ms. Aucun mauvais rendu ni exception
JS de page. Normales60bitmap référence vs60RG candidat (30Mio JS, pas RAM totale).

Cache inactif NON apparié :105/105 références vs84/104 candidat. Clés inactives
non exposées. Ne pas comparer les estimations/compteurs/PSS avant contrôle de
résidence. Aucun FPS présenté, trace, horloge mouvement, PSS, énergie ou rétention
natif qualifié. Toute préparation/modification de métrologie reste distincte de
l'adoption du candidat, et M solaire demeure séparé.

Deux arrêts préalables conservés et restaurés : root/native-admission départ3D
composé timeout30s sans détail ; native-v2 atteint100 % mais photographie la
caméra entre les rendus. scene.ts contrôle/auto-tilt avant décision de rendre,
donc cette photo ne qualifie pas le dessin. Nouveau fixed-view-submission.mjs
observe le callback réel de scène et garde lastSubmitted, rejected, submissions,
sans historique. Les callbacks absents/mauvais et16élémentsinverse sont protégés.
11tests locaux passent, plus4tests de transition explicite2D/3D avec délaiunique.
Native-v3 conserve currentPoseExact comme diagnostic (référence après=false),
mais toutes ses soumissions contrôlées sont exactes. Pas de seuil relevé.

Restauration finale vérifiée13:15:19suisse : APK entrant d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331,
réglages/données sauvegardées exacts, production six APK/Progressive préservés,
UID/premièresinstallations/redirections/cinq workspaces identiques, Diagnostic
arrêté. Sauvegardes privées fraîches petites ; ancien APK de récupération réutilisé
après SHA live, aucun gros binaire copié ou nouveau pack/build. Téléphone libre.

Sources admises : fixed-view-submission.mjs et native-v3/native-pilot.mjs ; anciennes
versions restent inchangées. Native-v2/v3 ont chacun leur preflight et sauvegardes.
Prochaine action locale : admission des cache inactif/préchargement et sources
résidentes avant comparaison PSS ; horloges/presentation ensuite. Pas relancer
les campagnes précoces/CPU parent closes. Commit des preuves autorisé après
validation ; aucun push/publication/intégration autorisé.
