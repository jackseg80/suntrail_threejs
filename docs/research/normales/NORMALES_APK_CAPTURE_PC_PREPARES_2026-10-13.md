# Normales — APK et pilote de capture brute préparés, 13 octobre 2026

**Les deux nouveaux APK Diagnostic et le lanceur sont vérifiés localement.
Aucun test A53, gain de fluidité/mémoire ni adoption du candidat n'est acquis.**
Three.js reste le moteur. Base Git `68fa3c80c3c7428d8fa99cd75b81ecbbd3091ea8`.

Le lanceur raccorde la [capture validée localement](NORMALES_CAPTURE_PC_LOCAL_2026-10-13.md) :
lecture légère avant les captures complètes brutes, puis conversion/validation
canonique sur le PC. Cache, LRU, alias, profils, origine et travaux restent comparés
par les contrôles existants. Les deux états de l'empreinte de contenu sont aussi
convertis avant admission ; ses vérifications de propriétaires/pixels/layout/
partage restent conservées.

Le plafond **5 ms concerne désormais la capture brute synchrone** du téléphone.
La durée de lecture distante, la taille JSON et son coût de mesure sur le PC,
ainsi que le tri hôte sont conservés séparément. La lecture distante englobe le
transfert ; elle ne permet pas d'isoler le coût réel de sérialisation native.
Les lectures de quiescence, l'enregistrement et le tri hôte restent dans le
**même délai global de 60 s**. Une donnée invalide ou trop coûteuse arrête le
pilote, sans rechercher un échantillon favorable. Charge reçue bornée à 4 Mio.

## Artefacts

| Variante           |             Taille | SHA-256                                                            |
| ------------------ | -----------------: | ------------------------------------------------------------------ |
| Référence          | 654 680 465 octets | `9f975660440ccdee4209a98f52ebc1c90f384d6b83f946fdfe92161e0472e852` |
| Candidat RG/gardes | 654 680 465 octets | `c59bfc19581ac95954f35cfd3f8dae1a012c6753aabc942f90b8be2863e949c1` |

Package `com.suntrail.threejs.diagnostic`, 5.92.2-diagnostic/code 920 ; certificat
debug inchangé `b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
Signature et alignement 16 Kio vérifiés. Relecture indépendante de **546 contenus
natifs et 67 fichiers web par APK** ; workers et Three identiques aux sources
préparées précédentes. Pack Suisse v6 stocké sans compression : 620 200 343 octets,
SHA `ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.

Coque native réutilisée sans Gradle ; le pack est diffusé vers les APK, absent des
dist web. Les quatre intermédiaires unsigned/aligned sont supprimés uniquement
après vérification, dans leurs répertoires identifiés. Anciens APK conservés,
aucun nouveau worktree. D libre **13,50 → 12,22 Gio**, principalement les deux APK
finaux ; gros binaires hors Git et petites preuves compressées.

## Vérifications locales

- **41 tests Node et cinq Python** : orchestration, backups avant mutation,
  arrêts, collecte, domaine/horloges/suspension/pertes, nettoyage indépendant et
  restauration ; tests des nouveaux lecteurs et du véritable adaptateur avec mocks.
- Les nouveaux lecteurs convertissent les schémas, conservent le brut et les coûts
  séparés, refusent données de l'ancien protocole, coût excessif, charge hors limite,
  horloge hôte invalide ; les échecs de transport et d'enregistrement restent visibles.
- Les applications minifiées démarrent dans Chromium sans erreur : bridges
  ready/snapshot/fingerprint/clock uniquement en mode test. Capture réelle au schéma
  2, conversion hôte au schéma 1 et callback de scène/restauration fonctionnels.
  Toutes les requêtes externes sont bloquées. Ce smoke ne qualifie ni terrain,
  couverture native, horloges physiques, RAM, FPS ou autonomie.
- TypeScript/intégration du lot précédent réutilisés après contrôle de toutes ses
  empreintes ; les quatre modules observateurs servis par Vite correspondent
  exactement à ses overlays. Budgets web et contrôle des assets Capacitor passent.
- Sources produit et cinq espaces Git préservés ; sept fichiers étrangers intacts.
  Aucun ADB, installation, push, publication ou réexécution d'une campagne close.

## Suite

Après autorisation distincte de ces APK, vérifier l'A53 branché/déverrouillé et
son état, puis sauvegarder son entrant et ses réglages/données actuels. Le nouveau
pilote fait référence puis candidat, une fenêtre de 30 secondes chacun seulement
si les contrôles passent, avec arrêt sur budget ou différence de départ.
Restauration indépendante de l'entrant et des fichiers sauvegardés ; production
et Progressive préservés. Cookies/caches hors sauvegarde ne sont pas présentés
comme restaurés. `pilot/run-1` doit être inexistant avant le lancement autorisé.

L'admission de la méthode reste ouverte. Elle précède les répétitions comparables,
présentations physiques, PSS et la décision éventuelle d'intégrer RG/gardes.

[Qualification](experiments/normal-capture-apks-prepared-2026-10-13/qualification-prepared.json.gz),
[protocole](experiments/normal-capture-apks-prepared-2026-10-13/PROTOCOL.md) et
[relais](experiments/normal-capture-apks-prepared-2026-10-13/HANDOFF.md).
