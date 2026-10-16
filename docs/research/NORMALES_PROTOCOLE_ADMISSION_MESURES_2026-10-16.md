# Normales — protocole d'admission des mesures v1, 16 octobre 2026

**Décision actuelle : aucun nouvel APK ou essai A53 n'est justifié par les seules
corrections de réglages et de garde caméra. La comparaison mémoire/fluidité reste
non admise.** Ce protocole fixe les étapes, questions, indicateurs et règles
d'arrêt ; les collecteurs et calibrations manquants restent à qualifier.

Base `5a5afc41`. Le [plan initial](../plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md)
reste la référence pour l'adoption d'une optimisation. Three.js est conservé.
Les corrections caméra et zoom 2D déjà validées ne sont pas remises en chantier.
Le candidat RG/gardes demeure séparé. Ce lot est documentaire, sans nouveau test
appareil, runtime, build, installation ou benchmark.

## Pourquoi un autre APK ne suffirait pas

Le dernier pilote s'est arrêté avant le candidat et avant toute fenêtre, au
premier manifeste 2D à **5,6 ms > 5 ms**. Les six contrôles de restauration sont
positifs. Les corrections suivantes portent sur le garde exécuté pendant les
rendus et sur le chargement effectif des réglages ; elles n'accélèrent pas cette
capture complète initiale. Le coût natif global du transfert reste non qualifié.

Le contrôle de contenu enregistré auparavant a duré 4 347,1 ms ; l'audit déduit
440 snapshots internes pour cette population, sans compteur natif de leurs
durées. La mémoire temporaire du lecteur n'est pas un PSS mesuré et son effet
sur la fenêtre suivante n'est pas admis. Une simple attente ne corrige pas cela.

Le lanceur actuel analyse les horloges, sans appeler le helper séparé de comptage
des présentations. Il n'intègre pas de collecte PSS attribuée. Les hypothèses
2 ms/100 ppm restent des hypothèses du modèle. Aucune de ces preuves absentes
ne devient acquise parce qu'un démarrage Web ou un test de fonction passe.

## Ordre obligatoire des trois étapes

| Étape                                   | Question                                                                                                               | Livrable autorisant la suite                                                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| A — Admission technique de la référence | Peut-on préparer un état vérifié, tracer une fenêtre exacte et en extraire des résultats attribués, dans les budgets ? | Rapport complet de référence, identités/horloges/couverture/contenu/coûts et restauration admis ; aucun bénéfice candidat déduit |
| B — Calibration de la méthode           | Quelle perturbation ajoutent les contrôles, la trace et la préparation sur cette référence ?                           | Essais appariés bornés, marges et valeurs individuelles conservées ; chaque instrumentation requise admise dans son périmètre    |
| C — Comparaison d'un candidat           | Le candidat apporte-t-il le bénéfice prévu sans régression sur les critères pertinents du plan ?                       | Paires comparables répétées, métriques attribuées, limitations et décision explicites                                            |

Une réussite en A n'autorise pas C. Une observation favorable de PSS ou de CPU
ne remplace pas B. Toute étape échouée ou incomplète termine la campagne concernée,
avec restauration ; aucun essai automatique supplémentaire pour chercher un passage.

## Conditions communes

- Identifier les sources, dépendances, compilations, signatures, package Diagnostic,
  appareil, boot, UID/PID et rôles des renderers WebView. Conserver les identités
  pendant le passage ; un redémarrage ou un renderer perdu invalide l'attribution.
- Sauvegarder les originaux privés avant installation éventuelle. Préserver
  production/Progressive, données et réglages ; restaurer et vérifier l'entrant
  même après une erreur. Le helper local d'une clé DOM ne remplace pas les
  sauvegardes/restaurations de fichiers Android.
- Charger le JSON structuré et vérifier les 30 champs effectifs. Le preset
  Équilibré garde ses couches standard ; un profil allégé différent constituerait
  un scénario distinct. Fixer séparément date/soleil, relief, caméra réellement
  soumise, projection, viewport/DPR, trace, ombres et éclairage.
- Utiliser les mêmes données locales et un pack complet pour le scénario annoncé.
  Le cas Matterhorn incomplet reste incomplet ; les données de Zermatt ne le ferment
  pas. Un nombre identique de tuiles ne remplace pas la couverture du viewport.
- Appareil prêt, sans REC/guidage, sans intervention pendant une fenêtre prescrite,
  conditions thermiques et alimentation documentées. Arrêt sur alerte thermique,
  erreurs de page/GL, hook remplacé, contenu/propriétaire/profil qui change.
