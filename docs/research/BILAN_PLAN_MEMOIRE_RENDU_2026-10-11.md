# Bilan du plan mémoire et rendu SunTrail — 11 octobre 2026

**Three.js reste le moteur. Deux corrections sont intégrées dans le dépôt
principal : convergence de la caméra et maintien de la carte au zoom avant 2D.
Le plan complet n’est pas terminé ; aucun gain général de fluidité, de mémoire
ou d’autonomie n’est qualifié.** Ce bilan rapproche les preuves existantes du
[plan du 1er octobre](../plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md).
Il ne modifie ni ce plan non suivi, ni ROADMAP.md, ni les variantes expérimentales.

## Résultats utilisables et limites

| Changement                    | Résultat acquis                                                                                                                                                                              | Décision actuelle                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Caméra                        | Convergence automatique, arrêt des demandes résiduelles au repos ; essai A53 et retour humain sans saut gênant ; qualification locale complète                                               | Intégré localement, commit `f909fb00` ; pas publié dans ce travail                                              |
| Zoom avant 2D                 | La carte chargée reste visible pendant l’attente des détails ; preuve visuelle locale et A53, demandes inchangées et fonds libérés à convergence                                             | Intégré localement, commit `17ecefcb` ; bénéfice de continuité, sans accélération ni économie mémoire démontrée |
| M, enveloppe de sonde solaire | Cinq paires A53 comparables : environ 90 % de durée en moins pour un lot de trois sondes, sorties exactes ; une paire ultérieure de navigation chaude de 60 s est fonctionnellement appariée | Candidat séparé, opt-in, absent de `main/src` ; aucune adoption générale                                        |
| Continuité 2D→3D              | Conservation et libération des images existantes démontrées ; essai chaud ABBA sans avantage visuel régulier ; essais précoces arrêtés par le coût du contrôle                               | Prototype isolé ; aucune adoption ; série d’admission précoce close                                             |

La sonde solaire calcule l’exposition/les ombres d’un point pendant la journée.
M accélère ce calcul synchrone spécifique. Il ne remplace pas le moteur de rendu,
ne calcule pas tout le relief plus vite et n’est pas appliqué automatiquement
à l’analyse solaire d’un parcours. Le contrôle A/M de 60 s est fonctionnel,
avec préparation commune et rasters exacts ; ce n’est pas une campagne répétée
de performance, et les calculs solaires sont hors de la fenêtre de navigation.

## Position dans le plan initial

| Étape du plan                            | Preuves et état                                                                                                           | Ce qui reste ouvert                                                                                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Référence et attribution             | Référence conservée, diagnostics CPU/ressources, traces et PSS attribuées aux processus sur les périmètres mesurés        | Attribution exhaustive des ressources uniques, uploads et pics ; séparation présentation GPU/CPU ; aucune comptabilité globale définitive                                  |
| 1 bis — Affichage progressif prioritaire | Aperçus parents et variantes I/J étudiés puis non retenus ; caméra et zoom 2D adoptés ; continuité 2D→3D expérimentale    | Relief grossier rapidement couvrant puis raffinement sans retard final : objectif global non qualifié                                                                      |
| 2 — Dédupliquer le parent                | F réduit les appels de lecture ; E réduit les intervalles de calcul du relief dans 15 paires natives sur trois scènes     | Aucun gain global régulier de fluidité/RAM ; pas de promotion. Les essais F historiques à horloge figée ne qualifient pas la navigation normale                            |
| 3 — Buffer CPU et upload communs         | K supprime une représentation bitmap DEM éligible ; preuves locales, tests natifs prolongés et variante minimale corrigée | Les observations mémoire positives du premier prototype ne se transfèrent pas au lot minimal : deux paires corrigées montrent fluidité/PSS variables. K reste expérimental |
| 4 — Partager les données résidentes      | Le partage réel du relief source est identifié dans l’audit                                                               | Pas de qualification dédiée retrouvée dans les preuves consultées. F partage des données compressées, K une représentation CPU/upload ; aucun ne valide cette étape        |
| 5 — Samplers préparés                    | L accélère certains usages sur relief connu en desktop ; M accélère la sonde solaire sur A53                              | L non promu ; M non intégré au principal. Qualification générale, usages asynchrones et invalidations supplémentaires restent distincts                                    |
| 6 — Pool GPU borné                       | Piste conditionnelle du plan                                                                                              | Pas de prototype qualifié retrouvé. À envisager seulement après preuve d’allocations coûteuses et budget de rétention explicite                                            |
| 7 — Formats et durée de vie              | Encodage compact des normales présent ; libération/ownership étudiés dans les prototypes                                  | Un encodage RG ne prouve pas un stockage physique à deux canaux. Formats, budgets en octets et gain natif à qualifier séparément                                           |
| 8 — Envois GPU                           | Les mécanismes de cache existants sont pris en compte dans l’audit                                                        | Pas de duplication d’uploads qualifiée justifiant une réécriture du renderer ; priorité basse et conditionnelle                                                            |

Ce tableau décrit l’avancement des expériences, pas un pourcentage de livraison.
Une piste évaluée et écartée n’est pas une optimisation livrée. Les étapes
conditionnelles n’imposent pas de construire tous les candidats pour conserver
les deux corrections déjà validées.

