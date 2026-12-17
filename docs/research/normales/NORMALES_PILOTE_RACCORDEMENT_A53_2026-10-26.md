# Pilote de raccordement des images en cours — A53, 26 octobre 2026

L’unique essai autorisé `pending-reference-20261026-one` est **refusé**, sans réessai. Le nouveau raccordement accepte quinze relevés et confirme onze images précédemment en cours. Le seizième relevé contient une image dont les instants de présentation et de disponibilité sont tous deux inconnus (`9223372036854775807`). Sa paire d’identification ne satisfait donc pas le contrat `resolved-pending-fifo-conditional-v1` : arrêt `UNKNOWN_PENDING_KEY`.

Il s’agit d’une limite de la méthode de mesure face à cet état réel, pas d’une preuve de ralentissement ni de plantage du moteur. L’erreur externe « Owned CDP operation aborted » résulte de l’annulation ; la cause conservée dans le journal de présentation est celle indiquée ci-dessus. La fenêtre complète de 60 secondes et les vérifications après ne sont pas disponibles. Aucun FPS, gain candidat ou choix final de moteur n’est déduit.

## Préparation et résultat observé

L’A53 SM-A536B/SDK 36 est déverrouillé, sans service de guidage/enregistrement, avec 90 % de batterie et environ 21 °C. Banc a été ouvert par l’agent avant l’essai, conformément à la demande humaine antérieure. L’APK référence `7bb2dd5c…09dde` et le lecteur déjà présent `3d31f63a…c9413b` sont vérifiés. Aucun APK installé, fichier copié sur le téléphone ou réglage changé.

L’accord humain « Oui, lance ce nouvel essai » est lié au plan SHA-256 `fb6ecd578091891d69fc737b73f16b18373f0097da16b9ab9de9df784f530d9a`. Les 164 fichiers sources épinglés sont contrôlés avant le lancement. L’essai conserve les limites : 60 secondes visées, 150 secondes globales, lectures de 250 ms, garde légère de 5 ms, arrêt au premier refus.

Durée totale du lanceur : **10 894,7269 ms**. Quinze relevés admis coûtent chacun de **99,6689 à 160,9938 ms**, sous leur plafond. La chaîne partielle observe 534 triplets achevés distincts, trois relevés entièrement achevés et onze confirmations de promesses ; la dernière observation acceptée conserve une image en attente. Ces nombres décrivent le préfixe enregistré, sans taux d’affichage. Cinquante gardes passent, maximum **0,0958 ms**, sans refus. L’image initiale correspond à l’empreinte attendue, et l’identité native avant est reproduite hors ligne depuis les réponses brutes.

Le journal complet de l’essai interrompu conserve **338 événements, 1 699 280 octets et sept fragments**, sans erreur d’ajout. « Complet » qualifie ici la sauvegarde des événements de l’essai, pas une fenêtre de mesure de 60 secondes. Séquences, octets et empreintes sont relus. Le manifeste confirme le nettoyage ; la durée exacte de sauvegarde n’est pas publiée par ce reçu.

Le lecteur acquitte son arrêt, son processus local termine avec code zéro. Le module temporaire est retiré, la session et le socket sont détachés/fermés, les enfants de commande sont fermés. La seule redirection créée est retirée après contrôle de possession et son absence est vérifiée. Aucune terminaison distante supplémentaire n’est inférée.

## Contrôle local et conservation

Quatre tests de l’audit passent : rejeu partiel réel, empreinte brute altérée, nettoyage non confirmé et transition déclarée modifiée. L’audit rejoue exactement les quinze transitions, reproduit le refus de la seizième et compare la synthèse de chaîne au journal. Les 74 tests du montage local restent réutilisables par identité des fichiers ; ils ne deviennent pas des tests téléphone réussis. Les sources produit demeurent inchangées depuis `246576253c74b5b60306a1b41424551107e232d4`, avec les contrôles antérieurs et sept défauts historiques de formatage conservés.

Brut privé : `outputs/progressive-terrain/normal-pending-bridge-local-2026-10-25/runs/pending-reference-20261026-one`. Audit et état de reprise : `outputs/progressive-terrain/normal-pending-bridge-readiness-a53-2026-10-26`. Archive Git dérivée : `docs/research/experiments/pending-bridge-pilot-a53-2026-10-26`, sans journaux système bruts ni APK.

La prochaine étape est locale : décider si une méthode peut conserver une preuve vérifiable lorsque la disponibilité d’une image est encore inconnue, ou si cette source ne convient pas au protocole. Ne pas ignorer simplement la ligne, relancer le même essai, modifier le seuil, ni requalifier ce refus en succès. Aucun nouveau test téléphone préparé ou autorisé ici. L’A53 peut être débranché. Les travaux étrangers et cinq espaces de travail sont préservés ; commit local uniquement, aucun push.
