# Mémoire A53 — arrêt avant ouverture de Banc, 29 octobre 2026

L'unique essai autorisé s'est arrêté en762,21 ms au contrôle d'alimentation.
Le rapport Samsung a dépassé le plafond de262144 octets. Le collecteur conserve
un préfixe de262145 octets et refuse la commande ; il ne connaît pas la taille
du rapport complet. Aucun relevé mémoire ni ouverture de Banc n'a été tenté.

Les quatre premières lectures réussissent : appareil A53 attendu, SDK36,
utilisateur0. La cinquième commande, `dumpsys power`, dépasse la limite de sortie
et son processus local est terminé par SIGTERM. Sa fermeture locale est confirmée ;
la terminaison distante de cette commande n'est pas vérifiée indépendamment.
Aucune session de mesure persistante n'a été créée.

Le préfixe enregistré contient une unique ligne `mWakefulness=Awake`, mais sa
lecture partielle ne devient pas un contrôle admis. L'essai reste refusé et clos.
Aucun chemin/hash APK lu, rendu commandé, trace, installation, réglage ou fichier
téléphone commandé écrit. Aucun réessai automatique.

Le plafond choisi pour le rapport complet était trop bas. La correction locale
prévue vise une commande ne retournant que la ligne d'état, avec propagation
des erreurs du producteur et du filtre, au lieu de relever arbitrairement le
plafond. Les réponses manquantes, multiples ou différentes d'Awake devront rester
refusées. La sortie déjà conservée permet d'en tester le format sans téléphone.

Les24 tests locaux antérieurs restent valides pour leurs sources ; leurs
réponses synthétiques minimales ne reproduisaient pas le volume du rapport
Samsung. Ils n'étaient pas une preuve de compatibilité native. Aucun gain mémoire
ou performance établi. Le produit et les cinq espaces Git restent préservés.

Preuves compactes : [manifest](experiments/memory-acquisition-a53-refusal-2026-10-29/manifest.json).
Résultats bruts privés conservés sur PC, aucun APK ni rapport complet dupliqué.
La prochaine exécution nécessite un nouvel accord, l'essai unique étant clos.
