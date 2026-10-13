# Correction locale du contrôle caméra — 13 octobre 2026

**Le validateur corrigé accepte en relecture locale la préparation réelle A53
sauvegardée et rejette les changements de cadrage ou de dernière soumission.
62 tests passent. Le résultat natif original reste non validé et inchangé ;
aucun nouvel accès téléphone, APK ou gain mémoire/fluidité.**

Base Git `dffc48bf5cf35e1a4abbb6e250c0f30f141d95cf`, après archivage du
[contrôle A53 et de sa restauration](NORMALES_REFERENCE_3D_CONTENU_A53_2026-10-13.md).
Correction isolée dans `outputs/progressive-terrain/normal-camera-gate-local-2026-10-13`.
Les sources exécutées du pilote fermé et les preuves natives restent intactes.

## Correction et vérification

La requête comprend position, cible et origine ; la caméra observée comprend
position, cible, quaternion et matrices monde/inverse/projection. L'ancienne
égalité intégrale comparait ces deux formes incompatibles. Le nouveau contrôle
compare exactement position/cible à la requête et origine à l'origine demandée,
puis tous les composants de la caméra observée à la dernière caméra soumise.
Les formes, longueurs et nombres finis sont exigés. L'égalité numérique accepte
uniquement la normalisation de zéro signé par JSON, sans arrondi ni tolérance.

La fixture utilise maintenant une vraie `PerspectiveCamera` Three.js et des
formes distinctes pour requête/observation. Les tests ajoutés emploient aussi
les données complètes sauvegardées de l'A53 : reproduction de l'échec original,
acceptation locale corrigée, mutations de position/cible/origine, matrices et
quaternion, absence de dernière soumission, champs absents, tailles incorrectes,
valeurs non finies et écart d'un epsilon. Les gardes de contenu, couverture,
résidence, budgets et restauration restent testées par la suite héritée.

62 tests Node passent, syntaxe et ESLint sur les trois fichiers corrigés passent,
formatage sémantiquement équivalent vérifié. Les autres sources copiées sont
octet exactes à la qualification précédente. Les suites produit inchangées ne
sont pas rejouées. Les cinq espaces Git et sept fichiers étrangers sont préservés.

## Portée et suite

La relecture locale admet résidence/contenu/couverture de **cet enregistrement**,
sans modifier `completed:false` ou `contentFingerprintAdmitted:false` de l'essai
natif. Ce n'est ni une qualification générale de la méthode, ni une comparaison
référence/candidat, ni une preuve de PSS, FPS ou autonomie. Le coût observé de
l'empreinte complète était 4,35 s, la relecture/vérification des canvas 165,8 ms ;
ces contrôles restent hors fenêtre de performance. La capture 2D à 4,9 ms
reste très proche du plafond 5 ms.

Aucune liaison de qualification native créée pour cette copie locale : son CLI
refuse de lancer une installation sans elle. Aucun pilote natif prêt ou autorisé
par cette correction, aucune relance de la campagne fermée. Aucun changement
produit/dépendance, push ou publication ; Three.js reste retenu, RG/gardes isolé.

Prochaine action locale : raccorder le validateur corrigé au parcours de
comparaison référence/candidat et vérifier les liaisons sources/APK avant une
nouvelle admission de méthode. Réutiliser les APK si leurs actifs qualifiés
correspondent ; ne pas reconstruire ou multiplier les binaires par défaut.
Un futur essai appareil devra avoir un parcours propre et une autorisation
distincte. Les fenêtres/horloges, présentation Android, PSS et répétitions du
candidat restent ouverts ; l'observation de référence seule ne les remplace pas.

[Revue](experiments/normal-camera-gate-local-2026-10-13/review.json.gz),
[tests](experiments/normal-camera-gate-local-2026-10-13/tests-final.tap.gz),
[provenance](experiments/normal-camera-gate-local-2026-10-13/source-provenance.json.gz),
[validateur corrigé](experiments/normal-camera-gate-local-2026-10-13/executed-sources/pilot/content-gate.mjs).
