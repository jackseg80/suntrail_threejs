# Normales — deux APK du banc construits, 20 octobre 2026

Les APK debug référence et candidat de **SunTrail Banc** sont construits et
vérifiés localement. Ils partagent l'identité `com.suntrail.threejs.benchmark`,
la signature de test, les dix fichiers DEX et les ressources natives. Leurs
fichiers Web correspondent exactement aux deux variantes du pilote admis.
**Aucun APK n'a été installé et aucun téléphone n'a été utilisé.**

## Construction et contrôles

Deux nouvelles capsules sont copiées depuis la fusion Android précédente.
Seuls leurs `settings.gradle` et `app/build.gradle` changent : tâche unique
`:app:assembleDebug`, contrôle de variante, signature debug propre au banc.
Les sources Java, manifeste, ressources et assets applicatifs ne changent pas.
Une clé locale est créée pour ce banc ; aucune clé de production n'est utilisée.
La clé privée reste dans le dossier local `signing/`, exclu des archives Git
pour ce fichier ; le certificat public et son empreinte sont conservés.

Un graphe à blanc est inspecté avant chaque assemblage. Les 153 chemins de tâches
sont ensuite figés et vérifiés à l'exécution, avec sorties dans les dossiers
possédés des sept projets. Aucune tâche release, installation, publication,
nettoyage ou test appareil n'est admise. Les assemblages hors ligne durent
42,6 s pour la référence et 31,3 s pour le candidat, avec 119 tâches actionnables
exécutées chacun. Aucun réessai de construction n'est nécessaire.

| Variante  | APK                                                          |           Taille |
| --------- | ------------------------------------------------------------ | ---------------: |
| Référence | `reference/build-output/app/outputs/apk/debug/app-debug.apk` | 8 083 843 octets |
| Candidat  | `candidate/build-output/app/outputs/apk/debug/app-debug.apk` | 8 085 035 octets |

Contrôles effectués sur chaque APK final :

- `apksigner verify` réussit, signature v2 valide et certificat identique au
  certificat debug local. Empreinte SHA-256 publique :
  `2a12fd11569c8cc82aa029a4492aa1ee49a06e6a6caca041507a8e1f9680dc29`.
- `zipalign` valide les alignements, y compris la vérification de page de 16 Kio.
- L'identité benchmark, la version 920 / `5.92.2-benchmark`, le caractère
  débogable et le launcher `BenchActivity` sont confirmés dans l'APK. Les SDK
  déclarés sont minimum 24 et cible 36 ; cela ne qualifie pas toutes les versions
  Android correspondantes.
- Seuls `ACCESS_NETWORK_STATE` et la permission signature AndroidX propre à
  l'identité benchmark figurent dans les permissions accordées. Pas d'Internet,
  GPS, stockage général ou permission de service REC/guidage ajoutée.
- Les 22 assets et les 406 entrées de ressources compilées correspondent
  exactement aux preuves précédentes, dont le manifeste binaire. Le profil,
  worker et pont Capacitor sont ceux attendus, sans pack complet embarqué.
- L'inspection du XML embarqué confirme `DisableDeploy=true` et
  `https://localhost`, sans origine générique.
- Les dix DEX sont strictement identiques entre APK : 6 320 classes définies,
  garde et launcher du banc présents, quatre plugins natifs attendus présents.
  Aucune activité produit ou classe REC/Tracking/GPX de SunTrail n'est embarquée.
  Les classes de ressources du namespace historique sont conservées.

Le premier contrôle a refusé le nom de champ SDK attendu par le lecteur : cet
`aapt2` émet `minSdkVersion`, pas `sdkVersion`. La sortie initiale et le lecteur
initial sont conservés ; seul le lecteur est corrigé. Les APK ne sont pas
reconstruits et aucune exigence de SDK n'est assouplie.

## État et suite

Les builds occupent environ 77 Mo au total, APK compris. Après exécution, environ
26,1 Gio restent libres sur C: et 12,2 Gio sur D:. Aucun nettoyage n'est effectué.
Les sources produit étant inchangées, les 2 015 tests, TypeScript et lint produit
encore valides sont réutilisés ; le contrôle global de format conserve ses sept
signalements préexistants. Les nouveaux scripts sont vérifiés syntaxiquement.
Les douze cycles Web précédents restent valides puisque les assets sont exacts.

La prochaine étape utile est un **premier contrôle Android avec l'APK référence
uniquement** : vérifier d'abord l'A53 et l'absence d'une installation Banc déjà
occupée, puis demander l'accord d'installation de cette nouvelle application.
SunTrail production, Diagnostic et Progressive ne sont pas ciblés. Aucun reset,
remplacement d'une application existante ou campagne de restauration n'est
autorisé par ce lot. L'APK candidat est conservé pour la comparaison ultérieure.

Le fonctionnement réel de WebView, l'injection HTML, le serveur Capacitor sous
`blockNetworkLoads`, l'isolation native, le retour à un état de banc propre et
le coût de capture <=5 ms restent non qualifiés. Aucun gain CPU/PSS/FPS/énergie
sur l'A53 n'est déduit de la réussite des assemblages. Aucune publication/push.

Preuves :
`outputs/progressive-terrain/normal-isolated-bench-apk-local-2026-10-20/`
(`quality.json`, `inventory.json`, `source-copy.json`, `signing/identity.json`,
`signing/bench-debug.der`, capsules `reference/` et `candidate/`). Par capsule :
`preflight/`, `reviewed-graph.json`, `execution/`, `signature.txt`, `alignment.txt`,
`badging.txt`, `compiled-cordova-config.txt`, `dex-summary.json`, `apk-content.json`.
Git conserve les sources, configurations et preuves compactes ; les APK,
builds, caches et la clé privée ne sont pas dupliqués dans l'archive Git.
