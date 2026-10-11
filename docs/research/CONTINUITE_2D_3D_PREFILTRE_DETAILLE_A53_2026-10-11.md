# Continuité 2D→3D — contrôle détaillé sur l’A53

Campagne unique `native-v1-prefilter-profile`, close le 11 octobre 2026 à
11:56 Europe/Zurich, depuis le lot local `d4f256e5`. Autorisation humaine
`call_73dd974505f84cceadefe73f5c4b30f7` : « Oui, installe et compare ».

Le test s’arrête sur la référence avant toute transition 3D : un contrôle
prend 9,0 ms, au-delà du budget inchangé de 5 ms. Le découpage détaillé
attribue 6,5 ms à l’étape de lecture des phases compactes. Le candidat
n’est pas installé et aucun passage de rendu de 30 secondes n’est effectué.
Comparaison et gain non qualifiés ; référence et moteur existant maintenus.

## Preuve et portée

| Observation                                | Résultat                                            |
| ------------------------------------------ | --------------------------------------------------- |
| Contrôles préalables                       | 9, maximum 9,0 ms                                   |
| Lecture compacte                           | 1, durée murale 6,5 ms                              |
| Dernière étape du contrôle lent            | Validation des phases, environ 0,6 ms               |
| Étape la plus longue                       | Lecture des phases, différente de la dernière étape |
| Population du contrôle lent                | 45 tuiles, 1 opaque, 6 en chargement                |
| Motif d’attente                            | Préparation non prête                               |
| Rejets grossiers / lectures de disposition | 0 / 0                                               |
| Commande 3D / captures / mesures mémoire   | Aucune                                              |
| Candidat installé ou observé               | Non                                                 |

Les durées par étape et le résidu se réconcilient avec les 9 ms du contrôle.
Les neuf attentes sont consignées par motifs fixes ; les instruments possédés
par la campagne sont retirés. La référence est le même APK qualifié
`fb553018…`, contenant le lecteur réel et le vrai cache applicatif. Aucun
APK reconstruit, pack copié, cache purgé, retard artificiel ou budget assoupli.

Cette durée murale englobe l’exécution et d’éventuelles interruptions ou
suspensions. Elle ne prouve pas que le lecteur consomme 6,5 ms de CPU, ni
que le moteur est plus lent. Le précédent passage de référence avait
réussi avec un contrôle maximal de 4,3 ms ; ce nouveau résultat ne permet
donc pas de garantir le coût natif du protocole en début de chargement.
La cause précise et l’effet de l’instrumentation restent indéterminés.

## Restauration et validation

APK Diagnostic entrant `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`
restauré ; réglages bruts réécrits puis vérifiés après redémarrage. Deux
cycles contrôlés, seconde ouverture exacte. SHA, UID et première installation
des trois applications, redirections, luminosité et cinq espaces Git préservés.
Diagnostic arrêté. Aucune donnée effacée ; SunTrail et Progressive préservés.

`execution.completed:false` décrit uniquement l’arrêt de comparaison ;
la liste contient une seule erreur, à cette étape, et aucun échec de restauration.
La revue hors ligne valide les installations, la réconciliation des durées,
l’absence de commande et de candidat, les nettoyages et la conservation.
Les dépendances qualifiées et preuves des campagnes antérieures sont revérifiées
par empreintes. Les 34 tests et 12 contrôles Chromium du lot local inchangé
restent applicables ; aucun contrôle global du produit annoncé vert.

Archive : `docs/research/experiments/prefilter-attribution-native-2026-10-11/`.
La revue, les preuves publiques et leurs empreintes y sont conservées ; les
réglages privés restent exclusivement dans le répertoire local ignoré.

## Décision et suite

Clore cette série de tentatives d’admission précoce stricte : elle ne fournit
pas une comparaison suffisamment fiable pour adopter la continuité 2D→3D.
Ne pas relancer une campagne close, reconstruire les APK inchangés ou augmenter
le budget pour obtenir un passage. Le candidat reste expérimental, sans
intégration ni preuve de gain de chargement, de fluidité, de RAM ou d’autonomie.

Les améliorations caméra et zoom 2D précédemment validées restent distinctes
de ce prototype. Le plan général mémoire/rendu n’est pas entièrement qualifié
par cet essai. La prochaine action utile est locale : rapprocher les résultats
déjà acquis des critères du plan, préciser les scénarios utilisateur restant à
évaluer et décider de l’intérêt d’un protocole de bout en bout moins intrusif.
Toute nouvelle campagne nécessite un protocole concret validé et son autorisation
propre. Aucun changement de moteur, promotion, push ou publication dans ce lot.
