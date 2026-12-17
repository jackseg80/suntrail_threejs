# SunTrail Banc — configurations locales préparées le 20 octobre 2026

Les configurations du banc distinct sont générées et passent **15 tests statiques**.
La syntaxe des trois scripts Gradle est aussi analysée sans les exécuter.
**Aucun Gradle, compilation Android, APK ou accès téléphone dans ce lot.**
L’autorisation de construction de cette capsule reste volontairement fermée.

## Projet préparé

Le petit projet est situé dans
`outputs/progressive-terrain/normal-isolated-bench-config-local-2026-10-20/project/`.
Il ne copie ni le dépôt, ni le pack, ni le Web ou les assets de Diagnostic.
Il possède ses propres settings, build scripts, manifeste, règles de transfert,
configuration Capacitor, liste de plugins et activité de démarrage.

- Identifiant : `com.suntrail.threejs.benchmark`, nom **SunTrail Banc**.
  Namespace de ressources : `com.suntrail.threejs` ; activité entièrement
  qualifiée `com.suntrail.threejs.benchmark.BenchActivity`.
- AGP 9.2.0, Java 21, SDK 24/36/36 et indicateurs de compatibilité actuels.
  Debug uniquement ; les variantes non debug sont désactivées dans le source.
  Aucun keystore de production ni plugin Google Services n’est chargé ici.
- Ressources de thème/icône existantes référencées en lecture, ressources debug
  de banc prioritaires. Les sources Java de l’application SunTrail ne sont pas
  intégrées : pas de `MainActivity`, Room ou service de suivi de l’application.
- Capacitor et quatre plugins sont référencés : App, Filesystem, Network,
  Preferences. Les plugins natifs GPX, Recording, Browser, Geolocation et achats
  ne sont pas enregistrés dans cette coque.
- L’activité de banc conserve l’immersion d’écran, sans traitement des actions
  de notification REC. Son source refuse les nouvelles intentions autres que
  MAIN ou contenant des données/ClipData. Le manifeste ne publie que le launcher.

La coque allégée sera identique pour A et candidat, mais ne représente pas
l’intégralité des allocations ou services de SunTrail. Un delta de rendu mesuré
dans ce banc ne sera pas un chiffre de PSS total de l’application de production.
L’absence de certains plugins peut aussi modifier le démarrage du Web : sa
compatibilité fonctionnelle reste à vérifier avant toute mesure.

## Manifeste, données et réseau

Le manifeste propre ne déclare ni service, provider, récepteur, seconde activité,
callback OAuth ou import GPX. Les permissions Internet, GPS, facturation,
stockage partagé et services de suivi sont marquées pour retrait lors de la
fusion ; seule la lecture d’état réseau est directement accordée par ce source.
Il faut encore vérifier le résultat fusionné et compilé avec les bibliothèques.

`allowBackup=false` est associé à des exclusions explicites des neuf domaines
root/file/database/sharedpref/external et DE, pour les anciennes règles et pour
cloud-backup/device-transfer. Les règles sont propres au banc ; celles de SunTrail
restent inchangées. Les autres modes de transfert applicables à la cible devront
aussi être vérifiés lors de la qualification native.

Le serveur Capacitor est fixé à `https://localhost`, page
`/app.html?mode=test`, sans serveur distant ou navigation wildcard. **Ce réglage
de navigation n’est pas un filtre de toutes les requêtes Web.** La permission
Internet marquée pour retrait et la réduction des plugins sont des protections
de source, pas une preuve d’isolation native exécutée.

En particulier, le client WebView Capacitor consulté peut déléguer des URL à
`launchIntent`. Le refus des navigations externes, des accès partagés et des
actions cloud reste à raccorder/vérifier avant un essai. Le fonctionnement des
assets et du pack hors réseau doit être prouvé ; aucun repli réseau ne sera
ajouté silencieusement pour faire passer le banc.

