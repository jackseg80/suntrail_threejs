# Sonde solaire M — artefacts Diagnostic actuels

Le 30 octobre 2026, les variantes Diagnostic A et M sont assemblées depuis
`cb2c924c`, avec le code solaire intégré au principal. **Leur signature et leur
reconstruction sont vérifiées ; leur qualification fonctionnelle complète reste
ouverte.** Aucun accès au téléphone ni publication dans ce lot.

## Artefacts et conservation du disque

Les deux variantes utilisent les mêmes sources, données, conteneur Android et
réglages de compilation ; seul `VITE_SOLAR_TERRAIN_ENVELOPE` vaut respectivement
`0` et `1`. Le pont réservé à `mode=test` expose l'état courant et la sonde pour
l'automatisation. Il n'ajoute ni copie de la sonde de référence ni observateur
par appel aux calculs chronométrés. M reste désactivé par défaut dans le produit.

Les APK complets ont été assemblés, alignés, signés avec le certificat Diagnostic
historique, vérifiés, puis reconstruits à l'identique sur le PC. Leurs empreintes :

| Variante | SHA-256 de l'APK complet | Octets |
| --- | --- | ---: |
| A | `cfff4b8b02028c5afbb7ea8fa34d3b2b89f58151020a26abab54c4f99cd05247` | 652 947 614 |
| M | `475009f9e92bd77dc1a7d55c273ac6ee9b5eb857e5de044c227caad274d7df44` | 652 947 614 |

Pour éviter deux copies permanentes du pack Suisse, on conserve **deux recettes
de reconstruction exacte**, chacune accompagnée de ses segments signés hors du
pack. Ces segments représentent au total **65 494 542 octets, soit 62,46 Mio**,
au lieu d'environ 1,22 Gio pour deux APK complets. Les sorties web et preuves
s'ajoutent à ce total. Aucun APK complet nouvellement assemblé ne reste stocké.

La reconstruction dépend de l'ancien fichier
`outputs/progressive-terrain/solar-envelope-local-2026-10-05/suntrail-solar-M-diagnostic.apk`,
SHA-256 `ca622b96241feba41712e23cb3a6fe8dfc5bb921b1eef52be2e9c7beeb22c782`.
**Le conserver** : il fournit les 620 200 343 octets du pack Suisse commun.
Chaque reconstruction vérifie sa taille et son empreinte complète, les trois
segments, puis l'empreinte complète du nouvel APK, sans écraser une destination.
L'espace pour un APK complet temporaire devra être disponible avant utilisation.

Le paquet reste `com.suntrail.threejs.diagnostic`, version 5.92.2-diagnostic/920,
certificat `b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
Le contenu natif est identique au conteneur historique ; les fichiers web émis
correspondent aux empreintes des builds actuels. Aucun build Gradle, changement
de version, clé de production ou copie de clé privée. Les fichiers complets
temporaires propres à ce lot sont retirés après vérification positive uniquement.

## Contrôles locaux et refus conservés

- Deux builds actuels réussis, 56 fichiers chacun, sans copie du dossier public.
- Signature v2, certificat, alignement, contenu natif et web vérifiés pour A/M.
- Deux reconstructions complètes à l'octet près réussies.
- Huit tests du reconstructeur couvrent notamment corruption, sortie existante,
  sortie hors du projet, segment hors limites et empreinte finale incorrecte.
- Les 2 033 tests par variante, TypeScript et lint du lot d'intégration sont
  réutilisés après vérification des empreintes ; aucune source produit modifiée.
  Les sept défauts historiques de formatage restent présents.

Le premier essai navigateur n'a pas démarré, faute d'accès au navigateur depuis
son environnement restreint ; aucune installation de navigateur effectuée.
Le navigateur local existant a ensuite démarré A et lu le vrai pack Suisse.
Le protocole fonctionnel historique avec préparation commune a refusé la
stabilisation dans son délai inchangé de 45 secondes. Un second passage local
ajoute le relevé manquant au refus : même arrêt avant le trajet chronométré.

Ce relevé montre 94 tuiles actives chargées avec raster et mesh, zéro tuile active
en chargement, mais `isProcessingTiles=true`. Les traces comprennent 37 lectures
de préchargement, de clés distinctes, dont une sans événement de fin de worker
au moment du relevé. Cela situe le refus dans l'attente de la file agrégée ; cela
ne démontre ni blocage permanent, ni cause matérielle précise, ni régression M.
M n'a pas été exécuté par ce protocole et aucune paire de résultats solaires ou
durées n'est admise. Les navigateurs, contextes et serveurs locaux sont fermés.

## Suite et limites de décision

La prochaine action reste **locale** : expliquer ou adapter explicitement la
préparation au terrain actuel, sans supprimer l'exigence de file stabilisée,
sans augmenter discrètement les délais et sans refaire un pilote générique
du lecteur de mesures. Le refus A et ses traces sont disponibles pour cette
analyse ; ne pas lancer simplement une nouvelle série identique.

Un futur orchestrateur appareil devra ensuite lier ces nouveaux artefacts à
l'identité de l'application entrante et à sa restauration vérifiée. Il n'est
pas encore préparé ni autorisé : les anciens accords et runners RG ne peuvent
pas être réutilisés tels quels. Aucune demande d'installation n'est justifiée
par la seule réussite de la signature.

Les répétitions/scènes A/M, interaction solaire pendant l'usage, gestes réels,
hors ligne/pack manquant, contrôles mémoire applicables et périmètre S23 restent
ouverts selon `qualification-gaps.json` du lot d'intégration. Ce lot ne réduit
aucun critère du plan et n'établit ni gain de FPS, ni RAM, ni autonomie. La
décision RG direct demeure négative ; elle ne concerne pas l'optimisation M.

Capsule locale : `outputs/progressive-terrain/solar-envelope-current-apks-local-2026-10-30/`.
Recettes `A-recipe.json`/`M-recipe.json`, reconstructeur `apk_delta.py`,
`apk-quality.json`, refus `browser-attempt-2/` et `browser-attempt-3/`.
Les [preuves compactes](experiments/solar-envelope-current-apks-local-2026-10-30/manifest.json)
conservent scripts, recettes et contrôles ; aucun APK, segment binaire, pack ou
clé privée n'est ajouté à Git.

Complément du même jour : le [contrôle local avec GPU](SONDE_SOLAIRE_M_CONTROLE_LOCAL_GPU_2026-10-30.md)
réussit pour A et M avec les délais initiaux et des résultats solaires exacts.
Il lève le blocage local de préparation dans cet environnement ; les refus
ci-dessus restent conservés. Aucun changement des artefacts ni validation
appareil supplémentaire.
