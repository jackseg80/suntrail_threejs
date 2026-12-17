# Normales — attente de quiescence préparée, 12 octobre 2026

**Le nouveau contrôle est validé localement sur les modules de la référence et
du candidat. Aucun nouvel essai A53, APK, gain mémoire ou fluidité n'est acquis.**
Three.js reste le moteur ; le candidat RG/gardes reste isolé.

## Changement de méthode

Le [pilote A53 précédent](NORMALES_PILOTE_CONTROLES_A53_2026-10-12.md) est arrêté
pendant la préparation 3D de la référence, avec chargement encore observé à
l'entrée. Son manifeste résident lève le garde de coût, sans conserver la durée
exacte. Cette paire reste consommée ; elle n'est ni relancée ni remplacée.

Le nouvel assemblage de diagnostic ajoute une lecture `ready()` : tailles des
collections actives/fading, préchargements, files privées de chargement et de
construction, tâches/pending/inFlight/dispatch et workers occupés. Cette lecture
ne parcourt pas les tuiles ni le cache et ne lit aucune texture ou hauteur.
La boucle des charges des workers est bornée à 32, au-delà du maximum ordinaire
de 4 sur mobile/8 desktop. Compteurs absents, négatifs ou hors limites rejetés.
Le helper inclut sa validation dans son budget total de **5ms**.

Le collecteur attend trois lectures calmes couvrant au moins une seconde, puis
exige trois **manifestes complets stables**, également sur au moins une seconde.
Lectures légères, manifestes et temps des lecteurs partagent un délai total
unique de **60s**, sans deuxième délai ajouté. Si du travail reprend après la
lecture légère, les anciennes observations sont invalidées ; le même délai
continue. Tout manifeste coûteux échoue immédiatement, sans le réessayer pour
obtenir une durée favorable.

La lecture légère n'admet jamais le cache à elle seule. Le contrôle complet
précédent conserve les clés, LRU, partages, rasters, hauteurs, profils, files et
seuils ; les empreintes de contenu et la comparaison de la population complète
restent obligatoires pour la future paire. Pas de vidage de cache, GC forcé,
réhydratation ou mutation du produit.

## Erreurs mesurables

Le manifeste complet conserve sa forme de retour précédente. Les champs de
chronométrage ne sont pas ajoutés aux fingerprints. En cas de dépassement, son
exception conserve la durée totale et sept sous-phases : cache, actives, fading,
files, workers, préchargement et métadonnées. Aucun propriétaire GPU ou buffer
n'est conservé dans l'erreur. Si un lecteur échoue avant son horodatage final,
sa phase est identifiée et sa durée est explicitement **non mesurée**.

Ces lectures d'horloge supplémentaires comptent dans le coût du manifeste ; leur
coût A53 reste inconnu. La préparation ne garantit donc pas que le contrôle natif
passera ensuite. Un dépassement futur doit rester un arrêt, sous les mêmes 5ms.

## Validation locale

- **25 tests Node** : absence de parcours de cache/tuiles pendant l'attente,
  blocage des travaux privés, compteurs manquants, plafond de coût, budget partagé,
  reprise de travail entre les lectures, erreurs de lecteur, conservation des
  preuves et égalité du manifeste précédent.
- **4 tests sur les vrais modules par variante**, soit 8 : bridge absent hors
  mode test, helpers de fenêtre/fingerprint conservés, file privée de construction,
  saturation réelle des workers, cache/LRU inchangés.
- **TypeScript : zéro diagnostic** pour référence et candidat, sur les quatre
  modules de contrôle et les overlays propres à chaque variante.

Le premier test du collecteur a montré qu'un travail repris dans le premier
manifeste n'était reconnu qu'après trois lectures. Corrigé : cette reprise
invalide les observations immédiatement, avant de continuer l'attente. Une
première suite d'intégration n'a exécuté aucun test à cause d'un renommage Vite
refusé dans le sandbox ; son rapport est conservé, et les deux suites exécutées
avec le cache temporaire accessible passent réellement. Aucune règle de qualité
n'est assouplie pour contourner ces arrêts.

Sources produit, sept fichiers étrangers et cinq espaces Git préservés.
Pas de worktree, pack dupliqué, build APK, accès téléphone, push ou publication.
Sources/proofs compactes :
[qualification](experiments/normal-readiness-local-2026-10-12/qualification.json.gz)
et [relais](experiments/normal-readiness-local-2026-10-12/HANDOFF.md).

## Prochaine action

Raccorder ce collecteur à un nouveau pilote isolé, puis préparer les deux APK
Diagnostic contenant le nouveau bridge et vérifier leur contenu minifié et leur
signature. Les anciennes APK ne contiennent pas `ready()` : cette préparation
n'autorise pas à relancer l'ancien pilote avec elles. Une nouvelle installation
nécessitera une autorisation distincte après préparation complète.

PSS/pics/rétention, coûts des contrôles sur A53, fenêtres natives, présentations
répétées et comparaison générale restent ouverts. Les résultats précédents et
les corrections caméra/zoom adoptées sont conservés sans changement.
