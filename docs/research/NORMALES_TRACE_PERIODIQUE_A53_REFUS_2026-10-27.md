# Trace périodique sur A53 — 27 octobre 2026

L'essai unique autorisé a exécuté le rendu de référence et confirmé les nouveaux réglages, puis s'est arrêté au contrôle du compteur global. **La trace reste refusée et aucun gain de fluidité, de RAM ou d'autonomie n'est qualifié.** Aucun candidat n'a été comparé et aucun APK ni réglage n'a été modifié.

Le pilote scellé `reference-banc-ring-flush-trace60-pilot-v7`, SHA-256 `599c77da37bbd3855e05ee4de545ccd5a9734bece4046a3c153e0fb377b42cc1`, a été exécuté une seule fois sous l'identifiant `a53-ring-flush-20261027-one`, après l'accord « Oui, j’accepte cette méthode ; A53 prêt ». Le temps total est de 82,53 secondes, sous la limite de 150 secondes. Il n'y a eu aucun réessai.

| Contrôle | Résultat observé |
| --- | --- |
| Identité du lecteur temporaire | 92,52 / 138,18 ms, plafond 500 ms respecté ; arrêt acquitté et absence confirmée |
| Rendu et images | Fenêtre de 60 s terminée ; images initiale et finale exactes ; garde légère maximale 1,8 ms |
| Horloges sauvegardées | Relecture locale conditionnelle : incertitude 96,12 ms, sous 100 ms ; pas de calibration physique |
| Collecte et transfert | 3 240 601 octets, fichier et service stables avant/après transfert |
| Configuration réellement enregistrée | Tampon circulaire 8 Mio, écriture 5 s et vidange 10 s conformes au plan |
| Anciennes alertes de configuration | Absentes ou à zéro dans le diagnostic local du véritable analyseur |
| Compteur global | Référence sauvegardée : 1 ; huit relevés actuels : 2 ; comparaison refusée |
| Statistiques de vidange finales disponibles | 7 demandes, 6 succès, 0 échec déclaré ; résultat de vidange finale inconnu, donc non confirmé |

L'identité du service de trace correspond exactement à la référence : même démarrage du téléphone, PID, UID et durée de vie. Le compteur global est constant à 2 dans les huit relevés de la nouvelle trace. Cela ne date pas son augmentation depuis la précédente capture et ne permet pas de l'attribuer à cette fenêtre ou à cette session. Les compteurs observés de pertes propres au tampon, de séquences perdues et de pertes des producteurs sont à zéro. Ces observations ne remplacent pas les gardes refusées.

Le refus natif survient à `capture-contract`, avant toute analyse d'admission des présentations Android. Le diagnostic local suivant conserve ce refus et constate aussi que le dernier relevé ne prouve pas la réussite de la vidange finale. Il ne faut interpréter ni « 0 échec déclaré » comme « succès confirmé », ni les 7 175 soumissions comme des images réellement présentées ou des FPS.

La trace SHA-256 `c508df952d448115eb6b7b75b66977f6bef4211b320535a06336a5bb67b44a88` et les journaux bruts restent dans leur emplacement initial. Le journal est complet : 458 enregistrements, 3 129 118 octets. Module en mémoire, lecteur, connexion et redirection possédés sont fermés ; aucune ressource temporaire en attente. La trace de mesure est conservée conformément à l'accord. Cinq espaces Git et les travaux étrangers sont préservés.

La suite revient à une préparation locale : examiner la chronologie des statistiques et la preuve de vidange finale, puis définir une comparaison du compteur qui reste attribuable et testable. Il ne faut ni changer la référence à 2 dans le plan scellé, ni relancer l'essai, ni convertir ce résultat en réussite. Une méthode différente devra être préparée et validée avant un nouvel accord appareil. Three.js reste le moteur et la décision sur le candidat reste ouverte.
