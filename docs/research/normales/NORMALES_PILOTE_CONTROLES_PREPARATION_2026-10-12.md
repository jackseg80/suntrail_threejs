# Normales — pilote des contrôles préparé, 12 octobre 2026

**Le pilote des deux nouveaux APK Diagnostic est préparé et testé en local.
Aucun nouvel essai A53 ni gain de mémoire/fluidité n'est acquis dans ce lot.**
Three.js reste le moteur ; le candidat RG/gardes reste isolé.

## Déroulement borné

Deux passages de 30 secondes, référence puis candidat, avec sauvegardes fraîches
avant toute ouverture de Diagnostic. Le contrôleur attend trois observations
stables sur au moins une seconde, dans un délai unique de 60 secondes, d'abord
en 2D puis en 3D. Les files de terrain/workers doivent être vides et le cache
résident complet. Un compteur absent ou une observation >5ms arrête le pilote.

Le même cadrage réellement soumis et la couverture >=95% sont exigés ; masque
hors fenêtre, budget 1500ms. Les empreintes des rasters/hauteurs résidents sont
prises hors fenêtre, sous leurs limites déjà validées. Le candidat est comparé
à la référence avant sa fenêtre : un écart de cache/contenu arrête immédiatement
la paire. Aucun vidage de cache, GC forcé, réhydratation ou essai favorable de
remplacement. Les observations avant/après restent dans les preuves.

Les fenêtres sont marquées dans la page avec un seul HRTime hôte, identités du
document et du démarrage Android, ancres navigateur/BOOTTIME avant/après.
Deux captures fraîches de 70s au plus permettent de contrôler domaine BOOTTIME,
variation MONOTONIC/BOOTTIME, couverture des bornes et pertes de trace.
Précision 2ms et dérive relative 100ppm restent des hypothèses déclarées ; elles
ne sont pas mesurées sur A53. Incertitude >100ms rejetée. Aucun FPS ou nombre de
présentations Android n'est déduit des callbacks observés.

## Arrêt et restauration

Les deux sauvegardes doivent être admises avant toute ouverture/installation.
Une installation qui réussit partiellement puis échoue impose aussi la
restauration. Le finally retire l'horloge avant le garde caméra, ferme la
connexion/redirection propre, finalise la trace puis restaure l'APK entrant et
les fichiers sauvegardés. Chaque nettoyage est tenté même si le précédent échoue.

SHA des fichiers sauvegardés, APK des trois applications, UID/versions/première
installation, redirections et cinq espaces Git sont revérifiés. Pas d'effacement
des données. Les répertoires restaurés sont ceux des helpers natifs déjà validés
(réglages, stockage local/session, fichiers, bases, IndexedDB/File System) ; les
caches/cookies non sauvegardés ne sont pas déclarés restaurés intégralement.
Les données privées et gros binaires restent hors Git.

Le test local a aussi corrigé deux erreurs de raccordement avant appareil : le
retour de `clock.cancel()` est un objet, et la transition 3D exige un callback
de preuve. Le nettoyage de connexion tente désormais l'arrêt de Diagnostic même
si la fermeture navigateur ou la suppression de sa redirection échoue.

## Preuves locales et limites

**33 tests Node et 5 tests Python** : consentement absent sans opération,
sauvegarde incomplète sans installation, pannes aux étapes, candidat différent
arrêté avant sa fenêtre, restauration après erreur, hook réel d'horloge,
transition 3D, deadline de quiescence, capture unique et conservation des preuves
en cas d'échec, domaine/suspension/pertes/bornes de trace. Le raccordement des
marqueurs observe un vrai callback du helper avec une horloge simulée : ce n'est
pas une mesure appareil. Syntaxe, ESLint et équivalence du formatage contrôlés.

Les sources réutilisées et les deux APK du lot précédent sont épinglés par SHA.
L'entrée native refuse des sources modifiées ou un répertoire `run-1` existant.
Les cinq espaces Git et les sources produit sont conservés ; pas de nouveau
worktree, build APK, pack dupliqué, installation, push ni publication.

Preuves compactes :
[qualification](experiments/normal-measurement-pilot-prepared-2026-10-12/qualification.json.gz)
et [sources/relais](experiments/normal-measurement-pilot-prepared-2026-10-12/HANDOFF.md).

## Prochaine action

Obtenir l'autorisation distincte d'installation de ces deux APK dans Diagnostic,
puis exécuter ce pilote sur A53 branché/déverrouillé. Sauvegarder et restaurer
l'APK entrant actuel et les données/réglages sauvegardés ; production et
Progressive préservés. La récupération existante n'est réutilisée qu'après
égalité avec le SHA de l'entrant actuel. Une exécution échouée reste consommée.

Ce pilote prépare l'admission des mesures ; PSS/pics/rétention, fluidité native
répétée et qualification générale restent ouverts. Une conversion d'horloge
utilisable sous contrat ne transforme pas les hypothèses en précision physique
mesurée. Aucune décision d'intégration des normales n'est prise dans ce lot.
