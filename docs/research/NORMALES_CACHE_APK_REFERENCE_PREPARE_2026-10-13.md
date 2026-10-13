# Cache — APK unique de référence prêt, 13 octobre 2026

**Un seul APK Diagnostic de référence est construit, signé et vérifié en local,
avec les compteurs d'erreur compilés et le lanceur ciblé raccordé. Aucune installation
ni nouvelle mesure A53 dans ce lot ; cause des 5,2 ms dans le cache encore inconnue.**

Base Git `3cc73f68abecf5e069fb404551fc2dbd1668f948` ;
[diagnostic de référence 2D](NORMALES_CACHE_DIAGNOSTIC_PILOTE_LOCAL_2026-10-13.md),
[observateur local](NORMALES_CACHE_CAPTURE_DIAGNOSTIC_LOCAL_2026-10-13.md).
Three.js reste le moteur ; aucune intégration de RG/gardes ni de la piste Map.

## Artefact vérifié

- APK `reference/suntrail-cache-counts-reference-diagnostic.apk`, **654684650 octets**,
  SHA-256 `76086d202439ee87bb2994364434050b340e75830135cb7c06391ef59d02311e`.
- Package `com.suntrail.threejs.diagnostic`, 5.92.2-diagnostic/code 920 ; certificat
  debug inchangé `b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
  Signature et alignement 16 Kio vérifiés.
- **546 contenus natifs et 68 fichiers web** relus exactement, sans changement
  des workers ou de Three. Licence SHA Apache 2.0 incluse. Pack Suisse v6 stocké
  sans compression, 620200343 octets, SHA
  `ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.

Coque native réutilisée sans Gradle. Le pack n'est pas copié dans le dossier web.
Un seul APK final ; unsigned/aligned supprimés uniquement après vérification,
dans leur répertoire identifié. APK précédents et récupération conservés.
D libre **9,64 → 9,00 Gio**. Aucun nouveau worktree, gros binaires hors Git.

## Contrat compilé et lien au lanceur

Le manifeste du cache reste celui déjà qualifié. Le complément d'erreur ajoute
uniquement les longueurs cache/actives/fading et `completeSnapshotAdmitted:false`
après un refus du snapshot complet. Les quatre overlays observateurs servis par
Vite correspondent exactement aux sources TypeScript de référence validées.
La piste `lookupProbe` est absente de cet assemblage.

Le smoke de l'application **minifiée** vérifie le démarrage sans erreur, les
bridges de readiness/snapshot/fingerprint/clock, le schéma brut 2 reconstruit sur
PC et un vrai callback de scène, avec restauration du hook. Bridges absents
hors mode test ; réseau externe bloqué.

Une horloge synthétique force l'erreur dans cette application compilée : huit
lectures d'horloge, coût simulé 7 ms, plafond 5 ms, sept phases. L'interprétation
du vrai lanceur retrouve les nouveaux compteurs et le refus. L'horloge originale
est restaurée. Le cache de ce smoke est vide, avec 63 tuiles actives en chargement :
cela contrôle le raccordement, **pas une admission de terrain ou un coût A53**.
Aucune couverture, présentation Android, PSS ou fluidité qualifiée.

La qualification native de préparation lie cet APK unique au SHA exact de la
revue du lanceur et du snapshot qualifié. Elle est copiée à l'identique sous
`normal-cache-diagnostic-pilot-local-2026-10-13/qualification-native.json`.
`nativeExecutionReady:true` signifie que l'artefact est techniquement préparé ;
`installationAuthorized:false` demeure explicite. Aucun CLI natif invoqué,
`pilot/run-1` toujours inexistant, aucun accord d'installation future revendiqué.

## Vérifications et conservation

Relecture indépendante des entrées ZIP, contenus web/natifs et pack. Sources
des observateurs, contenu compact et lanceur encore identiques à leurs empreintes.
Les **48 tests simulés du lanceur** et contrôles de l'observateur inchangé sont
réutilisés après ces SHA ; aucune réexécution globale du produit ni déclaration
de contrôle global vert. Syntaxe JavaScript/Python, ESLint et formatage du lot
avec égalité sémantique passent ; assets Capacitor et budget web passent.

Sources produit, index, sept fichiers étrangers et cinq espaces Git préservés.
Preuves publiques et relais archivés sans APK, pack ni données privées. Aucun
push, publication ou relance de campagne A53 consommée.

## Prochain diagnostic

Après autorisation distincte de cet APK : vérifier l'A53 branché/déverrouillé,
thermique normal et sans guidage/REC ; sauvegarder l'entrant et les fichiers actuels.
Installer uniquement ce Diagnostic de référence et lancer une seule collecte 2D.
Plafond brut 5 ms, attente/lecture/tri sous le délai partagé 60 s, transport 4 Mio.
Arrêt immédiat sur garde, aucune admission partielle ni relance favorable.

Restaurer l'APK entrant et les fichiers sauvegardés avec six contrôles, production
et Progressive préservés. Pas de candidat, 3D, empreinte ou fenêtre de performance.
Ne pas promettre restauration des cookies/caches hors sauvegarde. Un diagnostic
terminé renseigne ce contrôle 2D, sans qualifier la méthode globale ou un gain RAM/FPS.

[Qualification](experiments/normal-cache-reference-apk-prepared-2026-10-13/qualification-prepared.json.gz),
[lien natif](experiments/normal-cache-reference-apk-prepared-2026-10-13/qualification-native.json.gz),
[protocole](experiments/normal-cache-reference-apk-prepared-2026-10-13/PROTOCOL.md),
[relais](experiments/normal-cache-reference-apk-prepared-2026-10-13/HANDOFF.md).
