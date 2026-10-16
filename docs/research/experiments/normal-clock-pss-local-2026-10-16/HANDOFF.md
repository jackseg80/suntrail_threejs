# Reprise — lecteurs d'horloge/PSS préparés, admission native absente

- Base `34829a2c`. `collectors.py` : fonctions injectables, aucun ADB/subprocess,
  aucun effet à l'import. Ce lot utilise fichiers archivés et lecteurs synthétiques.
- `ClockAnchors` : quatre lectures avant, quatre après, brackets hôte ≤250 ms,
  domaines/identités stables ; source de `alignment.align` épinglée. Formats et
  chronologie vérifiés, bornes physiques non mesurées. Limite 35 s intacte.
- `collect_pss` : principal Diagnostic + renderer(s), PID/UID/nom/startTicks stables,
  lecteurs meminfo stricts, événements bruts vers callback, somme des processus
  sélectionnés. Attribution indépendante, mémoire complète/GPU et pic non qualifiés.
- Cadence cible 1 s, retard maximal prospectif 100 ms, fin avant cible suivante,
  six tours sur au moins 5 s, étendue ≤1 % de médiane positive par processus et somme,
  60 s/60 tours maximum. Pas de GC/purge/rattrapage automatique. Les callbacks
  doivent borner eux-mêmes leurs I/O ; vérification du temps au retour seulement.
- Exceptions CollectionRefused : cause originale, tours terminés et tour en cours ;
  lecture d'horloge échouée avec début connu et fin inconnue. Copies des événements.
- 16 tests locaux passent (tests-release.log). Replays finaux dans replay-final/ : série
  PSS synthétique six tours, huit ancres synthétiques, quatre meminfo archivés.
  Sommes historiques relues 1164244/1156030 Kio ; aucune campagne réhabilitée.
- Suite produit : 2015 tests / 172 fichiers passent ; TypeScript passe. Sept défauts
  de formatage préexistants restent ; ESLint précédent réutilisé sources inchangées.
- Rapport docs/research/NORMALES_PREPARATION_HORLOGES_PSS_2026-10-16.md.
- Prochaine action : préparer l'adaptateur réel borné et sa conservation, puis son
  raccordement au futur conducteur. Pas de campagne native ou APK justifié à ce stade.
  Le dernier manifeste A53 5,6 ms > 5 ms reste refusé ; horloges physiques,
  attribution, coût instrumentation/préparation et mémoire comparative non admis.