- Pas de purge, fermeture de ressources encore détenues, GC forcé, fenêtre choisie
  après les résultats ou chauffe native destinée à faire passer un contrôle.
  Les états froids/chauds annoncés font partie du scénario, avec leur préparation
  définie avant l'essai.

## A — Admission technique, sans comparaison de candidat

Après qualification locale du conducteur et de ses collecteurs, le premier
pilote éventuellement proposable serait **référence seule, une fenêtre de 30 s**.
Le nouvel artefact et son protocole nécessiteraient leur autorisation distincte.
Ce protocole n'est ni un lanceur ni une autorisation d'utiliser les campagnes closes.

Ordre fixé : sauvegarde/contrôles d'entrée → réglages effectifs → admission 2D →
3D prescrite → résidence/couverture/contenu → contrôle des effets de préparation →
trace et ancres → marqueurs début/fin → contrôles de sortie → analyse → restauration.
La comparaison future doit vérifier les états avant sa fenêtre, pas les apparier
seulement après coup. Une égalité finale ne prouve pas toute l'histoire intermédiaire.

Les plafonds existants sont conservés : **5 ms** par lecture légère/capture complète,
60 s partagées pour la collecte de résidence, couverture ≥95 % en au plus 1 500 ms,
empreinte complète en au plus 30 s avec ses bornes 160 entrées/4 Mio par ressource/
384 Mio cumulés, et message brut au plus 4 Mio vérifié côté hôte. Le plafond 5 ms
ne comprend pas la sérialisation/transmission ; leurs coûts doivent être enregistrés
et admis séparément, sans les annoncer sous ce plafond.

Le chronométrage doit distinguer capture synchrone, trajet distant et décodage hôte.
Une exception conserve sa phase et ses durées réellement mesurées. `0` échantillon
admis ne signifie jamais coût nul. Si le premier contrôle dépasse 5 ms, arrêt,
restauration et analyse locale ; aucune augmentation du seuil ni relance inchangée.

La trace doit couvrir l'enveloppe possible de la fenêtre et ses marges. Les contrôles
de sortie peuvent être dans la trace tout en étant hors fenêtre. Ils ne sont pas
comptés dans le résultat. La capture historique bornée à 70 s ne convient pas
automatiquement aux futures fenêtres de 60 s avec contrôles de sortie : une
configuration bornée compatible devra être préparée et vérifiée avant leur usage.

## B — Calibration : questions séparées et bornées

Le premier pilote A, s'il passe, qualifie la chaîne technique, pas sa neutralité.
Pour B, **cinq paires alternées de fenêtres de 60 s par question**, ordre et
préparation fixés à l'avance. Tous les résultats, y compris les échecs et la
dispersion, restent conservés. Aucun ajout de répétitions pour rétrécir une
dispersion défavorable après observation.

1. **Gardes caméra/horloge** : même calcul de pose prescrite et demande active dans
   les deux modes ; seuls les contrôles supplémentaires varient. Le mode témoin
   doit avoir des marqueurs de borne sans compteur par rendu. Ce mode n'est pas
   encore implémenté/admis dans le lanceur actuel. La calibration porte sur
   l'incrément du garde, dans cette scène prescrite.
2. **Trace et échantillonnage** : qualifier leurs coûts séparément avec un indicateur
   commun indépendant des instruments activés/désactivés. L'absence de trace ne
   produit pas un compteur de présentations que l'on inventerait. Sans indicateur
   indépendant qualifié, cette calibration reste inconnue et la méthode globale
   n'est pas admise.
3. **Préparation lourde** : qualifier les effets du masque, des empreintes et de
   leurs temporaires sur les mesures ultérieures. Les états d'entrée doivent
   rester appariables sans exécuter dans le témoin le travail précisément évalué.
   L'égalité des seules clés, ou une empreinte prise après, ne suffit pas à prouver
   cette condition. Une préparation commune dans les deux modes donne au mieux
   un résultat conditionnel à cette préparation, pas sa neutralité.

Budget technique d'admission fixé pour cette calibration : **tous les cinq écarts
appariés doivent rester dans ±1 % pour chaque indicateur requis**, avec les
incertitudes prises en compte. Ce choix prudent est fixé avant un nouvel essai,
sans calibration A53 déjà acquise. Les règles d'adoption du produit restent celles
du plan ; cette marge technique n'autorise pas un ralentissement du candidat.

