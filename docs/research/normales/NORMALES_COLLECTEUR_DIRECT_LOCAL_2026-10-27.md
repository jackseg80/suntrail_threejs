# Collecteur de compteurs directs — préparation locale, 27 octobre 2026

Un nouveau collecteur est implémenté et validé localement. Il demande les compteurs sur une seule connexion de service avant le démarrage, après la notification d'arrêt, puis après la lecture des données. La réussite finale doit être explicite ; le fichier reconstruit doit correspondre à la configuration et aux compteurs directs. **La compatibilité de cet accès sur l'A53 reste à vérifier. Aucun gain de performance n'est admis.**

L'[interface officielle ConsumerPort](https://github.com/google/perfetto/blob/v49.0/protos/perfetto/ipc/consumer_port.proto) permet de préparer une session sans la démarrer, de lire ses statistiques, puis de démarrer et récupérer les données après l'arrêt. Le collecteur utilise cette interface directement depuis le PC. Il conserve la même connexion jusqu'à la libération des tampons. Il ne réutilise aucun compteur historique comme référence et refuse toute hausse ou remise à zéro observée dans la session courante. Les numéros des méthodes sont découverts à la connexion, suivant le [protocole IPC officiel](https://github.com/google/perfetto/blob/v49.0/protos/perfetto/ipc/wire_protocol.proto).

| Vérification préparée | Comportement local |
| --- | --- |
| Relevé avant démarrage | Tampon encore vide, session non démarrée ; compteurs sauvegardés |
| Relevé après arrêt | Succès final explicite, toutes les vidanges confirmées, aucune perte |
| Relevé après lecture | Nouvelles pertes, erreurs de lecture ou compteurs incohérents refusés |
| Fichier reconstruit | Configuration, identité des métadonnées et statistiques finales confrontées aux réponses directes |
| Fermeture | Libération acquittée des tampons, fermeture locale, retrait de la seule redirection possédée |
| Incident | Arrêt au premier refus ; incertitudes de nettoyage conservées, sans réessai |

Quarante-huit tests passent. Ils utilisent de vraies connexions TCP locales et un service simulé : fragmentation des messages, réponses invalides, pertes nouvelles, compteur réduit, absence de réponse, annulation, erreurs de fermeture, ancienne statistique incorporée au fichier et changement d'identité sont couverts. Le véritable Trace Processor épinglé lit aussi le fichier protobuf synthétique reconstruit. Le nouveau décodeur lit les huit statistiques Samsung déjà sauvegardées, sans réadmettre leur issue finale inconnue.

Ces tests ne sont pas une exécution du service Android ni une mesure d'une seconde sur l'A53. Le démarrage des sources pour un futur rendu, les horloges et les présentations restent à raccorder et qualifier avant une comparaison de fluidité. Les cinq anciens essais refusés et toutes leurs preuves restent intacts. Produit et cinq espaces de travail préservés ; suites produit inchangées non rejouées, sept défauts historiques de formatage toujours distincts de ces tests ciblés.

Le prochain contrôle est volontairement limité au collecteur : une session de 1 seconde, budget global de 25 secondes, sans lancer une fenêtre de rendu ni installer d'APK. Une redirection temporaire donne accès au socket du service Android ; la trace est enregistrée sur le PC, sans fichier de mesure demandé sur le téléphone. Le service est identifié avant et après, et les redirections étrangères restent préservées. Les permissions d'accès, la disponibilité des méthodes et le comportement réel de l'A53 seront précisément l'objet de ce contrôle.

Le plan et ses sources sont scellés dans l'archive `experiments/live-stats-consumer-local-2026-10-27`. Il exige un **nouvel accord distinct** pour cette session et cette interface ; aucun accord appareil n'est créé pendant la préparation. Un succès ne validera que le collecteur court, pas encore la comparaison référence/candidat. Three.js reste le moteur.
