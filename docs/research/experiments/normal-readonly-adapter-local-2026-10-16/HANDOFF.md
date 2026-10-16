# Reprise — adaptateur Android et conservation PSS préparés localement

- Base ffed5692. Modules adapter.py / session.py, aucun démarrage à l'import.
  Ne pas lancer le mode device, les anciens pilotes ou un nouveau pilote natif.
- ReadOnlyTransport : opérations fixes exec-out, SDK ADB épinglé en mode device,
  interpréteur/simulateur épinglés en mode simulation. Ce lot n'exécute que le
  simulateur, jamais le SDK. Aucune installation/écriture/commande libre sur Android.
- Lectures plafonnées à 1 s dans le budget de session, boot 250 ms partagé,
  métadonnées 1 s partagé. stdout/stderr plafonnés et séparés, processus client
  directement lancé arrêté sur erreur, lecteurs de pipes vérifiés. Pas de relance.
- AndroidReaders : UID principal attendu, services WebView et client exacts,
  PID/UID/name/startTicks, stat relu, status/cmdline, listes/liaisons/boot avant-après.
  Meminfo seulement après capture de cet ensemble. Aucune substitution sur /proc refusé.
- Evidence : dossier neuf, fichiers exclusifs, flush/fsync, SHA, 16 Mio/1200 événements,
  intentions et sorties/receipts ; résultat final .pending puis renommage Windows
  sans écrasement. Échec de persistance bloque tout succès, erreurs groupées si besoin.
- session.sample_selected_processes raccorde le collecteur précédent épinglé,
  produit six tours synthétiques et garde les tours partiels sur refus.
- Limites : fsync non préemptible ; délai vérifié au retour. Nettoyage ajouté au
  délai client. Descendants non qualifiés ; lecteur de pipe non arrêté interdit succès.
  Lecteur navigateur borné, conducteur futur et calibration restent à préparer.
- 16 tests locaux passent (tests-qualified.log final). Logs initiaux conservés :
  injection de double panne trop précoce corrigée ; lien de publication bloqué par
  Windows remplacé par renommage exclusif. Aucun résultat A53 n'en découle.
- replay.py consommé une fois : qualified-local/ quatre vrais sous-processus simulés
  + série PSS synthétique, qualification-local.json ; deux instantanés archivés
  relus pour les liaisons, sans startTicks ni réhabilitation historique.
- Suite produit 2015 tests/172 fichiers, TypeScript passe. Sept écarts de formatage
  préexistants ; preuve ESLint réutilisée, sources vérifiées inchangées.
- Rapport docs/research/NORMALES_ADAPTATEUR_LECTURE_SEULE_LOCAL_2026-10-16.md.
- Prochaine action locale : lecteur navigateur borné puis intégration du conducteur.
  Budget natif initial toujours refusé (5,6 ms > 5 ms), aucune mémoire/horloge/coût
  natif admis ; aucun nouvel APK/pilote justifié actuellement.
