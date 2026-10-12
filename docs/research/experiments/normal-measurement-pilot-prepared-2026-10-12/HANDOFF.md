# Relais — pilote des contrôles des normales, 12 octobre 2026

Objectif : essayer les contrôles d'admission des deux APK du lot
`normal-measurement-apks-2026-10-12`, sans promotion ni mesure PSS/FPS finale.
Three.js reste le moteur. Production/Progressive et fichiers étrangers préservés.

Préparation locale seulement. Deux fenêtres de 30s, référence puis candidat,
arrêt sur cache/contenu/cadrage/coût/horloge non admissible. Pas de seconde paire
automatique, vidage de cache, GC forcé ou réhydratation des hauteurs inactives.
Le contrôleur observe d'abord la quiescence 2D sous un délai unique de 60s,
puis la 3D imposée, la couverture >=95% et les fingerprints hors fenêtre.
Une observation >5ms ou un compteur absent arrête immédiatement le pilote.
Le candidat est comparé avant sa fenêtre ; un résultat incomplet reste conservé.

Les ancres utilisent un seul `node.hrtime.bigint`, le nonce de document et
le boot_id Android. Deux traces nouvelles de 70s au plus, domaine BOOTTIME,
snapshots MONOTONIC/BOOTTIME constants et absence de pertes exigés. La précision
2ms et la dérive 100ppm restent des hypothèses déclarées, non mesurées sur A53.
Les requêtes ne comptent aucune présentation Android ni FPS.

Le finally retire l'horloge avant le garde de caméra, ferme la connexion et la
redirection propre, finalise la trace, puis restaure l'APK entrant et les petites
données/réglages sauvegardés. Les trois APK, UID/versions, fichiers sauvegardés,
redirections et cinq espaces Git sont revérifiés. Aucun `pm clear`.
Un échec de restauration ne devient jamais un résultat réussi.

Prochaine action : obtenir l'autorisation explicite pour ces nouveaux APK,
avec A53 branché/déverrouillé. Lancer uniquement :

```text
node outputs/progressive-terrain/normal-measurement-pilot-prepared-2026-10-12/run.mjs --authorized-normal-controls-pilot
```

Ce flag ne remplace pas l'autorisation humaine. `run-1` doit être absent ; toute
exécution consomme le pilote, y compris un échec. Le driver vérifie ses sources
qualifiées avant toute ouverture de l'application. Les APK sont rehashés lors
du preflight ; APK de récupération réutilisé uniquement si égal au SHA entrant
actuel. Sauvegardes privées petites et fraîches, aucun APK/pack dupliqué par défaut.

Après exécution, lire `run-1/pilot-result.json`, `restoration.json` et
`restoration-checks.json` avant de conclure. Les tars et réglages privés restent
hors Git. Si restauration en défaut, garder toutes les preuves et sauvegardes ;
diagnostiquer avant une récupération explicite, jamais relancer le pilote pour
remplacer l'échec. Les anciennes campagnes restent closes.

Le gain général RAM/fluidité, les coûts natifs des contrôles, les présentations
répétées et les pics/rétention restent ouverts. Un passage de ce pilote est une
admission de méthode sous contrat, pas une qualification globale du candidat.
