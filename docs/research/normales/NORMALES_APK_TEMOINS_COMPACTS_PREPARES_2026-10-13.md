# Normales — APK et pilote à témoins compacts, 13 octobre 2026

**Deux APK Diagnostic et un nouveau pilote sont préparés en local. Aucun accès
A53 ni gain natif établi dans ce lot.** Three.js reste le moteur ; RG/gardes
reste un candidat isolé. Base Git `04478daaf9dc5735fe1ee1357cd419d0d8ff3552`.

Le [pilote canvas précédent](NORMALES_CANVAS_PILOTE_A53_2026-10-13.md) est clos :
capture 2D/3D et couverture admises pour la référence, arrêt sur le plafond des
témoins de pixels, sans candidat ni fenêtre. Les [témoins compacts validés](NORMALES_TEMOINS_COMPACTS_LOCAL_2026-10-13.md)
sont maintenant raccordés aux deux applications et au contrôle côté PC.

## APK contrôlés

| Variante           | Taille en octets | SHA-256                                                            |
| ------------------ | ---------------: | ------------------------------------------------------------------ |
| Référence          |        654684650 | `067bc2d480895fb1f57382572ca596d21877e03deebadb6c465837cb0e935c71` |
| Candidat RG/gardes |        654688746 | `97a0dd12f2602e249ecf762d369685c5dd5c0f31ab4c3e0264e0a0c862bc8798` |

Diagnostic `com.suntrail.threejs.diagnostic`, 5.92.2-diagnostic/code 920 ; certificat
debug inchangé `b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
Signatures et alignement 16 Kio contrôlés ; 546 contenus natifs et 68 fichiers web
par APK relus exactement. Workers et Three inchangés. Le fichier web ajouté est
la licence Apache 2.0 de l'implémentation SHA existante, présente dans les deux APK.
Pack Suisse v6 : 620200343 octets, stocké sans compression, SHA
`ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.

Coque native réutilisée sans Gradle ; pack absent des dossiers web, aucun nouveau
worktree. Intermédiaires unsigned/aligned supprimés après vérification dans leurs
seuls dossiers identifiés. APK antérieurs et récupération conservés. D libre
**10,93 → 9,65 Gio** ; APK et pack hors Git, petites preuves compressées.

## Contrat et qualification locale

- Images explicitement supportées : ImageBitmap, canvas HTML, OffscreenCanvas ;
  données typées lues par octets bruts. Chaque image mutable distincte conserve
  un SHA-256 binaire de 32 octets au lieu de tous ses pixels. Plafond de témoins
  toujours 4 Mio ; au plus 480 propriétaires sur 160 entrées, soit 15360 octets.
- Après les premiers hachages asynchrones, relecture et hachage final entièrement
  synchrones, sans attente intercalée. Références, types, dimensions, layout,
  pixels, alias et état résident restent contrôlés. Les octets du hachage final
  comptent maintenant aussi dans le budget cumulé 384 Mio ; 4 Mio par ressource
  et délai 30 s conservés. Aucun plafond relevé, GC ou purge.
- **46 tests Node et cinq Python** : lanceur, erreurs, sauvegardes, capture,
  horloges, nettoyage et restauration simulée, persistance 3D avant empreinte.
  Deux nouveaux cas du vrai adaptateur vérifient l'acceptation des empreintes
  compactes et le refus des anciennes avant trace/fenêtre, sans I/O appareil.
- Preuve locale compacte réutilisée après ses empreintes : 23 cas module/contenu
  par variante, 39 contrôles Chromium par variante, SHA avec vecteurs connus et
  500 vues déterministes, 40 cas de dimensionnement. Aucun nouveau benchmark.
  Les cas complets à 16 canvas étaient plus lents avec SHA synchrone ; les gros
  cas anciens interrompus ne constituent pas un gain de vitesse comparable.
- Modules servis identiques aux quatre overlays TypeScript qualifiés. Code
  minifié contient le marqueur obligatoire `sha256-32`, les trois classes de
  lecteurs, les gardes et les compteurs de relecture. Dépendance installée,
  lockfile, licence et sources de hachage épinglés, sans modification des paquets.
- Deux applications minifiées démarrent dans Chromium local, réseau externe
  bloqué : bridges ready/snapshot/fingerprint/clock, capture brute schéma 2 et
  reconstruction canonique PC, callback de scène et restauration observés ;
  bridges absents hors mode test, aucune erreur de page. Ce smoke ne qualifie
  pas le coût du contenu sur A53, le terrain natif, les PSS ou les FPS.
- Formatage sémantiquement identique, syntaxe JavaScript/Python et ESLint du lot.
  Sources produit, index, sept fichiers étrangers et cinq espaces Git préservés.
  Pas de push/publication ni relance d'une campagne appareil consommée.

Deux échecs locaux de construction dus à l'échappement du chemin de licence ont
été conservés avant la correction en chemin absolu avec séparateurs `/`. Aucune
installation n'avait commencé. Les builds finaux passent assets Capacitor et
budget web ; journaux d'échec inclus dans l'archive, dossiers web incomplets exclus.

## Suite distinctement autorisée

Nouveau flag `--authorized-normal-compact-witness-pilot`, nouveau `pilot/run-1`
inexistant. Référence puis candidat, fenêtres de 30 secondes seulement si tous les
contrôles passent. Capture brute téléphone 5 ms ; attente/capture/tri partagent
60 s ; empreinte 30 s. État résident 3D et couverture enregistrés avant empreinte.
Arrêt sur tout coût, type ou contenu invalide et sur des départs différents,
sans relance favorable. Horloges physiques et présentations Android restent à
qualifier ; les callbacks Three ne sont pas des frames présentées.

Après autorisation de ces APK : vérifier A53 branché/déverrouillé, température,
absence de guidage/REC, sauvegarder l'entrant et les données/réglages actuels.
Finally indépendant et vérification de restauration de l'APK entrant et des
fichiers sauvegardés, production/Progressive préservés. Aucun engagement sur les
cookies/caches hors sauvegarde. Admission native et décision mémoire restent
ouvertes ; aucun gain général de fluidité, RAM ou autonomie déduit de ce lot.

[Qualification](experiments/normal-compact-apks-prepared-2026-10-13/qualification-prepared.json.gz),
[protocole](experiments/normal-compact-apks-prepared-2026-10-13/PROTOCOL.md),
[relais](experiments/normal-compact-apks-prepared-2026-10-13/HANDOFF.md).
