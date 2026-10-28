# Collecteur direct sur A53 — contrôle court admis, 28 octobre 2026

**Le nouveau collecteur passe son premier contrôle réel sur l'A53.** Les compteurs sont lus sur la même connexion avant démarrage, après arrêt et après lecture ; la réussite finale est explicite et le fichier sauvegardé confirme ces réponses. Ce résultat concerne le collecteur pendant une session d'une seconde. Aucune fenêtre de rendu SunTrail ni comparaison de fluidité, de RAM ou d'autonomie n'est admise ici.

Le plan préparé dans le commit `1736d3f3` a été exécuté une seule fois après l'accord « Oui, lance ; A53 déverrouillé », sous l'identifiant `a53-direct-stats-20261028-one`. Scope `direct-stats-compatibility-probe-v1`, SHA-256 du plan `72def7760c9ffa944d99cb88f53a5255d1a9ebfd23850b979768875f9b9b12d3`. Aucun réessai, APK installé, réglage changé ou fichier de trace demandé sur le téléphone.

| Contrôle | Résultat observé |
| --- | --- |
| Durée demandée | Session de 1 seconde ; contrôle complet en 3,52 s, budget de 25 s respecté |
| Relevé avant démarrage | Tampon vide, aucune vidange demandée, compteur global 2 |
| Relevés après arrêt et lecture | Compteur global toujours 2 ; zéro nouvelle perte globale observée |
| Fin de collecte | 2 demandes de vidange / 2 succès / 0 échec ; réussite finale explicite |
| Statistiques propres au tampon | Pertes, écrasements, erreurs et paquets invalides observés à zéro |
| Fichier sauvegardé sur PC | 57 058 octets ; configuration et statistiques finales conformes aux réponses directes |
| Identité du service | PID, UID, démarrage et durée de vie identiques avant/après |
| Fermeture | Libération des tampons acquittée, connexion locale fermée, seule redirection possédée retirée |

Les trois lectures directes ont pris respectivement 23,68, 7,82 et 4,24 ms. Ce sont des durées de requêtes depuis le PC, hors de toute fenêtre de rendu, sans qualification de leur effet dans un futur protocole de performance.

La relecture des messages bruts confirme l'ordre des requêtes et leur appartenance à une connexion unique. Le relevé initial précède le démarrage ; le relevé final suit la notification d'arrêt. Les paquets reconstruits depuis les réponses de lecture sont identiques au fichier sauvegardé. Son SHA-256 est `1b1da064d0a88561eaf5213ae3e7c73b2802c514467c90d0a7509558c176a37d`.

Le véritable Trace Processor épinglé lit cette trace native et confirme les compteurs attendus ; aucune statistique d'erreur ou de perte non nulle n'est observée dans la requête de qualité bornée. Une première liste trop large atteignait son plafond de 200 lignes : elle reste conservée, mais n'a pas servi à conclure. Une seconde requête cible tous les compteurs du service et toutes les erreurs non nulles, sans troncature constatée. Aucune relance téléphone n'a été nécessaire.

Le journal brut est complet : 40 enregistrements, 90 047 octets. L'acquittement de libération et la fermeture de connexion sont vérifiés ; aucune vérification indépendante d'absence de session distante n'est revendiquée, et son indicateur reste faux. Aucun nettoyage n'est déclaré en attente. Les cinq anciens essais refusés conservent leurs résultats et leurs preuves. Les cinq espaces de travail et le produit restent inchangés.

La prochaine étape est locale : raccorder ce collecteur aux contrôles de disponibilité des sources, aux images, aux horloges et au comptage des présentations de la fenêtre de rendu. Une nouvelle minute sur l'A53 ne doit être préparée qu'après cette intégration et ses tests. Le contrôle d'une seconde n'établit ni la stabilité sur une minute ni un gain du candidat. Three.js reste le moteur.
