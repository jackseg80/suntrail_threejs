# Normales — comparaison mémoire préparée, 29 octobre 2026

La comparaison réelle référence/candidat est préparée : cinq paires alternées,
quatre états mémoire par passage et restauration de l'APK entrant. Aucun accès
A53 dans ce lot. Le lecteur mémoire admis sur téléphone est réutilisé ; le
candidat reste expérimental dans Three.js, sans adoption ou nouvelle publication.

## Correction du banc nécessaire avant les mesures

Les anciens APK sont vérifiés par empreinte mais ne sont pas utilisés pour ces
nouveaux cycles. Leur banc conservait une liste forte des matériaux retirés,
utile au diagnostic des uniforms mais susceptible d'influencer la rétention.
Il extrayait aussi les pixels des bitmaps de normales dans le thread principal
de la référence, avec des surfaces et tableaux temporaires absents du candidat.

Le contrôle causal local retrouve quatre extractions en référence et quatre
entrées fortes après retrait. Le banc mémoire conserve désormais un compteur
numérique, sans référence aux anciens matériaux. Les journaux sont bornés
(64 opérations, quatre derniers témoins, huit fenêtres maximum). Les extractions
et hachages de rasters propres au diagnostic sont retirés des cycles mémoire.

Les témoins portent explicitement des **hashes attendus issus de l'admission
antérieure**, pas de nouvelles valeurs mesurées. Les chunks workers sont
strictement identiques à ceux de la paire déjà admise et les mêmes extraits
Suisse sont utilisés. Les huit différences du candidat restent inchangées.
Les formats/dimensions sont encore contrôlés et les images sont comparées.

## Vérifications locales et APK

- 22 images finales exactes, identiques au témoin Chromium antérieur : cinq
  retours depuis le cache et cinq rechargements après éviction par variante.
- Quatre workers persistants par variante ; zéro extraction de bitmap dans le
  thread principal des deux versions corrigées. Les images après retrait sont
  uniformes ; le lecteur de cache utilisé sur Android confirme les contenus et
  métadonnées après les cycles.
- TypeScript référence/candidat, syntaxe et lint passent. 28 tests du conducteur
  couvrent notamment refus, changement de scène/processus, restauration,
  installation incertaine, portée des accords et statistiques descriptives.
  Les 29 tests du lecteur admis et les suites produit inchangées sont réutilisés.

Les nouveaux APK sont produits en remplaçant seulement les assets publics du
banc puis alignés et signés avec sa clé debug existante. Tous les autres octets
décompressés — DEX, manifeste, ressources, bridge/configuration — sont identiques
aux APK précédents et communs aux deux variantes. Aucune nouvelle permission ou
compilation native. Certificat identique, signature v2 et alignement vérifiés.
La clé privée n'est pas archivée. Aucun build Gradle, pack complet ou projet copié.

| Variante | APK debug local | SHA-256 |
| --- | --- | --- |
| Référence | `reference-memory.apk`, 7 619 781 octets | `c31470f0e6bf538420be8f8fa3de0b065230f0c278fbe2f31ede61c0a30892c9` |
| Candidat | `candidate-memory.apk`, 7 619 781 octets | `ef631e83cc9a1ea9a77bfcfcb3c9c292cc086cb49282c3eba00ac22f319b1b86` |

Ces fichiers restent sous `outputs/progressive-terrain/normal-memory-unbiased-bench-local-2026-10-29/`.
Ils ne sont pas installés. Le contrôle de lecture A53 admis précédemment reste
valide ; ses 159,64 Mio descriptifs ne deviennent pas un gain comparatif.

## Campagne native proposée

Contrat `banc-five-memory-pairs-cache-cycles-v1` : dix passages dans l'ordre
AB, BA, AB, BA, AB. Banc seul est arrêté puis mis à jour à chaque passage, sans
effacement de données. Vérifier APK, UID et première installation ; exiger un
nouveau processus applicatif à chaque passage. Aucun guidage/REC actif admis.

Dans chaque passage : quatre tuiles chargées, après cinq retours chauds depuis
le cache, après cinq évictions/rechargements, puis après retrait/éviction final.
Chaque état a une image et un cache contrôlés avant/après le PSS, une attente
fixe de deux secondes avant lecture, des processus/services stables et une
température normale. Les 40 sommes de rapports PSS restent des instantanés
successifs ; les coûts et bornes sont conservés. Pas de collecte de trace/FPS.

Limiter le lot à 15 minutes, dont deux minutes réservées à la restauration,
1600 commandes et 11 installations maximum (dix passages et retour entrant).
Arrêter les mesures au premier refus, sans reprise ou exclusion silencieuse.
Fermer les connexions/redirections possédées puis remettre l'APK entrant exact
`7bb2dd5c…`, vérifier ses contenus de cache, UID/première installation et les
identités des autres SunTrail. Aucun reset ou réglage commandé. La conservation
octet par octet de tous les fichiers internes Android n'est pas revendiquée.

Si une installation n'a pas d'issue confirmée, ne pas lancer une autre mutation
à l'aveugle : signaler la restauration en attente. Téléphone branché, éveillé
et déverrouillé requis pour terminer les contrôles. Une veille/déconnexion peut
empêcher la clôture automatique ; aucun contournement du verrouillage prévu.

## Interprétation fixée avant les résultats

Conserver les cinq différences candidat–référence de TOTAL PSS pour chaque état,
avec médiane et étendue. Le SwapPss et les estimations graphiques ne sont pas
additionnés au TOTAL PSS. Ne pas traiter des lectures successives comme un pic
absolu. Ces cycles de cache ne sont pas une perte/restauration de contexte WebGL.
La charge fixe de quatre tuiles ne qualifie pas toute l'application, les gestes,
les FPS, l'énergie ou le S23. Aucun gain ni adoption automatique à partir des
allocations ou d'une paire partielle. Les refus de trace antérieurs restent clos.

Préparation locale commitée uniquement. Accord distinct requis avant installation
sur l'A53, conformément à CLAUDE.md. Produit et cinq espaces Git préservés ; les
sept défauts de format historiques restent signalés, aucun check global vert
revendiqué. Preuves : [manifest](experiments/memory-unbiased-bench-local-2026-10-29/manifest.json).
