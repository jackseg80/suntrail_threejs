# Normales — prototype de manifeste, 12 octobre 2026

**Les informations du contrôle sont conservées exactement, mais les mesures
locales ne démontrent pas un gain régulier suffisant. Le prototype n'est pas
retenu pour préparer de nouveaux APK à ce stade.** Aucun accès A53, modification
produit ou gain de fluidité/RAM natif n'est acquis. Three.js reste le moteur.

Le [dernier pilote](NORMALES_ATTENTE_PILOTE_A53_2026-10-12.md) est arrêté à 5,9 ms,
dont 3,5 ms de manifeste cache et 1 ms de descriptions actives. Sa paire reste
consommée, ses fichiers restaurés et ses seuils ne sont pas modifiés.

## Prototype et conservation

Le manifeste remplace les objets temporaires `{key,data}` par des tableaux de
valeurs et d'indices. Il trie les indices, conserve l'ordre LRU séparément et
construit directement les objets de sortie. Les chaînes d'alias sont créées
seulement au premier usage réel d'une texture ; un seul lookup remplace les
lectures répétées de la table d'alias. Les descriptions restent indépendantes,
avec mêmes lectures de propriétés d'image, formats, partages et octets CPU.

Le snapshot complet retire ses closures de sous-phase et de tri temporaires,
avec des helpers statiques. La forme de retour, les sept sous-phases et erreurs,
les bornes 512 entrées/128 pins et tuiles, le plafond 5 ms et la quiescence
restent identiques. Pas de mémoire de snapshot entre appels, réhydratation,
purge, GC forcé, préchauffage du contrôle échoué ou source produit modifiée.

**13 tests Node** couvrent 500 populations déterministes (0 à 512 entrées),
égalité JSON/propriétés, alias canoniques, clés Unicode, ordre LRU, réutilisation
du tableau d'itérateur, getters, propriétaires inchangés, bornes et erreurs de
chacune des sept phases. **Cinq contrôles des vrais modules par variante**
vérifient cache/partages/LRU, files/worker, bridge test et snapshot. TypeScript
ne signale aucune erreur dans les deux assemblages.

## Chronométrages locaux

Cinq paires alternées par population et périmètre, 100 appels chauds par
version. Node utilise un processus frais par version et des métadonnées
synthétiques. Chromium utilise un contexte frais par version, de vrais
`ImageBitmap` et `Three.Texture`, sans renderer ni vraie scène ; le processus
navigateur est partagé et le réseau externe bloqué. Sorties de chaque paire
identiques par SHA. Premier appel et distributions chaudes conservés séparément.

| Population | Snapshot complet Node, médiane premier appel ancien → compact | Snapshot Chromium, médiane premier appel ancien → compact |
| --- | ---: | ---: |
| 65 entrées / 45 actives | 0,635 → 0,545 ms | 0,4 → 0,3 ms |
| 105 entrées / 60 actives | 0,652 → 0,597 ms | 0,5 → 0,5 ms |
| 160 entrées / 60 actives | 0,735 → 0,755 ms | 0,7 → 0,7 ms |

Le cache seul dans Chromium passe de 0,3 à 0,4 ms au premier appel à 105 entrées.
Les p50/p95 chauds navigateur sont souvent égaux, avec valeurs mesurées par
pas d'environ 0,1 ms ; certains p50 sont zéro à cette résolution, pas un coût
physique nul. Node présente des régressions de p95 du cache à 105/160 entrées,
malgré plusieurs médianes meilleures. Toutes les valeurs sont conservées.

Ces bancs ne reproduisent pas le premier appel Android minifié pendant la vraie
activité de terrain. Aucun pourcentage de gain A53 ou garantie de passage sous
5 ms n'en découle. Le premier banc Node, antérieur au déplacement des helpers
statiques, reste archivé comme exploration, sans qualification de la révision
finale. Le premier essai navigateur échouait sur un canvas sans surface de dessin ;
le fixture a été initialisé correctement avant les mesures conservées.

## Décision et suite

La réduction structurelle des temporaires est démontrée ; son bénéfice temporel
reste insuffisamment établi. Prototype isolé archivé, sans adoption ou nouvel APK.
La suite locale proposée est une capture brute complète, avec tri/canonisation
effectués sur le PC : il faudra définir sa cohérence, ses identités/partages,
ses limites et sa compatibilité avec les fingerprints avant tout essai. Aucun
critère d'égalité de population ou de contenu ne doit être retiré.

Cinq espaces Git et sept fichiers étrangers préservés, sources produit intactes.
Pas de pack/APK copié, worktree, téléphone, push ou publication dans ce lot.
[Qualification](experiments/normal-manifest-local-2026-10-12/qualification.json.gz)
et [relais](experiments/normal-manifest-local-2026-10-12/HANDOFF.md).