Pour un débit positif borné `[L,U]` par les horloges et le comptage, utiliser le
pire intervalle de rapport `[L_ON/U_OFF, U_ON/L_OFF]` : il doit tenir entièrement
dans `[0,99 ; 1,01]`. Une borne absente, nulle ou trop large refuse l'admission.
Les p95 doivent porter leur méthode et leur incertitude propres ; les p95 des
fenêtres intérieure/extérieure ne forment pas automatiquement un intervalle
valide du p95 réel. Pas de confiance statistique ou de neutralité universelle
déduite de ces cinq paires. Si le budget est inexploitable, la calibration échoue.

## Mesures mémoire et stabilisation

La collecte doit identifier les processus attribués, éviter de les compter deux
fois et conserver les relevés individuels et leur durée. Une lecture absente,
une identité instable ou une série partielle ne donne pas un total valide.
Les relevés PSS et les mesures de fluidité sont d'abord réalisés dans des passages
séparés ; un coût non qualifié du collecteur ne doit pas contaminer leur attribution.

Contrôle local à implémenter avant admission native : cadence PSS 1 s, au moins
six relevés couvrant cinq secondes, mêmes processus, étendue au plus 1 % de la
médiane positive ; attente maximale 60 s, sans collecte forcée. Ce plateau est
un contrôle de stabilité, **pas une preuve de retour au niveau sans préparation**.
La comparaison de B doit encore qualifier le décalage de niveau et les effets
du collecteur. Sans cette preuve, une mémoire stable peut rester artificiellement
élevée et la comparaison globale n'est pas admise.

La valeur maximale des relevés est un **pic échantillonné**, pas un pic continu
garanti. Pics transitoires, rétention après cinq cycles et retour après repos
restent distincts. Les estimations de texels/buffers et la taille des messages
ne sont pas additionnées au PSS comme des allocations indépendantes.

## C — Comparaison et portée des conclusions

Seulement après A/B admis : un candidat à la fois, puis cinq répétitions alternées
par scénario du plan, trajectoires de 60 s. Les scénarios de chargement froid,
chaud, couverture grossière et détail final restent séparés. Zurich, Grindelwald
et Matterhorn avec données complètes conservent leur rôle ; les gestes réels,
retours chauds, cinq cycles mémoire, hors ligne et restauration gardent leurs
validations propres. S23 nécessite sa qualification distincte.

Les métriques de présentation doivent être attribuées à la couche Diagnostic avec
tokens et liens compositor contrôlés ; callbacks RAF et soumissions CPU restent
des indicateurs différents. Les horloges physiques doivent être admises, les
marges conservées et les pertes de trace refusées. Aucune durée GPU n'est déduite
de ce comptage.

Un bénéfice reproductible et attribué est requis, sans régression démontrée des
autres critères pertinents. Une dispersion trop importante, un manque de données
ou une mesure conditionnelle ne devient pas une adoption générale. Les mesures
d'énergie restent une campagne distincte, avec sessions comparables sans recharge.

## État vérifié et prochaine action

| Élément                                                 | État actuel                                               |
| ------------------------------------------------------- | --------------------------------------------------------- |
| Réglages structurés et garde allégé raccordé            | Qualifiés localement, pas sur A53 dans ce nouveau montage |
| Coût complet résidence/contenu                          | Non admis sur A53 ; dernier manifeste refusé à 5,6 ms     |
| Comptage des présentations dans l'analyse courante      | Helper local disponible, raccordement absent              |
| Bornes physiques des horloges                           | Non qualifiées ; 2 ms/100 ppm ne sont que des hypothèses  |
| Calibration du montage complet                          | Absente ; le microbanc local du garde n'y suffit pas      |
| PSS attribué, coût des relevés et effets de préparation | Collecteur/admission absents                              |

La prochaine action locale est **le raccordement du comptage des présentations
dans un nouvel analyseur hors ligne inerte**, avec provenance et refus des données
incomplètes. Réutiliser les helpers qualifiés, pas réexécuter l'analyseur natif
consommé. Cet analyseur devra conserver les indicateurs d'admission natifs à
`false` tant que les preuves de terrain manquent.

Ce protocole est fixé ; la préparation d'une exécution native reste bloquée par
les prérequis ci-dessus. Aucun nouvel APK, demande de branchement ou changement
de seuil n'est justifié aujourd'hui. Les preuves et la matrice de décision sont
[archivées](experiments/normal-measurement-protocol-local-2026-10-16/manifest.json).
