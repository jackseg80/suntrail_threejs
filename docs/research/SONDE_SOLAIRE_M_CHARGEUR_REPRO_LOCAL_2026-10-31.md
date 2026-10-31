# Sonde solaire M — reproduction locale et observation ciblée du chargeur

Le 31 octobre 2026, l'analyse se poursuit **sans accès à l'A53**. L'objectif est
le retrait des 15 tuiles qui a exclu la deuxième paire de Grindelwald. Cette paire
reste exclue et aucun de ses gains n'est calculé. Les valeurs solaires concordaient,
avec des populations et compteurs de travail différents.

## Mécanisme reproduit, causalité native encore ouverte

Les vrais `MapControls` et `updateVisibleTiles`, avec la pose et les clés natives
capturées, reproduisent exactement le retrait **86 → 71** quand la caméra est
repositionnée sans que l'angle interne des contrôles soit synchronisé. Le chargeur
consulte cet angle interne pour choisir son rayon. Synchroniser avant sa décision
conserve les 86 clés. L'exécution des chargements est désactivée dans cette
reproduction de sélection ; elle ne constitue ni un rendu réel ni un essai A53.

Le contrôle supplémentaire invalide une hypothèse plus forte : après le retrait,
resynchroniser et rappeler le chargeur redemande sept clés, ce qui porte l'ensemble
à 78, pas 71. L'état final natif à 71 n'est donc pas intégralement expliqué.
La version initiale du test et son échec sont conservés. **Le mécanisme est
possible et reproduit ; la cause du passage A53 n'est pas démontrée.**

## Observateur testé

L'observateur lit l'angle interne, l'angle géométrique, les paramètres de portée,
la pose et l'état d'interaction, sans modifier le retour ou les exceptions du
getter. Il enregistre au plus 64 changements d'état. L'horloge de page et la pile
d'appel sont lues seulement à ces transitions, pour les rapprocher des retraits
de tuiles et identifier le code appelant. Aucun changement de population,
chargement forcé, raster ajouté ni compteur de rendu par appel.

La méthode et son descripteur sont restitués. Troncature, erreur ou changement
de propriétaire restent explicites. Le coût de l'observateur n'est pas calibré :
ses passages ne qualifient aucun gain solaire, de cadence ou de mémoire.

**26 contrôles locaux passent** : quatre sur la sélection réelle, huit sur
l'observateur et quatorze sur le protocole natif ciblé préparé. Les tests vérifient
notamment dix mille appels sans croissance de la liste/lecture d'horloge par appel,
les retours et exceptions inchangés, le refus d'écraser une méthode étrangère,
les arrêts, installations incertaines, restaurations et limites de périmètre.

## Passage réel de bureau : preuve composante, refus global conservé

Le payload A existant et le pack local partagé accomplissent les cinq étapes,
l'échauffement et un trajet de soixante secondes. Toutes les gardes fonctionnelles
et d'observation passent : 11 013 appels, sept transitions, aucune erreur ou
troncature, getter restitué et aucun écart de branche observé. L'anomalie A53
n'est pas reproduite dans ce passage de bureau.

Le script hérité attendait toutefois le GPU NVIDIA précédent ; le navigateur
utilise Intel UHD en D3D11. **La validation globale est donc refusée**, sans
reclassement en succès NVIDIA ni nouvelle mesure de performance. Les résultats
partiels et le refus sont conservés ; navigateur, contexte et serveur sont fermés.
La version exacte de l'observateur exercée est conservée séparément. Les piles
et horloges de transition ajoutées ensuite sont couvertes par les tests unitaires,
sans être déclarées exécutées dans ce passage de bureau.

## Prochain diagnostic préparé

Le nouveau programme prévoit **deux passages A uniquement**, deux processus
neufs et des caches conservés. Une installation de la référence, puis restitution
de l'APK entrant et des quinze préférences, avec deux preuves de redémarrage.
Préparation, échauffement et trajet de soixante secondes restent ceux du pilote.
Deux APK complets sont temporairement reconstruits sur le PC ; M ne l'est pas.

Le plafond est **quinze minutes**, onze pour la mesure et quatre réservées à
la restauration/nettoyage. Arrêt au premier refus, sans réessai automatique.
Une version inattendue entre passages arrête le diagnostic au lieu de provoquer
une nouvelle installation. Une issue d'installation inconnue interdit une
restauration automatique supplémentaire. Les fichiers de récupération restent
conservés si la restitution n'est pas vérifiée.

Le module d'observation est temporaire en mémoire. Après succès, son getter
est restitué ; en cas de refus, l'arrêt du processus possédé retire le module.
Les autres SunTrail sont préservés, aucun guidage/REC ni effacement de données.
Le maintien éveillé USB éventuel est restitué à sa valeur ou absence initiale.
La restitution couvre quinze préférences, pas une sauvegarde complète des données.

Ce diagnostic peut conserver des populations différentes pour les expliquer ;
**il ne remplace pas la paire A/M exclue et ne qualifie aucune performance**.
La série de cinq paires n'est pas relancée. M reste désactivé par défaut.
Il faudra un nouvel accord explicite et un A53 branché/déverrouillé pour l'exécuter.

Capsules locales :
`outputs/progressive-terrain/solar-loader-repro-local-2026-10-31/` et
`outputs/progressive-terrain/solar-loader-observation-prepared-local-2026-10-31/`.
[Sources, contrôles et plan compactés](experiments/solar-loader-repro-local-2026-10-31/manifest.json).
Sources produit, binaires, packs, preuves et cinq espaces Git préservés ; aucun
APK construit ou téléphone utilisé pendant cette préparation.

## Suite vérifiée

Le [diagnostic A53 suivant et l'expérience locale de fin de geste](SONDE_SOLAIRE_M_OBSERVATION_A53_ET_GARDE_2026-10-31.md)
réussissent avec restauration native complète. Les deux passages A n'ont pas
reproduit la perte de terrain. Une intervention locale contrôlée la reproduit
et montre une garde manquante de l'état prescrit ; la garde ajoutée refuse cette
condition. La cause exacte de l'ancien cas natif demeure non démontrée et son
exclusion n'est pas levée.
