# Capture cache aplatie — résultat local du 17 octobre 2026

**Le prototype n'est pas retenu. Son transport JSON est plus petit, mais la
capture régresse dans les six modèles principaux. Il n'est raccordé ni à
l'assemblage Diagnostic ni au produit. Aucun APK ou accès téléphone.**

L'étude part de `be85dc79d926d9c8081cff98b5816f81dec4d751`. Le conducteur local
précédent reste inchangé. Three.js est conservé ; le refus A53 à 5,6 ms pour
un plafond de 5 ms demeure fermé. La phase cache représentait 3,1 ms de cet
arrêt historique, sans nombre d'entrées connu. Les formes de ce banc viennent
d'autres captures réussies : leur cache ne doit pas être attribué à cet arrêt.

## Hypothèse et contrôle

Le schéma expérimental 3 remplace les objets de ligne et les quatre descripteurs
de bindings par un vecteur de 35 scalaires par entrée. Il conserve chaque
binding, les identifiants temporaires par appel, les pins et l'ordre LRU. Il ne
retient ni propriétaire ni état entre appels. Le PC reconstruit le schéma 2 et
appelle le décodeur canonique existant. Un masque explicite empêche JSON de
transformer une métadonnée `undefined` en `null` silencieusement.

Le contrat écrit avant l'implémentation demandait égalité fonctionnelle et
absence de régression médiane au premier appel comme en répétition dans chacun
des six modèles principaux. Ce critère de poursuite locale n'est pas satisfait.
Il n'est pas modifié après mesure ; aucune répétition favorable n'est recherchée.

Le prototype inclut ses validations de scalaires et utilise une autre séquence
de recherches dans la Map d'identifiants. Le résultat porte sur cette
implémentation complète, pas sur les seuls tableaux ni sur tous les formats
compacts possibles. Le témoin est le lecteur de cache à recherche d'identifiant
optimisée déjà préparé le 13 octobre, pas le premier prototype historique.

## Résultats

Neuf tests Node passent : 500 populations, JSON aller-retour, limites 0/512 et
refus 513, pins, alias, LRU, objets décodés indépendants, getters mutables,
erreurs avec même préfixe de lectures, mutation de la Map pendant l'itération,
transport malformé et métadonnées non scalaires. Le premier lancement donne
8/9 : une injection affectait à `null` un emplacement déjà absent, donc ne
modifiait rien. Le test corrigé vise un binding présent ; la preuve initiale
est conservée. Aucun rejet du décodeur n'a été affaibli.

Le banc Chromium utilise 120 contextes neufs, cinq paires alternées par
forme/classe, les helpers minifiés et de vrais `ImageBitmap`, `HTMLCanvasElement`
ou `OffscreenCanvas` avec des textures Three.js. Le premier appel est chronométré
avant toute capture de vérification ou chauffe. Vingt appels précèdent ensuite
cinq lots de cent appels répétés. Les sorties canoniques sont identiques dans
chaque paire, zéro erreur de page et les 120 contextes sont fermés.

| Forme / raster        | Premier appel témoin → aplati | Répétitions, variation médiane |
| --------------------- | ----------------------------: | -----------------------------: |
| 65 / bitmap           |              0,170 → 0,215 ms |                         +9,6 % |
| 65 / HTMLCanvas       |              0,150 → 0,180 ms |                        +47,3 % |
| 65 / OffscreenCanvas  |              0,150 → 0,200 ms |                        +63,7 % |
| 120 / bitmap          |              0,295 → 0,375 ms |                         +2,2 % |
| 120 / HTMLCanvas      |              0,240 → 0,300 ms |                        +36,7 % |
| 120 / OffscreenCanvas |              0,225 → 0,315 ms |                        +33,5 % |

Un écart positif signifie plus lent. Les JSON cache passent de 23 263 à
15 084 octets pour la forme 65 (−35,2 %) et de 49 210 à 26 478 octets pour
la forme 120 (−46,2 %). Le décodage hôte ajoute un étage : médianes de
0,180–0,235 ms pour le témoin contre 0,255–0,375 ms pour le prototype sur ces
formes. Les coûts individuels de sérialisation sont conservés séparément ; ce
ne sont pas des mesures de transfert Android.

Les stress synthétiques 160/512 conservent aussi leurs régressions et maxima.
À 512/HTMLCanvas, le maximum du premier appel atteint 1,095 ms pour le
prototype contre 0,745 ms pour le témoin. Le cas 160/bitmap améliore légèrement
les répétitions mais régresse au premier appel ; il ne compense pas les six
cas principaux défavorables.

Ces microtemps sur PC ne sont pas des FPS et ne mesurent pas le snapshot
complet. Les formes 65/120 proviennent de captures historiques ; les pixels et
le partage des images/buffers sont synthétiques. Un contexte neuf n'est pas
un nouveau processus Chromium ni un démarrage froid Android. Aucune réduction
de PSS, de coût GPU ou d'énergie n'est déduite du nombre d'objets ou du JSON.

## Décision et conservation

La réduction du transfert ne justifie pas le surcoût observé. Cette variante
est arrêtée au laboratoire, sans raccordement aux vrais modules, compilation
Diagnostic ou proposition d'APK. Les contrôles fonctionnels locaux n'en font
pas un lecteur natif qualifié. Les plafonds, campagnes fermées et preuves
antérieures sont conservés.

Le travail ouvert reste la réduction du coût de la capture complète et le
raccordement natif de référence, avec admission physique des horloges, coûts,
identités et restauration. Ce résultat ne donne aucune raison de demander un
nouvel essai A53 de cette variante. Le plan mémoire/rendu et la décision
RG/gardes restent ouverts ; aucun changement de moteur n'est proposé.

Les sources produit et dépendances sont identiques au lot précédent : ses
2 015 tests, TypeScript et preuve ESLint sont réutilisés, sans relance globale.
Les sept écarts de formatage connus restent ouverts. Syntaxe, ESLint et
formatage à code exécutable équivalent sont vérifiés pour les helpers de ce lot.
Les cinq workspaces et travaux étrangers sont préservés ; aucun push.

[Archive et empreintes](experiments/normal-flat-cache-local-2026-10-17/manifest.json).
Le contrat, les sources, les échecs, les 120 mesures et la revue sont conservés
sans nouveau pack, APK, pixels natifs ou réglages privés.
