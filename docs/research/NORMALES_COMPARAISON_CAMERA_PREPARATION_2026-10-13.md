# Comparaison à contrôle caméra corrigé — préparation du 13 octobre 2026

**Le nouveau parcours référence/candidat est préparé et qualifié en local :
64 tests passent et les deux APK existants sont réutilisables. Aucun APK construit
ou copié, aucun accès téléphone. L'installation reste non autorisée.**

Base Git `ed87b51e4dd507bd739ad09434b46d577eff1d99`, après la
[correction locale du validateur caméra](NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md).
Le résultat natif précédent reste `completed:false` et sa campagne fermée n'est
pas modifiée. Sa préparation 3D passe la relecture locale du contrôle corrigé ;
cela ne qualifie pas encore une paire ni les fenêtres sur appareil.

## Parcours préparé

Nouvelle portée `camera-checked-compact-pair`, accord propre
`--authorized-normal-camera-pair-pilot`, traces propres `normal-camera-pair-v1-*`.
Le lanceur vérifie la revue, tous ses fichiers liés, la liaison de qualification
et les SHA/taille des deux APK avant de créer le dossier d'essai ou d'importer
l'adaptateur natif. Le préflight vérifie aussi la liaison avant d'accéder au
téléphone. `pilot/run-1` reste absent, aucune relance automatique possible.

Après sauvegarde de l'entrant et des fichiers actuels, chaque version repart
de la même baseline. Résidence 2D complète, puis 3D/cadrage/couverture/contenu
entier et dernière caméra soumise sont exigés. La référence doit afficher les
normales bitmap et le candidat les normales RG. Le contrôle corrigé compare les
champs de la requête et toutes les matrices/quaternion de la dernière soumission.
Les caches, pixels, hauteurs, propriétaires et scènes de la paire doivent
correspondre avant la fenêtre du candidat.

Deux fenêtres de 30 s sont prévues, une par version, uniquement si les contrôles
passent. Elles restent entourées de contrôles de couverture/résidence/contenu
et de la caméra réellement soumise. Une caméra finale ou un format de normales
incorrect arrête le parcours. Les traces et conversions d'horloge déjà préparées
sont conservées, avec identité de campagne propre. Les nettoyages indépendants
précèdent la restauration, désormais exigée par l'orchestrateur avec ses six
vérifications explicites, y compris si un contrôle échoue.

Les limites restent 5 ms pour la capture brute, 60 s par collecte, 4 Mio de
transport, couverture ≥95 % en ≤1 500 ms, contenu complet en 30 s, 160 entrées,
4 Mio par ressource, 384 Mio cumulés et 4 Mio de témoins SHA. Aucun seuil relevé,
purge ou GC forcé, contenu partiel ou répétition favorable.

## APK existants et vérifications

Les deux APK de
[la préparation compacte précédente](NORMALES_APK_TEMOINS_COMPACTS_PREPARES_2026-10-13.md)
sont relus intégralement et correspondent à leurs SHA et tailles qualifiés :

| Variante           |             Taille | SHA-256                                                            |
| ------------------ | -----------------: | ------------------------------------------------------------------ |
| Référence          | 654 684 650 octets | `067bc2d480895fb1f57382572ca596d21877e03deebadb6c465837cb0e935c71` |
| Candidat RG/gardes | 654 688 746 octets | `97a0dd12f2602e249ecf762d369685c5dd5c0f31ab4c3e0264e0a0c862bc8798` |

207 fichiers de leur qualification sont inchangés : signature, alignement 16 Kio,
546 contenus natifs, 68 fichiers web par variante, pack identique, Three/worker,
licence du hachage, démarrage minifié et bridges conservés. La correction caméra
est sur PC ; elle ne demande pas de modifier les actifs embarqués.

Les deux versions réutilisées portent le même observateur brut et contenu compact.
Elles précèdent le complément de compteurs d'erreur de l'APK de référence seul
utilisé au dernier diagnostic. Ce complément n'est donc pas mélangé à la paire ;
un éventuel dépassement conservera les informations d'erreur de ces APK, sans
inventer de compteurs manquants. Le dernier coût 2D de 4,9 ms a été observé avec
l'autre APK : il ne garantit pas le coût de ces versions ni une marge générale.

64 tests Node vérifient notamment caméra et soumission avant/après chaque variante,
format RG du candidat, arrêt avant sa fenêtre, source/binding propres, arrêts et
restauration inexacte. L'adaptateur natif réel est importé sans effet puis testé
avec I/O simulées sur une paire bitmap/RG complète. Les données A53 sauvegardées
sont relues en local, sans modification. Les cinq tests Python d'horloge sont
réutilisés après égalité des deux sources Python à leur qualification précédente.
Syntaxe, ESLint et formatage sémantique passent ; une vérification indépendante
relit les 238 empreintes et la liaison revue/APK. Cinq espaces Git préservés.

## Décision et suite

Cette préparation autorise techniquement un **pilote d'admission de méthode**,
pas une conclusion de mémoire ou fluidité. Les marges physiques d'horloge,
présentations Android, PSS et répétitions restent ouverts. Une seule paire ne
remplace pas les répétitions/scénarios du plan. Three.js reste retenu ; RG/gardes
n'est pas promu. Aucun changement produit, push ou publication.

Après accord distinct et vérification que l'A53 est branché, déverrouillé,
thermique normal et sans guidage/REC, le seul lancement prévu est :

```text
node outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/run.mjs --authorized-normal-camera-pair-pilot
```

Arrêt au premier contrôle échoué, restauration de l'APK entrant et des fichiers
sauvegardés, production/Progressive préservés ; cookies/caches hors sauvegarde
non revendiqués. La préparation locale reste utilisable si l'A53 est absent.

[Revue](experiments/normal-camera-pair-local-2026-10-13/review.json.gz),
[liaison native](experiments/normal-camera-pair-local-2026-10-13/qualification-native.json.gz),
[APK réutilisés](experiments/normal-camera-pair-local-2026-10-13/apk-reuse.json.gz),
[tests](experiments/normal-camera-pair-local-2026-10-13/tests-final.tap.gz).
