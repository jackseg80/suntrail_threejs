# Qualification mémoire séparée — lecteur local, 29 octobre 2026

La priorité suivante est de vérifier la mémoire du candidat de normales, sans
attendre la résolution de la capture des images présentées. Ce sont deux
mesures distinctes et leurs critères de validité restent inchangés. Aucun
nouveau gain ni nouvelle mesure téléphone dans ce lot.

## Pourquoi cette étape

Le contrôle fonctionnel Banc du 21 octobre est acquis pour quatre tuiles :
pixels identiques et représentation RG observée, estimation de textures de
9 à 7 Mio. Il ne mesure pas la mémoire réellement attribuée par Android.
La représentation CPU change également ; l'estimation GPU seule ne suffit
donc pas à retenir le candidat. La qualification mémoire peut écarter une
piste sans investir davantage dans sa mesure de fluidité.

## Travail local validé

Le nouveau lecteur utilise trois rapports A53 déjà conservés du 4 octobre,
provenant de Diagnostic. Il confronte le PID et le nom de chaque rapport aux
liaisons de services WebView et à leur client SunTrail déclaré. Il refuse un
renderer absent, supplémentaire, dupliqué ou lié à un autre client. Il exige
un rapport par processus, les unités KiB et un récapitulatif PSS non ambigu.

Il additionne uniquement les PSS des processus identifiés. Le swap et les
estimations de textures ne sont pas ajoutés une seconde fois. Le relevé
historique avec alerte thermique reste lisible mais exclu par le drapeau de
température. Huit tests passent sur ces données réelles et sur des corruptions
d'identité, de propriétaire, de format, de doublons et de température.

Ces anciens rapports A/K servent exclusivement à tester le lecteur. Ils ne
deviennent pas une comparaison des normales, ni une preuve de compatibilité
avec Banc. Les relevés successifs ne sont pas simultanés, l'ensemble complet
des processus Android/GPU n'est pas prouvé, et aucun pic ou résultat après
cinq cycles n'est qualifié. Aucun accès ADB, APK ou source produit modifiés.

## Suite précise

Préparer l'acquisition pour Banc avec identités de processus et liaisons de
services vérifiées avant et après les relevés. Refuser une disparition, un
redémarrage, un renderer non attribué ou une alerte thermique. Mesurer le coût
et les bornes temporelles des lectures au lieu de supposer leur simultanéité.
Ce raccordement n'est pas encore implémenté par le lecteur local.

Après cette admission, comparer référence et candidat sur les mêmes contenus,
états de caches et phases du Banc, avec images contrôlées hors mesure et
répétitions alternées. Distinguer mémoire à chaque phase, maximum échantillonné
et rétention après cinq cycles ; un maximum échantillonné ne prouve pas un pic
absolu. Aucun seuil de régression ou gain minimal inventé. La dispersion et les
limites sont conservées. Cette charge fixe ne qualifie pas toute l'application.

La fluidité, les autres scènes et le S23 restent à qualifier pour un candidat
effectivement retenu. Ne pas déduire les FPS ou l'autonomie de la mémoire.
Pas de nouveau plan appareil préparé, aucune demande d'installation à ce stade.

Preuves : [manifest](experiments/memory-reader-local-2026-10-29/manifest.json).
Sources réutilisées : [reprises Banc](NORMALES_REPRISE_BANC_A53_2026-10-21.md),
[limites de la méthode précédente](NORMALES_METHODE_MESURE_A53_2026-10-12.md),
[journaux clos](NORMALES_JOURNAUX_SERVICE_A53_INCONCLUSIFS_2026-10-29.md).
