# Attribution FrameTimeline vérifiée en local — 26 octobre 2026

Le montage du 21 octobre est réutilisable pour examiner une trace de Banc, avec un contrôle supplémentaire nécessaire : **vérifier aussi le statut de l’image SurfaceFlinger reliée à celle de l’application**. Le nouvel adaptateur local le fait explicitement ; l’ancien analyseur et les résultats historiques ne sont pas réécrits. La compatibilité réelle de Banc sur l’A53 reste inconnue.

## Contrôle ajouté

Le contrat explicite `bench-frametimeline-coverage-v1` enveloppe l’analyseur `bench-trace60-v1`. La requête conserve maintenant l’identifiant de ligne et l’instance de processus de l’application, ainsi que ceux du compositeur, son PID, son nom, son type de tranche et son statut de présentation. L’ancien SQL conservait le lien et sa fin, mais pas ce statut : il ne pouvait donc pas vérifier à lui seul qu’une image système reliée n’avait pas été abandonnée. C’est une lacune de la préparation, pas un faux résultat natif déjà démontré.

La surface doit correspondre exactement à celle déclarée extérieurement, jamais à une sélection automatique de la surface la plus active. Les autres surfaces du même processus sont seulement inventoriées. Toutes les lignes doivent appartenir à l’instance de processus attendue. Une image application non abandonnée exige un lien unique vers une tranche d’affichage de SurfaceFlinger, avec statut présenté reconnu, durée terminée et instance du compositeur stable. Jointure multiple pour une image, liens absents, jetons ambigus, fin antérieure à celle de l’application, compositeur redémarré ou image système abandonnée sont refusés. Plusieurs images application peuvent partager la même image d’affichage cohérente : elle n’est comptée qu’une fois.

Les protections existantes de pertes, horloges, bornes temporelles et durée de vie du processus restent exécutées. Les images abandonnées côté application sont distinguées ; un ensemble ne contenant que celles-ci ne prouve aucun affichage. Les vérifications portent aussi sur les lignes sélectionnées en marge de la fenêtre : le refus reste volontairement conservateur. Ce module ne collecte rien et n’offre pas de lanceur téléphone.

## Preuves obtenues

**17 tests locaux réussis** : chaîne de calcul antérieure conservée, contrat absent, lignes vides, mauvaise surface, autres surfaces, identité différente, statut système inconnu/abandonné, lien absent, jointure multiple, jeton ambigu, changement de compositeur, mauvais type de tranche, durée incomplète, absence d’image présentée, pertes et changement d’horloge. Une vraie base SQLite exécute la nouvelle requête sur des données synthétiques : elle conserve le lien manquant, refuse une image système abandonnée, accepte le cas cohérent et refuse une jointure ambiguë. L’exemple conserve les bornes conditionnelles de deux à trois images ; ce sont des données synthétiques, sans FPS téléphone.

Le vrai lecteur déjà présent, épinglé par empreinte, exécute **une requête locale** sur la trace Diagnostic historique également épinglée. Les **20 colonnes attendues** sont reconnues et aucune ligne Banc n’est présente. Cela prouve la compatibilité SQL de ce lecteur et le refus d’une couverture Banc absente ; aucune fenêtre historique n’est reclassée. Aucun lecteur ou trace n’est téléchargé, copié ou reconstruit. Les 21 tests de l’analyseur antérieur sont réutilisés après contrôle d’identité ; les 17 nouveaux tests restent un lot distinct.

La [documentation officielle FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline), consultée le 26 octobre, distingue les images abandonnées par le compositeur, décrit les liens par jetons et l’attribution par couche. Elle signale une limite de prise en charge des SurfaceViews. Il reste donc à constater la présence des événements de la surface exacte de Banc, sans la présumer pour sa WebView. Un lien de composition ne démontre pas que chaque dessin WebGL a produit un contenu visuel distinct, ni la durée GPU, ni le coût de la trace.

## Suite et conservation

Prochaine étape locale : préparer le transport de trace détenue et le raccorder à ce contrôle, avec durée et taille bornées, accusé de démarrage, arrêt/fermeture des seules ressources possédées, conservation des refus et vérification sur données simulées. Le brouillon historique de 70 secondes ne doit pas être lancé directement. Aucun nouveau plan d’essai appareil ou accord natif n’est créé ici.

Lot : `outputs/progressive-terrain/normal-frametimeline-coverage-local-2026-10-26`, notamment `coverage.py`, `test_coverage.py`, `schema_check.py`, `schema-check.json`, `synthetic-analysis.json` et `quality.json`. Archive dérivée : `docs/research/experiments/frametimeline-coverage-local-2026-10-26`. Sources produit et données privées historiques inchangées, cinq espaces de travail préservés, aucun accès téléphone, APK, réglage ou push. L’A53 n’est pas nécessaire à la prochaine préparation locale.
