# Sonde solaire M — série Grindelwald A53 partielle

Le 31 octobre 2026, la tentative unique autorisée de cinq paires alternées
**s'arrête à la deuxième paire**, conformément au contrat. Quatre passages sont
conservés, une paire acceptée ; la reproductibilité sur cinq paires n'est pas
qualifiée. L'APK entrant, les quinze préférences et le réglage USB sont restaurés.
Aucun passage supplémentaire ni autre scène n'est lancé.

## Première paire acceptée

L'ordre A puis M passe tous les contrôles : terrain exactement identique,
80 tuiles avant et 86 après le trajet, profils, poses, valeurs solaires et
compteurs exacts. Les lots de trois sondes sont chronométrés hors mouvement.

| Phase | A, médiane de trois lots | M, médiane de trois lots | Réduction descriptive |
| --- | ---: | ---: | ---: |
| Avant le trajet | 80,5 ms | 8,8 ms | 89,1 % |
| Après le trajet | 87,9 ms | 10,9 ms | 87,6 % |

Tous les lots sont conservés. Cette paire supplémentaire conforte l'intérêt
de M sur les sondes ponctuelles, sans constituer les cinq répétitions prévues.
La paire fonctionnelle du 30 octobre reste comptée séparément.

## Deuxième paire exclue

Dans l'ordre M puis A, chaque passage termine son trajet et ses gardes locales.
Mais la comparaison trouve, après le trajet, **71 tuiles dans A contre 86 dans M**.
Les 15 absentes sont une bordure nord/ouest, chargée puis retirée pendant A.
Les rasters et métadonnées des 71 tuiles communes sont identiques. Avant le
trajet, les populations correspondent encore à 80/80.

**Les valeurs solaires calculées restent identiques** pour les trois points et
les trois lots, avant comme après. Les compteurs de travail terrain diffèrent
après mouvement. Les entrées physiques et compteurs ne correspondant plus,
la paire entière reste exclue et son gain n'est pas calculé. Cette observation
ne démontre pas une erreur du calcul solaire de M.

Le contrôle s'arrête à `pair-2/matching`. Aucune paire de remplacement, aucune
agrégation présentée comme cinq paires, aucune exécution Zurich/Zermatt.
Le bilan retient les succès partiels et le refus, sans reclasser celui-ci.

## Analyse locale de la sélection du terrain

Le profil, l'origine, les positions, quaternions et matrices finales correspondent.
Les deux files de chargement sont calmes depuis trois secondes. La stabilité
seule ne garantit donc pas une population identique : les 71 tuiles constituent
un état calme, pas une attente encore occupée.

Les caches ont chacun 120 entrées ; la simple éviction LRU ne peut pas être
désignée comme cause sur cette seule observation. Les traces des tuiles absentes
attestent leur construction puis leur retrait pendant le passage A.

Une piste géométrique est établie hors ligne : restreindre les 86 clés de M au
rayon 5 autour du centre prescrit produit **exactement** les 71 clés de A.
Le chargeur étend normalement ce rayon à 6 selon l'angle interne des contrôles.
L'angle et le rayon effectif au moment de la sélection n'ont pas été relevés.
Il s'agit d'une piste précise, **pas d'une causalité démontrée**. La pose vérifiée
à chaque rendu ne prouve pas l'état interne utilisé par un chargement intermédiaire.

## Restauration, durée et preuves

Les mises à jour A, M, A puis entrant sont vérifiées. L'APK signé entrant exact
est restitué ; les quinze préférences passent deux redémarrages neufs et trois
écritures avec pause attestée. Les autres SunTrail restent préservés, les
connexions/enfants locaux sont fermés et le maintien éveillé USB revient de 2
à sa valeur initiale 0. Aucune restauration en attente.

La fenêtre de commandes observée dure **16 min 9 s**, sous le plafond de 55 min.
614 commandes instrumentées se terminent sans échec. Les trois copies complètes
temporaires d'APK PC sont retirées ; les recettes compactes et packs restent
conservés. Les quatre relevés bruts, captures et préférences privées restent
sur le PC, hors Git. Le bilan ne duplique pas les quatre relevés complets.

Le rejeu local vérifie indépendamment l'appariement de la paire acceptée, ses
calculs de synthèse, les identités restaurées et les hashes des preuves.
Les sources produit et cinq espaces Git restent préservés.
Capsule : `outputs/progressive-terrain/solar-repeatability-grindelwald-a53-2026-10-31/`.
[Sources et preuves compactes](experiments/solar-repeatability-grindelwald-a53-2026-10-31/manifest.json).

## Décision et suite

M reste **désactivé par défaut**. Aucun gain de fluidité générale, mémoire ou
autonomie n'est admis, et la série de cinq paires reste incomplète.

La prochaine action est locale : reproduire ou observer la décision du chargeur
(centre, rayon effectif, angle interne, pose lors du changement). Le protocole
doit conserver les chargements normaux et l'appariement strict. Allonger le
délai, ignorer la bordure manquante ou remplacer la paire exclue ne résout pas
la différence constatée. Une nouvelle session longue attendra une méthode
concrète vérifiée ; l'accord de cette tentative est consommé.

La [reproduction locale et la préparation d'observation ciblée](SONDE_SOLAIRE_M_CHARGEUR_REPRO_LOCAL_2026-10-31.md)
reproduisent le mécanisme de retrait des 15 clés avec un angle interne périmé,
sans démontrer la cause native. Le refus de cette série reste inchangé. Un
diagnostic séparé de deux passages A est préparé, sans nouvelle autorisation
téléphone ni qualification de gain.
