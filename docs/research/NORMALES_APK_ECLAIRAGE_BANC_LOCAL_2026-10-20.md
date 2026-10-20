# APK du banc avec contrôle éclairé — 20 octobre 2026

Les deux APK debug de SunTrail Banc sont compilés et vérifiés avec le pilote
d'éclairage corrigé. Ils réutilisent la signature du Banc déjà installé et le
code natif des APK précédents. Aucun accès au téléphone, installation ou
réinitialisation dans ce lot. La correction sur A53 reste à qualifier.

## Assemblage et contenu

Les nouvelles copies reprennent les fichiers natifs précédemment vérifiés et
les assets Web exacts du lot `normal-isolated-bench-lighting-local-2026-10-20`.
Seul le chemin de signature dans les deux fichiers Gradle est adapté pour
réutiliser la clé locale existante. La clé privée n'est ni dupliquée ni archivée
dans Git ; aucune clé de production utilisée. Les anciens APK restent conservés.

Chaque variante a passé une préparation à blanc puis un assemblage hors ligne :
153 tâches debug contrôlées, dont 119 exécutables exécutées, avec sorties dans
les dossiers propres au lot. Assemblages d'environ 33,8 et 33,6 secondes, sans
tâche d'installation, publication, release ou nettoyage. Réserve de disque de
4 Gio et limite de cinq minutes surveillées pendant chaque assemblage.

- Identité : `com.suntrail.threejs.benchmark`, version 5.92.2-benchmark/code920,
  activité `com.suntrail.threejs.benchmark.BenchActivity`, debuggable.
- SDK minimal déclaré24, cible36. Signature APK v2 et alignement16K vérifiés.
- Même certificat dédié :
  `2a12fd11569c8cc82aa029a4492aa1ee49a06e6a6caca041507a8e1f9680dc29`.
- 21 assets exacts : 20 fichiers préparés plus `native-bridge.js` fourni par
  Capacitor, vérifié contre son fichier source déjà épinglé et l'ancien APK.
  Les 406 entrées de ressources restent identiques aux ressources admises.
- Dix DEX identiques entre variantes et octet pour octet aux anciens APK :
  6320 classes, six classes de garde/activité du Banc et quatre plugins attendus.
  Aucune classe des services SunTrail de REC, suivi ou import GPX.
- Permissions exactes : état du réseau et permission AndroidX propre au Banc.
  Aucun ajout de permission INTERNET, GPS ou stockage. Configuration compilée
  `DisableDeploy=true`, origine autorisée `https://localhost` uniquement.

Le premier lecteur de contenu avait oublié l'asset de bibliothèque Capacitor et
conservé le compte22 de l'ancien bundle. Il s'est arrêté sans modifier les APK.
Le lecteur corrigé construit le jeu attendu depuis les sources préparées et le
fichier de bibliothèque déjà épinglé, puis exige l'égalité exacte des 21 noms
et empreintes. Le lecteur initial et son diagnostic sont conservés. Aucune
reconstruction ni tolérance de contenu ajoutée après ce refus.

## Artefacts

Sous `outputs/progressive-terrain/normal-isolated-bench-lighting-apk-local-2026-10-20/`,
chemin de chaque APK : `<variante>/build-output/app/outputs/apk/debug/app-debug.apk`.

| Variante  |  Octets | SHA-256                                                            |
| --------- | ------: | ------------------------------------------------------------------ |
| référence | 8084316 | `c1cc11ce1c6081f4393c32a8a18f75bc6b61af2a7d7ea2a147c457163775e6e0` |
| candidat  | 8085520 | `6687e29a97e7264f620f25bd214606573bbe6c4f4f1d2847948fad6bb416516b` |

Le lot occupe environ82,3Mio, dont15,4Mio d'APK. Après assemblage : C:26,2Gio et
D:12,1Gio libres. Aucun pack terrain volumineux ou APK recopié dans Git.

## Limites et suite

Les six cycles Web, les 26 gardes et les 2015 tests produit du lot précédent sont
réutilisés : leurs entrées sont inchangées et les assets livrés sont exacts.
Le contrôle global de formatage conserve ses sept échecs préexistants. Ce lot
ajoute les contrôles de compilation, contenu, signature et syntaxe des scripts.
Il ne démontre pas le fonctionnement du nouveau contrôle sur le GPU de l'A53.

Prochaine étape : proposer un accord distinct pour mettre à jour uniquement
SunTrail Banc avec la référence corrigée, puis vérifier chargement et rendu en
s'arrêtant au premier refus. Aucun reset implicite. Le Banc est déjà installé ;
l'accord de première installation est consommé. Les autres applications SunTrail
restent hors périmètre. Le candidat n'est pas encore à installer ou mesurer.

Three.js est conservé. Isolation native complète, coût réel de capture de5ms au
maximum, fluidité/CPU/PSS/énergie et comparaison finale restent ouverts.

Preuves : `quality.json`, `source-copy.json`, `inventory.json`, `signing/identity.json`,
et par variante `preflight/`, `execution/`, `apk-content.json`, `dex-summary.json`,
signature, alignement et configuration compilée. Archive :
`experiments/isolated-bench-lighting-apk-local-2026-10-20/manifest.json`.
