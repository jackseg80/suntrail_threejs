# Reprise référence/candidat/référence sur A53 — 21 octobre 2026

La séquence fonctionnelle complète passe sur l'A53, sans effacer les caches.
Les trois passages donnent exactement les mêmes pixels et retrouvent les mêmes
contenus et métadonnées de cache. Le candidat utilise la représentation RG des
normales attendue. La référence corrigée est remise et laissée installée.
Ce résultat ne mesure pas encore la vitesse ou la mémoire système.

## Autorisation et préconditions

Accord humain : « Oui, installe et contrôle les reprises », pour la séquence
référence → candidat → référence corrigée, lecture préalable des caches,
arrêt au premier refus, sans effacement ni changement des quatre autres SunTrail.
L'autorisation excluait explicitement la mesure de vitesse.

L'A53 était reconnu et déverrouillé avec le bon APK entrant, mais le Banc fermé.
Le premier préflight s'est arrêté sans mutation. Après ouverture du Banc par
l'utilisateur, un nouveau relevé a confirmé les conditions attendues. L'ancienne
version affichait alors « Préparation refusée » car elle refuse ses propres
caches existants. Ce message ne provenait pas des nouveaux APK.

Le lecteur de caches reprend le module d'admission local vérifié. Seule sa
façade de phase est isolée pour l'inspection ; elle ne modifie pas la phase du
Banc entrant. Les sources et la sortie du lecteur sont épinglées. Un défaut de
préfixe de chaîne du lecteur s'est arrêté avant redirection ou inspection des
caches ; seule cette erreur locale a été corrigée, sa trace conservée. Aucun
APK ou contenu de cache n'avait alors été modifié.

## Observations natives

A53 SM-A536B, SDK36. Avant toute mise à jour, les deux caches et leurs quatre
images sont admis par la vérification exacte des noms, requêtes, tailles,
empreintes et métadonnées. Le cache offline est vide ; aucun autre stockage
Web ou service worker n'est admis. Après chaque mise à jour, le nouveau pilote
retrouve cet état et passe son admission native.

| Passage | Variante           | Image native SHA-256                                               | Estimation applicative des textures de tuiles |
| ------- | ------------------ | ------------------------------------------------------------------ | --------------------------------------------: |
| 1       | référence          | `fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427` |                           9437184 octets,9Mio |
| 2       | candidat           | identique                                                          |                           7340032 octets,7Mio |
| 3       | référence corrigée | identique                                                          |                           9437184 octets,9Mio |

Empreinte logique de l'origine, identique avant et après les trois passages :
`0c76c1501e024bd3af5bbd0c2795f3e1b84f55be3992c66d97940a4af328d9c4`.
L'égalité concerne les contenus et métadonnées vérifiés, pas l'identité physique
des objets de cache ; le worker peut réécrire les blobs identiques.

Chaque passage confirme quatre tuiles, treize textures et une géométrie, quatre
dessins et9216 triangles. Format des normales : RGBA dans la référence, RG dans
le candidat. Les témoins des rasters et normales correspondent au même profil
Suisse épinglé. La sonde DFG reste active et allouée. Aucune erreur GPU observée
pendant les lectures ; compteur de rendu14 inchangé avant/après, sans redessin
commandé. Les trois captures Android ont aussi été inspectées : terrain visible.

La différence de2097152 octets est celle du compteur applicatif de textures de
tuiles sur ces quatre tuiles. Elle ne prouve pas une baisse de2Mio du PSS, de
l'allocation réelle du pilote graphique ou de la mémoire totale du téléphone.
Aucun gain de FPS, CPU, énergie ou temps de chargement n'est déduit.

## Préservation et état final

Trois mises à jour en place et trois lancements commandés, sans reset, suppression
de cache, relance imprévue ou fenêtre de mesure. L'identifiant applicatif et la
date de première installation du Banc restent identiques. Les identités et
versions des quatre autres SunTrail restent inchangées entre toutes les lectures.
Leurs données n'ont pas été ciblées ; leur intégrité octet par octet n'est pas
qualifiée. Aucun changement de réglage utilisateur commandé.

Les quatre redirections de diagnostic créées ont été retirées. Aucun message
d'exception Java fatale dans les journaux capturés pour l'identité du Banc.
La référence corrigée laissée installée est l'APK du lot du21 octobre :
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
Il s'agit de la nouvelle référence autorisée, pas de l'ancien APK entrant.

## Décision et suite

La compatibilité fonctionnelle de la représentation RG et la reprise avec les
caches connus sont acquises pour ce profil fixe sur A53. Three.js reste le moteur
retenu. La généralisation à d'autres terrains, gestes et charges applicatives
ne découle pas de ce seul contrôle.

Prochaine action locale : préparer le protocole borné de coût du contrôle
d'image puis les fenêtres de rendu, en conservant la limite de capture≤5ms et
les empreintes de départ identiques. Le coût réel de capture, l'isolation native
complète, le PSS et la comparaison de fluidité restent ouverts. Aucun nouvel
essai de performance n'est autorisé par l'accord consommé de ce lot.

Sources produit et APK inchangés. Les2015 tests et contrôles Web du lot local
restent valides ; les sept problèmes de formatage préexistants restent signalés.
Contrôles ciblés de syntaxe et lint des nouveaux scripts de diagnostic/clôture.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-origin-a53-2026-10-21/`,
notamment `before/`, `reference-1/`, `candidate/`, `reference-2/`, postflight et
quality. Archive : `experiments/isolated-bench-origin-a53-2026-10-21/manifest.json`.
L'essai est clos ; ne pas rejouer ses lanceurs. A53 débranchable pour la préparation.
