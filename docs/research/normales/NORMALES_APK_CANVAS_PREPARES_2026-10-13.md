# Normales — APK et pilote avec lecteur canvas prêts, 13 octobre 2026

**Les deux APK Diagnostic corrigés et le nouveau pilote sont préparés et vérifiés
en local. Aucun accès A53, installation ou gain de fluidité/mémoire dans ce lot.**
Three.js reste le moteur ; candidat RG/gardes isolé. Base Git
`c27240fc18744714720a50077d9d9eaf9fc7fe5e`.

Le [lecteur canvas validé](NORMALES_CANVAS_CONTENU_LOCAL_2026-10-13.md) est raccordé
au Diagnostic et à son admission de contenu côté PC. ImageBitmap, canvas HTML et
OffscreenCanvas explicitement supportés ; pixels mutables conservés sous la limite
de 4 Mio puis relus en une passe finale synchrone. Classes complètes/identiques des
propriétaires exigées entre les variantes, en plus de tous les critères antérieurs.
Les captures et coûts hôte 3D ainsi que la couverture sont enregistrés avant
l'empreinte : leur preuve demeure disponible si elle échoue.

## APK vérifiés

| Variante           |             Taille | SHA-256                                                            |
| ------------------ | -----------------: | ------------------------------------------------------------------ |
| Référence          | 654 680 465 octets | `21fb6ed6f770739fc0c43644b0590d8e8f9164d3e898ae2d686160ae7a7d8dba` |
| Candidat RG/gardes | 654 680 465 octets | `0aeb4b1874177f0df9b1317d5b837b878813df210a3bb6fed95ae8b1d7e08ae5` |

Diagnostic `com.suntrail.threejs.diagnostic`, 5.92.2-diagnostic/code 920,
certificat debug inchangé
`b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
Signature et alignement 16 Kio vérifiés. **546 contenus natifs et 67 fichiers web
par APK** relus exactement ; workers et Three inchangés. Pack Suisse v6 stocké
sans compression, 620 200 343 octets, SHA
`ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.

Coque native réutilisée sans Gradle. Pack absent des dossiers web, pas de nouveau
worktree. Quatre intermédiaires unsigned/aligned supprimés après vérification dans
leurs seuls dossiers identifiés. Anciens APK conservés. D libre **12,21 → 10,93 Gio**,
principalement les deux APK finaux ; gros binaires hors Git, petites preuves compressées.

## Validation

- **44 tests Node et cinq Python** : lanceur complet, sauvegardes avant mutation,
  erreurs, capture/domaines/horloges/suspension/pertes, nettoyage indépendant et
  restauration ; contrôle réel de la persistance 3D avant empreinte avec mocks.
- Qualification du lecteur local réutilisée après toutes ses empreintes : 23
  tests module/contenu et 35 contrôles Chromium par variante, y compris les deux
  textures de secours du produit, mutations et limite des témoins.
- Modules observateurs servis par Vite identiques aux quatre overlays TypeScript
  validés. Budgets web et assets Capacitor passent. Le code JavaScript minifié
  contient les trois types et les gardes de mutation/limite du lecteur corrigé.
- Deux applications minifiées démarrent sans erreur dans Chromium : bridges
  ready/snapshot/fingerprint/clock uniquement en mode test, capture brute au schéma
  2 reconvertie au schéma 1 sur PC, callback de scène et restauration fonctionnels.
  Requêtes externes bloquées. Ce smoke ne constitue pas une admission de terrain
  natif ni une mesure de coût des images, de couverture A53, de PSS ou de FPS.
- Sources produit, cinq espaces Git et sept fichiers étrangers préservés.
  Aucune réexécution d'une ancienne campagne, aucun push/publication.

## Prochain pilote

Autorisation distincte requise pour ces APK. Vérifier l'A53 branché/déverrouillé,
son thermique et l'absence de guidage/REC ; sauvegarder l'entrant et les fichiers
actuellement présents. Nouveau dossier de preuves et nouveau flag
`--authorized-normal-canvas-content-pilot`, refus si `pilot/run-1` existe.

Référence puis candidat, fenêtres de 30 secondes uniquement si les contrôles
passent. Capture brute téléphone toujours limitée à 5 ms ; tri/lecture distante
séparés et compris dans l'attente partagée de 60 s. Empreinte limitée à 30 s et
témoins mutables à 4 Mio ; une de ces limites peut arrêter le pilote. Arrêt si
cache/profil/contenu/couverture/types diffèrent, sans relance favorable.

Finally indépendant avec restauration exacte de l'APK entrant et des réglages/
données sauvegardés ; production et Progressive préservés. Ne pas revendiquer
restauration des cookies/caches hors sauvegarde. Le type exact de l'image refusée
au précédent essai reste inconnu ; le nouveau message d'erreur identifie un type
non supporté. Admission native de méthode et décision RG/gardes toujours ouvertes.

[Qualification](experiments/normal-canvas-apks-prepared-2026-10-13/qualification-prepared.json.gz),
[protocole](experiments/normal-canvas-apks-prepared-2026-10-13/PROTOCOL.md) et
[relais](experiments/normal-canvas-apks-prepared-2026-10-13/HANDOFF.md).
