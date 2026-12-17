# Contrôle complet spécialisé — étude locale du 13 octobre 2026

**Le prototype conserve la capture complète et passe les tests des vrais
modules. Son premier appel est plus rapide dans les six modèles A53 du banc
final, mais ses appels répétés régressent et certains cas limites sont plus
lents. Il n'est pas sélectionné pour un APK. Aucun téléphone, nouveau binaire
ou gain produit ; le plafond 5 ms reste inchangé.**

Base Git `c7489bd7a1b4e63489c6b91162b0b595e3f93a8b`, après
[l'arrêt de la paire caméra](NORMALES_COMPARAISON_CAMERA_PILOTE_A53_2026-10-13.md).
Les campagnes natives fermées ne sont pas rejouées. Three.js reste retenu et
RG/gardes reste expérimental.

## Ce qui a été essayé et vérifié

La première piste remplace la fonction générique de mesure par un enchaînement
spécialisé des sept phases. Les trois fonctions temporaires de lecture des
actives/fading/métadonnées sont évitées. Les huit lectures d'horloge, leurs
positions, les champs retournés et les erreurs sont conservés. L'ordre des
getters et les phases d'erreur restent exacts, y compris lorsqu'un accès au
lecteur ou à l'état échoue avant l'entrée dans la phase suivante.

La seconde piste parcourt la Map interne sans fabriquer les paires de son
itérateur. Un modèle de Map directe réussissait sur PC mais échouait dans
l'application : le vrai cache est un `BoundedCache`. Ce modèle intermédiaire
est conservé comme preuve d'échec, pas comme qualification du raccordement.
Le prototype final utilise une méthode de visite en lecture seule injectée
uniquement par le plugin du laboratoire. Elle transmet valeur/clé sans exposer
la Map au visiteur et sans `get`, remise en LRU, éviction ou lecture partielle.
Chaque binding conserve son propre descriptif de texture : les métadonnées
partagées ne sont pas mémorisées ou dédupliquées.

11 tests Node passent : 500 populations de snapshots complets et 500 de cache,
sorties brutes/canoniques identiques, LRU/pins/alias, getters mutables, changements
du cache pendant la lecture, horloges invalides, frontières exactes de 5 ms et
bornes 512 entrées/128 tuiles. Sept tests des vrais modules passent pour chacune
des deux variantes, dont absence de changement LRU/éviction et propagation
d'une erreur de visite. Le programme TypeScript complet est valide pour les
deux assemblages, cinq fichiers de contrôle transformés par variante. Syntaxe,
ESLint et formatage sémantiquement équivalent passent. Sources produit et cinq
espaces Git sont préservés ; aucune dépendance ajoutée.

## Mesures conservées, portée limitée

Chaque banc comporte 120 contextes Chromium frais : cinq paires alternées,
deux formes tirées des captures A53 réussies, trois classes de rasters réelles
(ImageBitmap, HTMLCanvas, OffscreenCanvas), plus les tailles synthétiques 160
et 512. Le premier appel est mesuré avant toute capture de vérification ou
chauffe. Les captures complètes des deux fonctions sont ensuite rapprochées,
puis vingt appels précèdent cinq lots de cent appels répétés.

La spécialisation seule donne un premier appel médian inférieur dans cinq des
six modèles observés, avec une légère régression dans le sixième. Le modèle
de Map directe et son échec de raccordement sont conservés séparément. Le banc
final emploie l'interface de visite protégée réellement raccordée :

| Forme / raster           | Premier appel ancien → prototype | Écart médian froid | Écart médian répété |
| ------------------------ | -------------------------------- | -----------------: | ------------------: |
| 2D 65 / bitmap           | 0,260 → 0,210 ms                 |            −19,2 % |              +6,3 % |
| 2D 65 / HTMLCanvas       | 0,235 → 0,200 ms                 |            −14,9 % |              +3,8 % |
| 2D 65 / OffscreenCanvas  | 0,230 → 0,200 ms                 |            −13,0 % |              +9,4 % |
| 3D 120 / bitmap          | 0,330 → 0,295 ms                 |            −10,6 % |              +1,0 % |
| 3D 120 / HTMLCanvas      | 0,280 → 0,245 ms                 |            −12,5 % |              +0,3 % |
| 3D 120 / OffscreenCanvas | 0,280 → 0,270 ms                 |             −3,6 % |              +3,3 % |

Un écart positif signifie plus lent. Le cas limite synthétique 512/HTMLCanvas
régressait de 11,5 % au premier appel ; tous les coûts et maxima restent dans
les preuves, sans suppression des cas défavorables. Aucun dépassement de 5 ms
dans ces bancs desktop. Cinq paires et de si petits temps ne constituent pas
une garantie statistique ou native.

Les captures A53 fournissent les formes, layouts et alias de textures ; leurs
pixels ne sont pas reconstruits et le partage d'images/buffers est synthétique.
Les lecteurs queue/workers/état sont modélisés dans le chronométrage navigateur.
Les tests des vrais modules prouvent le raccordement fonctionnel, pas son coût
dans l'application minifiée ou sur WebView Android. Le temps répété inclut le
petit pilote de benchmark ; aucune extrapolation en FPS, RAM, GPU ou autonomie.

## Décision et suite

Les preuves natives historiques sont relues sans nouveau passage : l'arrêt
6,2 ms comportait déjà **5,2 ms pour le cache seul**, et le dernier arrêt
5,6 ms comportait 3,1 ms de cache. La spécialisation des autres phases ne
pouvait donc pas suffire dans tous les cas. Le modèle final réduit certains
coûts froids sur PC, mais ses régressions et l'absence de marge native établie
ne justifient pas une nouvelle construction/installation. Les deux pistes
restent au laboratoire ; aucune d'elles n'est sélectionnée pour un APK.

Ne pas relever le seuil, chauffer pour masquer le premier appel ou répéter une
campagne fermée. La prochaine action locale utile est l'étude d'un **transport
brut plus compact**, versionné, qui réduise les objets temporaires tout en
conservant chaque entrée/binding, ses métadonnées, les alias et l'ordre LRU,
puis reconstruise exactement le format canonique sur PC. Définir d'abord son
contrat et ses rejets avant d'implémenter ; pas de capture partielle, rétention
d'owners ou promesse de coût A53. Aucun nouvel essai téléphone préparé par ce
lot. Les critères mémoire/rendu du plan restent ouverts.

[Revue](experiments/normal-specialized-snapshot-local-2026-10-13/review.json.gz),
[banc final](experiments/normal-specialized-snapshot-local-2026-10-13/browser.json.gz),
[tests](experiments/normal-specialized-snapshot-local-2026-10-13/tests-final.tap.gz),
[contexte des arrêts natifs](experiments/normal-specialized-snapshot-local-2026-10-13/native-stop-context.json.gz).
