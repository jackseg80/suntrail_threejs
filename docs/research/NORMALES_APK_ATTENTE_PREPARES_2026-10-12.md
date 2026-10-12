# Normales — APK et pilote d'attente prêts, 12 octobre 2026

**Les deux nouvelles APK Diagnostic et leur pilote sont préparés et vérifiés
localement. Aucun nouvel essai A53 ni gain RAM/fluidité n'est acquis.** Three.js
reste le moteur, RG/gardes isolé.

Le pilote raccorde le [contrôle validé](NORMALES_ATTENTE_QUIESCENCE_LOCAL_2026-10-12.md) :
lecture légère des travaux privés pendant chargement puis trois manifestes
complets stables. Plafond5ms et délai total unique60s inchangés. La préparation3D
attend trois lectures calmes sur >=1s avant le manifeste. Travail repris invalide
les observations ; dépassement de coût arrête immédiatement.

## APK vérifiées

| Variante  |             Taille | SHA-256                                                            |
| --------- | -----------------: | ------------------------------------------------------------------ |
| Référence | 654 680 465 octets | `785d637a3d11bc40c1ce2c19e1763e77495eeba550387b635f32c24c8828faa4` |
| Candidat  | 654 680 465 octets | `f2efd44507f96628caaec8d496f386afd909ed89444ca613145d4f23b22eb1b7` |

Diagnostic `com.suntrail.threejs.diagnostic`, 5.92.2-diagnostic/code920,
certificat debug inchangé
`b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
Signature et alignement16Kio vérifiés. **546 contenus natifs et67 fichiers web
par APK** relus exactement ; worker et chunk Three identiques aux précédents.
Coque native sans Gradle, pack Suisse v6 stocké sans compression, 620200343 octets,
SHA `ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.

Packager validé repris avec seulement le nom final adapté. Quatre intermédiaires
unsigned/aligned retirés après vérification dans leurs seuls répertoires. Anciens
APK conservés ; pack Suisse absent des dist web, aucun nouveau worktree.
D libre **14,78→13,50Gio**, principalement APK finaux et signatures détachées.
Gros binaires hors Git, petites preuves compressées.

## Raccordement

**35 tests Node et5 Python** : sauvegardes avant mutation, erreurs aux étapes,
horloge réelle du helper, nettoyage indépendant, restauration, capture et preuves
de domaine/suspension/pertes. Deux tests nouveaux passent par le vrai adaptateur
avec lecteurs simulés : aucun manifeste durant chargement, trois après attente,
arrêt au premier snapshot coûteux et preuve conservée. Aucun ADB appelé.

TypeScript/intégration du lot précédent réutilisés après vérification de leurs
sources. Les quatre modules servis par Vite correspondent aux overlays vérifiés.
Budgets web/Capacitor verts. Les deux applications minifiées complètes démarrent
sans exception dans Chromium : ready/snapshot/fingerprint/horloge uniquement en
mode test. Les boutons acceptation/onboarding du pilote utilisent les IDs actuels
confirmés dans ce smoke, sans modification produit.

Le rendu unique forcé dans ce smoke vérifie callback/restauration, sans qualifier
relief, couverture, coût A53 ou FPS. Connexions externes bloquées. Les hypothèses
d'alignement2ms/100ppm ne deviennent pas une précision physique native mesurée.

## Suite

Nouveau répertoire de preuves, flag propre et refus de campagne consommée.
Backups seulement au lancement autorisé. Finally : horloge avant caméra,
connexion/redirection, trace, puis entrant et fichiers sauvegardés restaurés,
production/Progressive, UID/version, hashes, redirections, Git et arrêt vérifiés.
Ne pas revendiquer restauration de cookies/caches hors sauvegarde.

Cinq espaces et sept fichiers étrangers préservés, sources produit inchangées.
Pas d'installation, push, publication ou changement moteur. Pilote précédent
consommé. Prochaine action : autorisation distincte des APK et deux passages30s
A53, avec arrêt si contrôles inadmissibles. Une admission seule ne conclut pas
sur les performances générales.

[Qualification](experiments/normal-readiness-apks-prepared-2026-10-12/qualification-prepared.json.gz)
et [relais](experiments/normal-readiness-apks-prepared-2026-10-12/HANDOFF.md).
