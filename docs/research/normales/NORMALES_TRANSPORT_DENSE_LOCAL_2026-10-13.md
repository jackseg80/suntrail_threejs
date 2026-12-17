# Transport dense complet — étude locale du 13 octobre 2026

**Le prototype reconstruit exactement les données testées et réduit les messages
d'environ 29 % en 2D et 41 % en 3D. Mais leur création est plus lente sur les
six modèles observés du banc final. La piste est donc non sélectionnée pour un
APK. Aucun téléphone, changement produit ou gain de fluidité/mémoire.**

Base Git `22a6d0135fed9c9617e3887602193816bc986ae5`, après
[l'étude des parcours spécialisés](NORMALES_CAPTURE_SPECIALISEE_LOCAL_2026-10-13.md).
Les échecs A53 restent inchangés et les campagnes fermées ne sont pas rejouées.

## Contrat et vérifications

Le protocole local `schema:3 / cache-row-35-v1` conserve chaque entrée et chacun
des quatre bindings. Il remplace les objets de métadonnées par une liste plate
de primitives, avec 35 cellules par entrée. Les IDs restent locaux à l'appel,
l'ordre LRU et les pins sont conservés ; aucune donnée n'est triée sur le
téléphone, aucun propriétaire ou cache de métadonnées n'est conservé.

Les tags distinguent absence, présence, `undefined` et `null`. Les scalaires
invalides portent un marqueur de refus qui survit à JSON ; aucun objet de format
ou type ne sort du helper. Les tableaux creux, tags/payloads incohérents, champs
supplémentaires et changements de layout d'un même owner sont refusés. La
collision `undefined/null` dans une signature d'alias historique est aussi
refusée. La reconstruction hôte recrée les objets v2 puis utilise les décodeurs
historiques : le format canonique v1 reste identique pour les données valides.

13 tests Node passent : 1 000 populations complètes, neuf captures natives
sauvegardées, valeurs scalaires et JSON, mutations/alias/LRU/getters, schémas
mutuellement refusés, frontières exactes de 5 ms et 4 Mio, bounds et reçus du
vrai adaptateur hôte avec I/O simulées. Huit lectures d'horloge et sept phases
restent identiques. Le compteur d'erreur tient compte des rangées, pas des
cellules. Syntaxe, ESLint et formatage sémantique passent.

Le lecteur d'empreinte actuel exige des snapshots v2. Il reste intact ; ce
prototype n'est pas raccordé aux vrais modules ni à un pilote natif. Un raccord
complet devrait traiter explicitement cette compatibilité et ses gardes. Aucun
ancien scope/lecteur ne devine automatiquement le nouveau format. Le plafond
5 ms, la limite transport 4 Mio et les campagnes existantes ne sont pas changés.

## Taille et coût, séparément

La reconstruction des neuf messages A53 réussis est exacte ; les fichiers
originaux sont inchangés. Quelques valeurs représentatives, JSON compact :

| Capture sauvegardée          | Ancien message | Nouveau message | Réduction |
| ---------------------------- | -------------: | --------------: | --------: |
| 2D, 65 entrées / 45 actives  |  29 138 octets |   20 585 octets |    29,4 % |
| 3D, 120 entrées / 57 actives |  56 514 octets |   33 309 octets |    41,1 % |

Ce sont les mêmes métadonnées sous une autre représentation ; pas un comptage
de pixels, mémoire GPU ou PSS. Les textures/pixels ne sont pas reconstruits par
ce test de taille.

Deux bancs de 120 contextes Chromium frais sont conservés : avant puis après
simplification du traitement des nombres usuels. Chaque cas a cinq paires
alternées, avec ImageBitmap/HTMLCanvas/OffscreenCanvas réels, deux formes A53
et les tailles synthétiques 160/512. Le premier appel précède les captures de
vérification et la chauffe. Les sorties complètes sont reconstruites puis
rapprochées ; les vingt chauffes et cinq lots de cent appels servent seulement
à mesurer le comportement répété, sans sélection d'un passage favorable.

Dans le banc final, le premier appel médian est **10,2 à 19,0 % plus lent**
sur les six formes observées, les appels répétés **11,7 à 65,9 % plus lents**.
La seule amélioration froide d'un cas synthétique 160/OffscreenCanvas ne
compense pas ces régressions ; toutes les valeurs restent archivées. Aucun
dépassement de 5 ms sur ce PC ; aucune marge A53 déduite.

Ce chronométrage porte sur la création du snapshot brut, pas sur la
sérialisation native ou le trajet USB. Images/buffers et lecteurs de travaux
sont modélisés ; les classes de raster sont réelles mais leur partage et leurs
pixels sont synthétiques. Un paquet plus petit ne résout donc pas ici le
dépassement du coût synchrone observé sur A53. Aucun timing de rendu ou mémoire.

## Décision et prochaine action

Ne pas construire ou installer cette variante. Pas de nouveau protocole
d'essai natif, liaison de qualification, changement des dépendances ou sources
produit ; cinq espaces Git et travaux étrangers préservés, aucun push.
Three.js reste retenu et RG/gardes isolé.

Les petites variantes de capture examinées n'ont pas fourni une solution
régulière. Avant une autre optimisation, la prochaine action est un **audit du
contrat de mesure** : localiser précisément les contrôles par rapport aux
fenêtres, rapprocher leurs coûts et allocations temporaires déjà acceptés,
et examiner pourquoi chaque budget est nécessaire. Le seuil 5 ms demeure
applicable aux campagnes existantes ; cet audit ne doit pas relever un seuil
pour faire passer leurs données ni reclasser leurs échecs. Toute méthode
différente devra répondre à une question distincte, définir ses critères et
sa preuve de non-perturbation avant l'essai. Aucun A53 requis pour cet audit.

[Contrat](experiments/normal-dense-cache-local-2026-10-13/CONTRACT.md),
[revue](experiments/normal-dense-cache-local-2026-10-13/review.json.gz),
[tailles exactes](experiments/normal-dense-cache-local-2026-10-13/size-proof.json.gz),
[banc final](experiments/normal-dense-cache-local-2026-10-13/browser.json.gz),
[tests](experiments/normal-dense-cache-local-2026-10-13/tests-final.tap.gz).
