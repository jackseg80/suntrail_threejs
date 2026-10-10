# Continuité 2D→3D précoce — tentative A53 du 10 octobre 2026

**Décision : garder la référence. La tentative est arrêtée par la limite du protocole avant toute transition 3D ; aucune comparaison A/B ni aucun gain n'est qualifié.** Le prototype reste isolé et n'est pas intégré. Ce résultat ne justifie aucun changement de moteur.

L'utilisateur a autorisé explicitement l'installation et la comparaison de deux passages précoces de 30 secondes, avec arrêt si les conditions ne sont pas remplies et restauration exacte. Le protocole exécuté est celui du commit `14fd2514614185fb81cc5b5c3bc746b1170cb1c6`, décrit dans [la préparation locale](CONTINUITE_2D_3D_PRECOCE_PROTOCOLE_LOCAL_2026-10-10.md). Aucun seuil n'a été assoupli après l'arrêt et aucune tentative n'a été relancée.

## Ce qui a réellement eu lieu

L'A53 SM-A536B était déverrouillé, sans guidage/enregistrement actif ; le statut thermique était 0. L'APK entrant Diagnostic était identifié par son SHA-256 `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331` et les réglages bruts ont été sauvegardés dans un fichier privé non archivé dans Git.

L'APK de référence `ff7d626785287ccd66cc313c819a7790dc11edf10ad6cc8e295361dc78d71d88` a été installé sans effacer les données. Le contrôle d'admission a effectué 13 vérifications puis déclaré `guard-failed / Gate cost exceeded`. Le plus long intervalle mesuré était **65,8 ms**, au-delà de la limite de **5 ms**. L'état de départ et la commande restent tous deux `null`.

Il n'y a donc eu aucun déclenchement 2D→3D par le protocole, aucun passage 3D mesuré, aucune capture native et aucun relevé mémoire comparatif. Le candidat n'a pas été installé. L'instrumentation appartenant au protocole a été retirée.

Les 65,8 ms sont la durée murale d'un contrôle d'instrumentation ; ce n'est ni un temps de chargement du produit ni une mesure de fluidité. L'origine interne de cet intervalle n'a pas été isolée. Les 16 tests Node et 5 contrôles Chromium synthétiques de préparation restent réussis, mais cette tentative montre qu'ils n'établissaient pas l'admissibilité réelle sur l'A53.

## Restauration vérifiée

L'APK entrant exact a été réinstallé. Les réglages bruts ont été réécrits et contrôlés pendant deux cycles de redémarrage ; le second démarrage a retrouvé exactement la valeur sauvegardée. Les SHA-256, UID et dates de première installation des trois applications correspondent aux valeurs initiales. Les forwards ADB, le mode de luminosité et les cinq espaces Git correspondent également à l'état initial. Diagnostic est arrêté.

Le coordinateur termine avec `completed:false` et une seule erreur en phase `comparison`. Il n'y a pas d'erreur de restauration ou de contrôle final. Le résultat publié est `ABORTED_PROTOCOL_COST_LIMIT_KEEP_REFERENCE`, avec `comparisonQualified:false`, `performanceGainQualified:false` et `globalQualification:false`.

## Preuves et suite

Campagne consommée : `outputs/progressive-terrain/loading-early-mode-continuity-local-2026-10-10/native-v1-early-mode/`. Ne pas la relancer ni écraser ses reçus. Le contrôle hors ligne `review-abort.mjs` vérifie les qualifications figées, les installations, l'absence de second passage, la restauration et la préservation des espaces Git. Il a réussi après la fermeture du processus natif.

L'[archive de résultat](experiments/early-mode-continuity-a53-2026-10-10) conserve le vérificateur, le résultat, le reçu d'exécution, le contrôle d'admission, son nettoyage et la persistance des réglages, avec un manifeste d'empreintes. Les données privées et les dumps bruts restent dans les outputs.

La conclusion du précédent test après chargement 2D complet reste inchangée : aucun avantage visuel régulier démontré. Avant une éventuelle nouvelle comparaison précoce, il faudrait préparer et qualifier localement une instrumentation plus légère, avec un nouveau protocole explicite. Aucun nouveau test appareil n'est lancé automatiquement et la limite n'est pas relevée pour obtenir un résultat.