Les assets préparés ne contiennent pour l’instant que les deux configurations
Capacitor : **ni application Web ni pack**, donc aucun APK d’essai complet.
Le marqueur de données possédées, la réinitialisation déterministe et ses
preuves restent à préparer. Aucun effacement ou reset n’est autorisé ici.

## Sorties séparées et verrou de construction

Les cinq modules natifs référencés restent dans `node_modules`. Le build racine
prévoit de rediriger les sorties de tous les projets sous `build-output/` de la
capsule et verrouille ces propriétés. Cela évite de choisir les anciens dossiers
de sortie pour les bibliothèques. L’effet réel de cette configuration reste à
contrôler lors de l’évaluation Gradle.

Les settings exigent un futur accord de construction local dans `build-gate.json`,
le mode hors ligne, un cache projet possédé et une unique tâche locale parmi
assemblage debug/fusion de manifeste. Le fichier livré contient
`localBuildAuthorized=false` et `phase=prepared-config-only` : ces settings
ne sont pas une commande de lancement. Aucun wrapper n’est copié ou exécuté.

Les caches utilisateur Gradle, les scripts d’initialisation éventuels et la
résolution des dépendances ne sont pas encore qualifiés. Leur inventaire et
leur coût disque doivent précéder la première évaluation. Les sources/plugins
natifs transitifs devront être figés ; les 72 pins présents couvrent les entrées
consultées et ressources, pas tout ce graphe.

Les mécanismes utilisés sont ceux documentés par
[Gradle pour les projets](https://docs.gradle.org/current/userguide/directory_layout.html)
et [AGP pour le cycle des variantes](https://developer.android.com/build/extend-agp).
Leur syntaxe vérifiée ne remplace pas une évaluation avec AGP 9.2.0.

## Contrôles réalisés et limites

Les 15 tests utilisent les fichiers préparés en mémoire et injectent notamment :
identité production/Diagnostic/Progressive, shared UID, démarrage natif étranger,
réactivation Internet/GPS/achats, permission doublonnée, service/provider/récepteur,
OAuth, backup/D2D ou domaine DE omis, plugin interdit, serveur distant,
suppression de verrou, assets de production, sortie étrangère et release activée.
Les cas refusent processus, sockets et ouvertures de fichiers pendant les tests.
Ce validateur de cohérence n’est pas un interpréteur général ou sandbox Gradle.

Une JVM distincte, avec l’exécutable Java et le JAR Groovy épinglés, convertit
les trois scripts en AST. Elle ne charge pas Gradle. Une instruction valide
qui lèverait une exception si elle s’exécutait reste non exécutée ; une syntaxe
invalide est rejetée. **Ce sont des contrôles de parsing**, sans résolution de
plugins, fusion de manifeste, compilation de l’activité ou lancement Android.

La validation statique garde donc faux : manifeste fusionné qualifié,
compatibilité Java/native/Web, politique réseau en fonctionnement, isolation
native, autorisations installation/reset et performance. Le plafond de 5 ms,
le refus à 5,6 ms et les campagnes rejetées restent inchangés.

## Suite concrète

Inventorier d’abord JDK/caches et dépendances natives en lecture seule, figer les
entrées transitives et préparer le contrôle des sorties effectives. Ensuite,
dans une capsule de construction distincte autorisée, vérifier la fusion du
manifeste et la coque hors ligne avant de composer les Web A/candidat.
Navigation, absence d’effets externes, initialisation possédée et rendu devront
passer avant toute autorisation d’installation. Aucun A53 n’est nécessaire pour
la prochaine étape locale.

Racine de preuves :
`outputs/progressive-terrain/normal-isolated-bench-config-local-2026-10-20/`.
Lire `quality.json`, `tests.log`, `groovy-syntax.json`, `inputs.json`, `review.json`
et `HANDOFF.md`. Treize fichiers de configuration, aucun fichier binaire lourd
créé. Anciennes sources, produit, deux APK, cinq espaces et travaux étrangers
préservés. Commit local sans push.
