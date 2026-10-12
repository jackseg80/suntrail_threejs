# Normales — pilote d'attente arrêté en 2D sur A53, 12 octobre 2026

**La lecture légère respecte le plafond de5 ms, mais le premier manifeste complet
de référence atteint5,9 ms et arrête le pilote en 2D. Aucun candidat installé,
transition3D ni fenêtre de30 s mesurée. Aucun gain mémoire/fluidité évalué.**
L'entrant et les fichiers sauvegardés sont restaurés exactement. Three.js reste
le moteur ; le candidat RG/gardes demeure isolé.

## Observation native

Autorisation explicite du propriétaire après le commit de préparation `67158b3a`
(35 tests Node et5 Python). A53 `SM-A536B`, serial `R5CT309CGAV`, déverrouillé,
sans guidage/REC, état thermique0 et batterie21,8 °C au preflight. APK référence
vérifié installé :
`785d637a3d11bc40c1ce2c19e1763e77495eeba550387b635f32c24c8828faa4`.

16 lectures légères, coût maximal **1,8 ms**. Les trois dernières sont calmes,
45 tuiles actives, aucun fading/préchargement, files privées et workers vides ;
elles couvrent1124,5 ms. Coûts respectifs0,1/0,1/0,2 ms. L'attente avant l'arrêt
prend9554 ms, sous le délai global60 s. Cette lecture ne qualifie pas le contenu
ni la population complète du cache.

Le premier manifeste complet lève `RESIDENCE_BUDGET`, durée totale
`5.899999991059303 ms`, plafond5 ms. Aucune observation complète n'est retournée
ou admise ; le compteur `fullObservations=0` compte les retours, pas les appels.
L'appel échoué est attesté par sa stack et sa télémétrie.

| Sous-phase mesurée | Durée arrondie |
| ------------------ | -------------: |
| Manifeste du cache |         3,5 ms |
| Tuiles actives     |         1,0 ms |
| Fading             |         0,2 ms |
| Files              |         0,4 ms |
| Workers            |         0,2 ms |
| Préchargement      |         0,2 ms |
| Métadonnées        |         0,4 ms |

Ce sont les sous-intervalles de **cet appel**, incluant lecture et construction
des valeurs et les coûts d'observation. Aucun échantillon répété, coût moyen ou
cause interne du cache n'est établi. Les horodatages supplémentaires font partie
du coût. La taille du cache complet n'est pas retournée sur cet échec : ne pas
lui attribuer les65 entrées du pilote antérieur.

Arrêt immédiat, sans retry ni changement de seuil. Aucune couverture3D,
empreinte complète, trace fraîche, présentation Android, PSS, comparaison du
candidat ou alignement natif n'est qualifié. La lecture légère fonctionne sur
ce passage ; le contrôle complet reste inadmissible.

## Restauration

Terminée le **12 octobre 2026 à23:08:20 Europe/Zurich**. Les six contrôles sont
vrais : trois APK exacts avec UID/version/première installation, réglages exacts,
fichiers sauvegardés exacts, redirections exactes, cinq espaces Git exacts et
Diagnostic arrêté. Production et Progressive conservés, aucune donnée effacée.

Entrant restauré :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Récupération existante réutilisée après égalité SHA ; backups frais de27136
octets de réglages et231936 octets de petites données. Les cookies/caches hors
répertoires sauvegardés ne sont pas déclarés intégralement restaurés.

[Revue](experiments/normal-readiness-a53-2026-10-12/review.json.gz),
[arrêt détaillé](experiments/normal-readiness-a53-2026-10-12/reference-settle-failure-2d.json.gz)
et [relais](experiments/normal-readiness-a53-2026-10-12/HANDOFF.md).
Données privées et gros binaires hors Git ; petites preuves et sources conservées.

## Décision et suite

Le pilote est consommé et la méthode complète n'est pas admise. Ce résultat
porte sur le contrôle de mesure de la référence, sans départager le candidat
ni démontrer un ralentissement du moteur. Aucune intégration des normales.

La suite est locale : analyser et alléger la construction du manifeste cache
et des descriptions de tuiles, qui représentent4,5 des5,9 ms de cet appel, tout
en conservant les clés/LRU/partages/contenus et les budgets. Ne pas supprimer
des critères, réchauffer arbitrairement un contrôle échoué ou relancer cette
paire pour remplacer l'échec. Une nouvelle méthode doit être préparée et testée
avant un autre essai autorisé. Pas besoin du téléphone pour cette analyse.
