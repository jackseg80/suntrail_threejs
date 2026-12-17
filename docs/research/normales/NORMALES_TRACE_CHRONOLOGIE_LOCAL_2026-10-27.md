# Chronologie des statistiques de trace — 27 octobre 2026

Le diagnostic local est terminé : le dernier relevé de statistiques de l'essai périodique est écrit avant son marqueur de fin. Il ne constitue pas une confirmation finale. Cette observation explique pourquoi relancer exactement le même pilote ne résoudrait pas la qualité de la preuve. Aucun accès à l'A53, aucune modification du produit ou des anciens pilotes et aucune admission de performance dans ce lot.

| Fichier sauvegardé | Dernier paquet de statistiques | Paquet du marqueur de fin | Résultat final inscrit dans les statistiques |
| --- | ---: | ---: | --- |
| Référence v6 | 47 990 | 2 658 | Succès explicite, 1 demande / 1 succès |
| Collecte périodique v7 | 48 222 | 48 227 | Inconnu, 7 demandes / 6 succès |

Ce sont des positions dans le fichier, pas des horodatages. Les statistiques ne portent aucun horodatage explicite ; le décodeur ne leur attribue donc pas celui d'un paquet voisin. Les deux traces restent refusées selon leurs contrats d'origine.

Dans le [service Perfetto v49](https://github.com/google/perfetto/blob/v49.0/src/tracing/service/tracing_service_impl.cc), une tâche périodique demande l'émission des statistiques ; une lecture des tampons consomme cette demande. La fermeture du fichier ne la réarme pas systématiquement. Un petit modèle reproduit ainsi le relevé 7/6/inconnu avec une fin interne réussie **ou échouée**. Ce contre-exemple établit l'insuffisance du relevé, sans attester le comportement exact du binaire Samsung.

Le marqueur « sources vidangées » peut aussi accompagner une erreur ou un délai dépassé : sa seule présence ne prouve pas le succès. Voir le [schéma des événements de service](https://github.com/google/perfetto/blob/v49.0/protos/perfetto/trace/perfetto/tracing_service_event.proto). Le [client en ligne de commande v49](https://github.com/google/perfetto/blob/v49.0/src/perfetto_cmd/perfetto_cmd.cc) ne fournit pas l'appel de statistiques en direct. Une requête d'identité du service ne doit pas être présentée comme cet appel.

Le compteur global 1→2 reste non attribuable : les huit relevés v7 sont à 2, mais ne datent pas l'augmentation survenue depuis le relevé v6. Ni le passage silencieux de la référence à 2 ni une tolérance arbitraire d'une perte ne résoudraient ce problème.

Le nouveau décodeur local vérifie l'identité des paquets du service, leurs champs non ambigus et les limites de volume. Dix-neuf tests passent, dont la relecture réelle de v7, les métadonnées invalides et deux issues finales différentes donnant le même relevé. Les cinq sources officielles consultées sont sauvegardées et épinglées ; le modèle reste explicitement distinct de l'exécution de Perfetto.

La prochaine méthode doit obtenir des compteurs frais avant/après l'intervalle pertinent, sur la même session, ainsi qu'une preuve directe de réussite finale. Elle doit conserver toutes les erreurs et refuser les preuves manquantes. Son collecteur devra être validé seul, avant de rejouer une minute de rendu. **Aucun nouveau pilote appareil n'est prêt ni autorisé dans ce lot.** Le travail suivant reste local ; l'A53 peut rester débranché. Les suites produit inchangées ne sont pas rejouées ; les sept écarts historiques de formatage restent distincts de ces 19 tests ciblés.
