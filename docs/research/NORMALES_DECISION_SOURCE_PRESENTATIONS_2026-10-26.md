# Décision locale sur la source de présentations — 26 octobre 2026

**Décision : écarter les relevés périodiques `SurfaceFlinger --latency` comme source d’admission du banc actuel.** Conserver ce travail comme diagnostic conditionnel. Ne pas développer une troisième clé fondée sur les seuls horodatages et ne pas relancer le pilote inchangé.

Cette décision porte sur l’instrument de mesure, pas sur le moteur SunTrail. Elle ne démontre pas qu’aucun autre protocole pourrait exploiter cette commande. Elle évite de prolonger la construction d’une preuve complète avec une source dont le contrat actuel échoue sur un état observé. Aucun classement référence/candidat, gain ou FPS n’est acquis.

## Vérification sur les données conservées

Le rejeu des seize réponses réelles du 26 octobre reproduit exactement le préfixe de quinze relevés, onze confirmations et le refus `UNKNOWN_PENDING_KEY`. Les implémentations JavaScript et Python donnent les mêmes transitions et la même synthèse terminale. Les octets, empreintes et fermetures de l’essai sont revérifiés par l’audit existant. Aucune donnée ultérieure n’a été capturée : la résolution future de l’image inconnue reste inconnue. Le refus original reste intact.

Cinq tests locaux passent. Ils montrent notamment que supprimer une ligne inconnue peut faire apparaître un relevé entièrement achevé, et que deux triplets valides pour le parseur peuvent partager leur premier horodatage, y compris zéro. **Ces contre-exemples sont synthétiques** : ils réfutent une garantie déduite du seul format, sans affirmer que l’A53 a émis ces doublons. Dans le relevé réel refusé, les deuxième et troisième champs valent tous deux `INT64_MAX`.

## Sources primaires et portée

Le [code AOSP de FrameTracker](https://android.googlesource.com/platform/frameworks/native/+/refs/heads/main/services/surfaceflinger/FrameTracker.cpp), consulté le 26 octobre (blob affiché `93d0313e535f4219807dd75092a214e8be078406`), expose trois temps dans `dumpStats`, sans numéro d’image ni indice du tampon. Les deux clôtures de synchronisation sont traitées séparément dans `processFencesLocked`. Le premier temps est affecté par un setter, sans contrainte d’unicité dans cette classe. C’est une référence de mécanisme, **pas le code Samsung installé identifié par empreinte** ; les tentatives de consultation des références Android 16 n’ont pas fourni de contenu utilisable. Aucune garantie propre au micrologiciel n’en est déduite.

Revenir uniquement aux relevés sans image en cours réintroduirait le défaut déjà observé le 25 octobre : des images quittent le tampon entre deux relevés retenus. Augmenter la fréquence ne garantit ni la disponibilité des deux temps ni l’unicité d’une clé. Ralentir le rendu pour attendre les clôtures changerait la charge que l’on cherche à mesurer.

## Suite retenue : examiner la voie trace déjà prévue

La documentation [FrameTimeline de Perfetto](https://perfetto.dev/docs/data-sources/frametimeline) décrit des jetons d’image, le processus, la couche et des liens vers les images du compositeur. Elle signale aussi une limite pour les SurfaceViews. La [documentation des horloges](https://perfetto.dev/docs/concepts/clock-sync) décrit la conversion entre domaines à partir des instantanés de synchronisation. Ces éléments motivent l’examen de cette piste ; ils ne prouvent pas sa couverture de Banc sur l’A53.

La voie existe déjà dans `normal-bench-trace60-local-2026-10-21`, notamment `schema-frames.sql`, `schema-errors.sql` et les contrôles d’horloges/processus. Son ancien brouillon de 70 secondes n’est pas exécuté. La prochaine préparation doit examiner ce montage existant : attribution exacte processus/couche/jetons, absence de pertes, couverture des bornes et domaine temporel. Un enregistrement vide, incomplet ou d’une autre surface doit rester refusé. La simple présence d’une source dans la configuration ne suffit pas. Aucun nouveau plan téléphone n’est exécutable ou autorisé dans ce lot.

## Conservation

Lot local : `outputs/progressive-terrain/normal-presentation-feasibility-local-2026-10-26`, avec décision et tests ; le cas brut `private-case.json` reste exclu de Git. Archive dérivée : `docs/research/experiments/presentation-feasibility-local-2026-10-26`. Aucun accès téléphone, installation, copie, réglage ou changement produit. Les cinq espaces de travail et travaux étrangers sont préservés. Commit local après validation, sans push. L’A53 n’est pas nécessaire à cette préparation.
