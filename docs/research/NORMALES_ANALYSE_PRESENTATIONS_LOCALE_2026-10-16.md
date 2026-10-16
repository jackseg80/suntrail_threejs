# Normales — analyse des présentations raccordée localement, 16 octobre 2026

**Le nouvel analyseur hors ligne appelle maintenant le comptage des présentations
attribuées. Le raccordement est vérifié localement ; aucune comparaison A53,
mémoire ou fluidité n'est admise par ce lot.** Base `ccc9806f`.

Le [protocole d'admission](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md)
reste applicable. Les anciens lanceurs, campagnes closes, résultats et helpers
qualifiés restent inchangés. Aucun code produit, APK ou pack n'a été modifié.

## Ce qui est raccordé

`analyze.py` est un nouveau programme, sans effet à l'import. Une invocation
explicite lit une requête et une trace déjà enregistrées, puis utilise uniquement
le lecteur de trace local dont le SHA-256 est fixé. Aucun accès ADB, collecte,
installation, configuration ou restauration du téléphone n'est présent.

La chaîne vérifie les identités déclarées, calcule les enveloppes temporelles
avec `alignment.align`, interroge pertes/bornes/horloges/processus/frames, puis
appelle `frame_window.account_bounds`, qui réutilise `frames.summarize`. Les trois
sources Python réutilisées sont vérifiées par leur empreinte avant import.

Les requêtes gardent les frames de tous les processus du package Diagnostic,
sans masquer une autre instance par un filtre PID. Une seule instance est requise.
Le lien vers SurfaceFlinger est une jointure externe : une frame non abandonnée
sans lien n'est pas discrètement supprimée. Les doublons ambigus, changements de
couche/PID/UID et frames inachevées provoquent un refus.

Le résultat contient deux comptages, sur les enveloppes intérieure et extérieure,
et un intervalle de débit **conditionnel au contrat d'horloge fourni**. Les tokens
de présentation partagés sont dédupliqués ; les soumissions CPU et frames
abandonnées restent distinctes. Les deux p95 descriptifs ne sont pas annoncés
comme des bornes du p95 de la vraie fenêtre. Aucun temps GPU n'est déduit.

## Provenance, limites et refus

- SHA-256 de la requête, de la trace et du lecteur ; requêtes et sorties brutes
  conservées. Les entrées sont vérifiées de nouveau avant le résultat final.
- L'origine APK/révision/campagne est obligatoire mais **déclarée**, pas attestée
  par le contenu d'une trace. `declaredOriginIndependentlyVerified` reste faux.
- Les snapshots BOOTTIME/MONOTONIC doivent être appariés, sans variation d'offset,
  dans le même domaine et encadrer l'enveloppe possible. Cela ne qualifie ni les
  bornes physiques 2 ms/100 ppm, ni l'absence de toute perturbation instrumentale.
- Des dates de vie de processus absentes restent signalées comme non observées ;
  elles ne sont pas inventées. Les changements connus de processus sont refusés.
- Trace au plus 128 Mio ; au plus 20 000 lignes de frames, requête plafonnée à
  20 001 pour détecter le dépassement ; CSV au plus 8 Mio, chaque requête au plus
  30 s. Le contrôle de taille CSV se fait après écriture de la sortie du lecteur.
- Le dossier de sortie doit être nouveau. Les erreurs gardent leur phase et leurs
  fichiers dans `refusal.json` ; aucun ancien résultat n'est écrasé. Un refus
  d'admission n'écrit pas `analysis.json`.
- L'alignement réutilisé admet encore au plus 35 s : il refuse une future fenêtre
  de 60 s. Ce lot ne modifie pas ce contrat ni le lecteur natif existant.

`nativeExecutionReady`, `nativeAlignmentQualified`, `methodAdmitted`,
`performanceQualified` et `memoryComparisonAdmitted` restent toujours faux.
Même une analyse locale complète n'autorise ni un nouvel essai appareil ni une
promotion du candidat.

## Vérifications

**16 tests Python passent**, avec notamment :

- chaîne complète sur données synthétiques, dont l'adaptateur fichiers/CSV et
  les cinq requêtes attendues ; originaux préservés et sortie exclusive ;
- oracle indépendant sur 81 fenêtres possibles : comptages et débits dans les
  bornes annoncées ; déduplication de deux frames pour une présentation ;
- jointure SQL exécutée en SQLite : lien absent conservé, lien valide compté,
  lien ambigu refusé ;
- erreurs/pertes, dérive d'identité, horloges partielles ou non encadrantes,
  processus multiples, dépassements, fichiers altérés et CSV invalides refusés ;
- import sans processus lancé, lecteur/helpers dont l'empreinte diffère refusés.

Les **cinq requêtes passent aussi dans le vrai lecteur** sur une ancienne trace
conservée : zéro ligne d'erreur, une borne, quatre lignes d'horloge, une instance
Diagnostic et 278 lignes de frames extraites. Ce nombre n'est pas un comptage de
présentations. Aucune fenêtre de cette trace n'a été analysée ou réhabilitée.
Ce contrôle valide la compatibilité du schéma SQL, pas une mesure native complète.

Le contrôle TypeScript produit passe. `npm run check` reste bloqué par les sept
fichiers déjà non formatés. La suite produit hors bac à sable passe : **2 015 tests,
172 fichiers**. L'échec initial dans le bac à sable (EPERM sur fichiers temporaires,
aucun test exécuté) est conservé. Le contrôle ESLint produit séparé est également
consigné ; aucun de ces contrôles ne modifie les sources produit.
Les résultats finaux et la préservation des cinq espaces de travail sont dans
les [preuves archivées](experiments/normal-offline-analysis-local-2026-10-16/manifest.json).

## Suite

Le raccordement du comptage est clos localement. Avant tout nouveau pilote,
restent la qualification des horloges physiques et de l'attribution complète,
le coût des contrôles, la préparation du collecteur PSS et l'intégration d'un
nouveau conducteur avec les réglages validés. Le dernier manifeste A53 à
5,6 ms reste refusé sous le plafond de 5 ms. Construire un autre APK maintenant
ne ferme pas ces prérequis ; le téléphone n'est pas nécessaire pour ce lot local.