Les résultats A/E emploient Grindelwald, Zurich et **Zermatt** : ils ne ferment
pas le cas Matterhorn original, dont le pack ne contient que 31/34 tuiles
complètes. Les proxies XYZ, callbacks RAF, soumissions CPU, PSS ponctuelles
et simples comptes de ressources ne remplacent pas la couverture des pixels,
les frames présentées, les pics mémoire ou les mesures d’énergie.

## Pourquoi les derniers tests précoces sont clos

Le dernier contrôle sur la référence a pris 9 ms, dont 6,5 ms dans la lecture
compacte des phases, contre un plafond de 5 ms. Les arrêts précédents ne
désignent pas tous la même étape : contrôle initial 65,8 ms, contrôle allégé
5,6 ms, puis référence compacte admise à 4,3 ms mais candidat arrêté avant
lecture à 19,1 ms. Aucun résultat invalide ne devient un passage comparable.

Ces durées murales ne séparent pas CPU, suspension, ordonnancement et coût
de mesure. La série est close ; il n’est pas justifié d’augmenter le budget,
de reconstruire les APK inchangés ou de réessayer jusqu’à obtenir deux passages.
La comparaison ABBA à partir d’une 2D complètement chargée est valide pour
ce scénario, mais elle ne reproduit pas le défaut de chargement précoce.

## Prochaine étape retenue : preuve visuelle locale du cas précoce

Avant un autre test téléphone, examiner le prototype isolé sur un banc local
de rendu utilisant les vrais meshes/shaders, avec des textures synthétiques
identifiables et une préparation contrôlée. Réutiliser les harnais/fixtures
existants ; ne pas copier l’application ou le pack, ni importer un faux cache
dans le produit. Cette étape est **définie, pas encore exécutée**.

1. Départ témoin/candidat strictement identique : même pose, projection, grille,
   images 2D réellement chargées et préparations restantes. Couvrir le cas
   partiel observé (45 tuiles, une opaque et des préparations en cours), puis
   un cas où les images disponibles couvrent effectivement la zone examinée.
2. Déclencher la transition normale 2D→3D. Contrôler la zone réellement couverte
   par l’image disponible, et la zone sans image : conserver une tuile ne
   permet pas d’inventer la couleur ou le relief des autres zones.
3. Comparer des états de rendu contrôlés : avant première tuile 3D, remplacement
   partiel, convergence finale. Mesurer les pixels dans une région projetée
   commune, avec profondeur logarithmique et caméra identiques. Distinguer
   continuité d’image, géométrie physique et relief encore indisponible.
4. Exiger données physiques finales et demandes identiques, images provisoires
   exclues des sondes, ressources libérées à convergence, annulation, changement
   de vue/source et retour rapide 2D/3D. Ne pas assouplir une assertion échouée.
5. Conserver les preuves négatives. Sans bénéfice visible attribuable, arrêter
   cette piste. Avec bénéfice local et contrats respectés, préparer seulement
   alors un protocole natif distinct, avec mesure de présentation/coût validée
   et appariement défini avant lancement ; demander son autorisation propre.

Ce banc vérifie un mécanisme et sa portée. SwiftShader et des textures
synthétiques ne prouvent ni la vitesse du chargement Android, ni le coût GPU,
la mémoire native ou la réactivité tactile. Une attente simulée reste simulée.
Aucun essai appareil, nouveau build APK ou promotion n’est autorisé par ce bilan.

## Critères globaux restant à qualifier

Pour un candidat effectivement retenu : scènes pertinentes du plan, manque
Matterhorn distinct, froid/chaud distingués, cinq répétitions alternées par
scénario, aperçu et détail final à 95 % de couverture visible mesurés séparément,
gestes réels, convergence, longues tâches et frames présentées attribuées,
PSS de pointe/rétention après cinq cycles, retours chauds, hors ligne et
perte/restauration du contexte. S23 nécessite sa validation propre. Autonomie
seulement par sessions comparables sans recharge ; aucun gain déduit du CPU/RAM.

Ces contrôles se dimensionnent au changement retenu. Il n’est pas utile de
relancer toutes les campagnes des candidats abandonnés. Le plan complet reste
ouvert ; les lots caméra/zoom 2D sont clos et les preuves antérieures conservées.

## Conservation et sources

Base du bilan : `3fedf3c8f6129dedb5d2cee446413138fededd0e`. La revue vérifie
que `src/` est inchangé depuis le commit du zoom adopté, les empreintes des
sources caméra, les qualifications citées et les cinq espaces Git. Les suites
produit inchangées sont réutilisées, sans nouvelle déclaration de check global
vert : sept défauts de formatage historiques persistent. Pas d’accès ADB,
modification produit, installation, push ou publication dans ce lot documentaire.

Sources datées et empreintes :
[revue du bilan](experiments/plan-status-2026-10-11/review.json).
Les rapports des premiers prototypes sont conservés dans leurs worktrees,
ceux des corrections récentes dans le principal. La revue n’archive aucun
réglage privé, APK ou pack ; elle distingue leurs observations historiques
des vérifications locales de conservation effectuées aujourd’hui.
