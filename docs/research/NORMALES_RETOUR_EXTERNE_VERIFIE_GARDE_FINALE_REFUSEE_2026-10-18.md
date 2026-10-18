# Retour synthétique externe vérifié, garde finale refusée

Le 18 octobre 2026, après l'accord « Oui, lance l'essai externe corrigé », le
conducteur préparé au commit `5286416a15977c08558d1f0c7ebed81b1a8f13b0` est
lancé une seule fois. Il réalise les 16 commandes de fichiers externes et les cinq
captures avant inventaire, puis s'arrête au refus du contrôle final. Environ sept
secondes, sous le plafond de 120 secondes ; aucun réessai.

Le retour de quatre fichiers artificiels et sept dossiers réussit dans le nouveau
dossier externe. Chaque archive est relue en local avec le profil synthétique exact
et comparée au contenu A ou B attendu : types, tailles, contenus, UID/GID par entrée,
modes, dates et étiquettes SELinux complets correspondent. Ce constat ne concerne
que les onze chemins et métadonnées du test, dans la version exécutée.

L'archive initiale A, celle du stage restauré et celle du live final A sont
identiques octet pour octet : 19 968 octets, SHA-256
`d7e142e1a8b99bc53b6413545aa8cbf7a69249c720bc92910780b552dbf9fd74`.
La baseline sauvegardée est identique. B est distinct et stable avant/après
déplacement : `4c7e9761998ce533da0e3bc889e0506d15c08eba2b914481197ebed4e60ddd4b`.
Les cinq captures totalisent 99 840 octets ; leurs reçus et événements de lecture
portent exactement les mêmes tailles et empreintes. Le reçu de retour externe
est écrit avant la garde finale et reste présent dans le résultat global échoué.

Le contrôle initial des processus passe : deux propriétaires étrangers sont
résolus et les deux listes correspondent. Au contrôle final, un candidat direct
PID 15443, UID Diagnostic 10469, nom `[tar]`, non isolé, entraîne le refus explicite
`direct-diagnostic-candidate-observed`. Le nom ne prouve ni son origine, ni son
état, ni qu'il s'agit de l'application principale ou d'un zombie. Conformément à
la garde préparée, aucun stat ou seconde liste n'est lu après ce refus. Il n'est
pas ignoré comme un résidu de notre commande. Le résultat reste `complete: false`,
phase `postflight`, sans qualification de verrouillage global.

Vingt-six lectures de métadonnées sont enregistrées : 17 au contrôle initial et
neuf au final. Les fichiers externes font l'objet de 11 mutations et cinq lectures
d'archive. Aucun appel de fichier CE/DE, APK, suppression, arrêt d'application,
modification des données/réglages utilisateur ou redémarrage de test. Les slots
`live` A, `quarantine-a` A et `quarantine-b` B sont gardés dans le dossier externe
`.suntrail-restore-probe-a0e81fdc73a8a7b95f3830eef0356767`. La réservation est
consommée et ne doit jamais être réinitialisée pour relancer ce conducteur.

Cinq tests locaux passent sur les preuves : succès du retour et échec global
conservés ensemble, captures/reçus altérés refusés, absence de succès ou d'état
processus inventé, commandes hors périmètre rejetées, reçu et dernier contrôle
obligatoires. Les neuf sources préparées/pinnées sont figées avec les preuves.
Les bruts publiés sont exclusivement les six archives synthétiques indépendamment
contrôlées (cinq captures et baseline) ; les noms des applications étrangères sont
exclus de la copie publique. Les fichiers natifs originaux restent inchangés.

Le produit et les dépendances sont inchangés, les contrôles produit antérieurs
sont réutilisés et les sept défauts de formatage historiques restent signalés.
Les cinq espaces Git, travaux étrangers et deux APK conservés sont vérifiés.
Commit local uniquement, sans push ni publication.

CE et DE antérieurs, puis l'externe, ont désormais chacun un retour synthétique
vérifié dans leur périmètre testé. **L'essai global reste refusé et la restauration
des données réelles n'est pas qualifiée.** La prochaine étape distincte est
l'analyse du contrôle final des processus, sans supposer l'origine de `[tar]`
et sans réactiver cet essai. Les mesures CPU/mémoire/fluidité et le verrouillage
global restent ouverts ; aucun gain de performance nouveau.

Preuves : [résultat original](experiments/android-external-profile-run-2026-10-18/captured-run/result.json.gz),
[reçu de retour externe](experiments/android-external-profile-run-2026-10-18/captured-run/completed-external.json.gz),
[analyse](experiments/android-external-profile-run-2026-10-18/assessment.json.gz),
[revue](experiments/android-external-profile-run-2026-10-18/review.json.gz).
