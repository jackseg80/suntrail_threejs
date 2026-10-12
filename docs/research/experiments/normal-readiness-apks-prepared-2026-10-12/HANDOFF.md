# Relais — APK et pilote avec attente légère, 12 octobre 2026

Objectif : admettre cache/contenu/fenêtre avec attente légère avant les manifestes.
Three.js reste le moteur ; RG/gardes expérimental. Le pilote précédent
`normal-measurement-pilot-prepared-2026-10-12/run-1` est consommé et restauré.

Les deux nouvelles APK portent `ready()` et les exceptions de durée/phase.
Coque native et pack Suisse réutilisés ; sources produit inchangées. Nouvel
automate dans `pilot/`, avec restauration validée et preuves fraîches dans
`pilot/run-1` seulement après autorisation. Trois lectures calmes sur >=1s,
puis trois manifestes stables sur >=1s : un seul délai global60s et coût5ms par
helper. Reprise de travail invalide les samples immédiatement. Égalité
cache/contenu avant fenêtre du candidat ; pas de purge, GC ou réhydratation.

Deux fenêtres page30s, traces70s, couverture>=95%, fingerprints hors fenêtre
bornés, marges d'horloge et pertes vérifiées. Précision2ms/dérive100ppm déclarées
comme hypothèses. Aucun FPS/PSS définitif ; soumission WebGL != présentation.
Les tests locaux injectent les lecteurs, aucun ADB. Backups privés non créés ici.

Suite : obtenir l'autorisation explicite de ces nouveaux APK et de ce pilote,
A53 branché/déverrouillé, aucun guidage/REC. Ensuite seulement :

```text
node outputs/progressive-terrain/normal-readiness-apks-prepared-2026-10-12/pilot/run.mjs --authorized-normal-readiness-pilot
```

Le flag ne remplace pas l'accord humain. Le driver vérifie ses sources qualifiées
puis le preflight rehash les APK. Récupération réutilisée seulement si SHA exact
de l'entrant actuel ; petits tars frais. Toute exécution consomme `pilot/run-1`.

Finally : clock avant garde caméra, connexion/redirection propre et trace,
puis entrant et fichiers sauvegardés restaurés et revérifiés, production et
Progressive, UID/versions, cinq espaces Git, Diagnostic arrêté. Pas de data clear.
Ne pas revendiquer restauration des cookies/caches hors sauvegarde.
Lire `pilot-result.json`, `restoration.json`, `restoration-checks.json` avant
conclusion. En défaut, garder backups/preuves et diagnostiquer ; jamais relancer
pour remplacer un échec. Coûts A53, mémoire/pics/rétention et présentations
répétées restent ouverts.
