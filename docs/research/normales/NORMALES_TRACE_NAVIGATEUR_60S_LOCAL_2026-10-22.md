# Trace attribuée à une fenêtre de rendu Web de 60 secondes

État vérifié le 22 octobre 2026. HEAD entrant ef63a44cce92b035e805c4003db8f595b9157433.

Un seul nouveau passage réel du terrain de référence dans un navigateur neuf :
3 601 dessins soumis sur une fenêtre nominale de 60 000 ms, deux images conformes,
une trace Chrome sans perte déclarée et deux repères uniques sur le même thread.
Ce lot valide le raccordement technique d'une trace légère à une enveloppe de la
fenêtre Web. Il ne qualifie ni le CPU, ni les images présentées, ni le candidat,
ni la mémoire ou la fluidité de l'A53. Three.js reste le moteur retenu.

## Contrat et périmètre

Contrat distinct owned-browser-trace-envelope60-v1. Le conducteur Web, son runtime,
les 18 fichiers compilés de référence et les anciens collecteurs restent inchangés
et vérifiés par empreinte. Aucune reconstruction du terrain, installation, lecture
ADB ou intervention téléphone. Aucun APK, pack ou navigateur copié dans l'archive.

La trace ne demande que blink.user_timing, sans échantillonnage JS, systrace,
capture d'écran ou profil mémoire. Configuration explicite recordUntilFull,
4 Mio de tampon et de sortie, chunks de 64 Kio, 80 lectures maximum. Budget global
100 s incluant 2 s de nettoyage réservé ; travail Web 90 s maximum, commandes 1 s,
fin de trace 5 s. Ces plafonds sont propres à ce contrat et ne relèvent pas les
limites des anciens essais. Les plafonds de réponse sont contrôlés après réception,
pas avant allocation par CDP. La catégorie demandée ne constitue pas un profil CPU.

L'accusé vide de démarrage établit la propriété avant travail et arrêt. Un démarrage
refusé ou ambigu ne déclenche aucun arrêt de trace. Arrêt essayé une fois, flux connu
fermé, client possédé détaché. Les erreurs et données partielles sont conservées ;
aucun réessai de collecte. Le dépassement du tampon est mémorisé et vérifié à la fin
du travail, puis avant admission finale ; il n'interrompt pas lui-même le dessin en
cours. Un délai côté hôte ne prouve pas l'annulation distante : le contexte et le
navigateur possédés sont ensuite fermés. Le journal est en mémoire jusqu'à son
écriture finale et n'est pas présenté comme résistant à un crash.

## Attribution observée

Deux performance.mark à nom aléatoire propre à l'essai entourent runWindow via
l'adaptateur. Chaque marque utilise le contexte unique déjà lié, vérifie frame,
loader, URL, epoch et horloge de document ; coût hôte complet limité à 250 ms.
Aucun repère n'est ajouté à l'intérieur de la boucle des dessins chronométrés.
Le runtime et les cinq lectures d'horloge du conducteur restent inchangés.

- Chromium 151.0.7922.34, Node v22.22.3, SwiftShader ; ceci n'est pas le GPU A53.
- Fenêtre nominale 60 000 ms ; fin observée 9,9 ms après la borne nominale.
- Session Web 60 087,9566 ms ; capture complète 60 172,0136 ms.
- Trace 60 426 octets, deux lectures, six événements ; aucune perte déclarée.
- Repères uniques, même PID 64712 et TID 55504, phase I, ordre strict.
- Enveloppe navigateur 60 028,5 ms ; enveloppe trace 60 028,529 ms.
- Marge avant la fenêtre 2,3 ms ; marge après sa borne nominale 26,2 ms.
- Coût complet des deux repères : 2,3182 et 6,2891 ms.
- Cinq lectures d'horloge : 2,1145 / 1,5668 / 4,6607 / 3,8846 / 4,758 ms.
- Images complètes hors fenêtre : 3,9 / 5,1 ms ; hash conforme avant et après :
  876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912.
- Aucun changement de page observé, erreur de page, appel distant ou erreur de fermeture.

L'enveloppe est plus large que la fenêtre de dessin. Les deux horloges ne sont pas
calibrées et aucune interpolation n'est admise : pas de tranche exacte de 60 s
revendiquée dans la trace. Le PID/TID est celui des marques Chrome et ne constitue
aucune identité Android. Le champ traceCaptured=false du conducteur historique
reste correct pour son propre périmètre ; la nouvelle preuve de collecte est
séparée dans browser-result.trace et quality.traceCollected.

SHA-256 trace : cd905fe699e15fcdcc73a47c9b6cf05f9e96ea6db93f8af896d6a938a398c236.

## Validation et conservation

24 tests déterministes passent : cycle possédé, refus de démarrage, accusé invalide,
nettoyage après erreur de travail, perte/format/compression, doublon de fin,
débordement, lecture, absence de progression, dépassement de taille, détachement,
plafonds, exclusion du natif, base64, attribution manquante/dupliquée/autre thread,
catégorie/horloge/bornes et changement de loader avant marque.

Une première vérification hors ligne lisait les contrôles d'image avec une mauvaise
structure (c.value au lieu de c.hash). Son refus et son code sont conservés ; lecture
corrigée, mêmes données revérifiées sans relancer le navigateur ni modifier le
collecteur exécuté. Le fichier browser.mjs.unit-input.txt conserve aussi le montage
initial avant correction de fermeture d'adaptateur, effectuée avant le passage réel.
Les empreintes avant exécution et les versions exécutées sont conservées ; la mise
en forme est vérifiée équivalente. Les 2 015 tests produit et contrôles TS/lint déjà
valides sont réutilisés après preuve d'identité du produit ; sept défauts de format
antérieurs restent ouverts, aucun check global vert revendiqué. Cinq espaces de
travail et les artefacts entrants sont préservés.

Preuves locales : outputs/progressive-terrain/normal-bench-web-trace60-local-2026-10-22/ ; archive compacte :
docs/research/experiments/bench-web-trace60-local-2026-10-22/manifest.json.

## Suite utile

Reste à raccorder une preuve indépendante des images réellement présentées et une
identité/horloge native vérifiée avant toute comparaison de vitesse A/B sur A53.
Cette trace légère suffit pour l'attribution de l'enveloppe ; multiplier les passages
Web identiques n'apporterait pas de conclusion téléphone. La calibration A/B,
les cinq répétitions alternées, PSS et scénarios du bilan restent ouverts.

Sources primaires consultées : [protocole Tracing](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/pdl/domains/Tracing.pdl),
[protocole IO](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/pdl/domains/IO.pdl),
[User Timing](https://www.w3.org/TR/user-timing/). Les réponses réelles de Chromium
et le flux conservé constituent les preuves de ce passage, plutôt qu'une hypothèse
de compatibilité fondée seulement sur la documentation courante.
