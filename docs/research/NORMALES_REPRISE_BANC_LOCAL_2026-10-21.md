# Reprise du banc sans suppression de cache — 21 octobre 2026

Les reprises référence → candidat → référence passent localement sur une même
origine, avec les mêmes contenus de caches et les mêmes images. Deux APK sont
prêts et vérifiés. Aucun téléphone utilisé dans ce lot ; la reprise native reste
à qualifier avant la comparaison de performances.

## Admission des données et comparabilité

Le premier rendu A53 avait créé deux caches propres au Banc et quatre images
couleur. Le pilote refusait ensuite toute origine non vide. La nouvelle copie
du banc accepte uniquement une origine vide pour un contrôle fonctionnel, ou
l'empreinte complète de ce jeu de fixtures connu pour un essai comparatif.

`origin-admission.ts` exige exactement les caches `suntrail-offline-zones` vide
et `suntrail-tiles-v30` avec les quatre requêtes GET attendues, sans en-têtes de
requête. Les réponses doivent avoir statut200, statusText vide, type `default`,
aucune redirection, URL de réponse vide et aucun en-tête. Chaque corps est lu
avec une limite égale à la taille épinglée, puis vérifié par SHA-256 contre le
profil. Aucun fichier supplémentaire ou partiel n'est accepté. Les autres
stockages Web et les inscriptions de service worker doivent rester vides.

Ces métadonnées correspondent à `new Response(providedBlob.slice())` dans le
worker : la tranche du Blob n'a pas le type MIME du Blob source et la réponse
stockée n'a donc pas d'en-tête Content-Type. Un premier test, préparé avec un
en-tête ajouté à tort, a permis de repérer cette différence. L'état préparé et
la garde ont été corrigés ensemble, puis les reprises ont été refaites. Les
traces initiales sont conservées ; aucun contrôle d'empreinte n'a été assoupli.

Deux lectures d'admission doivent donner la même empreinte, avant et après la
préparation des blobs, avant création du terrain. Elles restent hors des
fenêtres de mesure. L'empreinte, le mode et le profil apparaissent dans les
snapshots et les fenêtres. Une origine initialement vide peut rendre le terrain,
mais `sample()` refuse d'y ouvrir une fenêtre comparative. Les fenêtres exigent
le mode `verified-fixture-cache` ; le pilote de comparaison doit en outre
exiger la même empreinte entre passages.

Le worker continue son traitement habituel et peut réécrire les quatre blobs
identiques. Les essais vérifient les contenus logiques, tailles, requêtes et
métadonnées conservés. Ils ne prouvent pas l'identité des objets de cache, ni
une exclusion atomique de tout écrivain concurrent. Aucun appel de suppression
de cache ou reset n'est ajouté. Aucune source produit ou Android n'est modifiée.

## Vérification locale

- Premier chargement vide : rendu identique admis, fenêtre comparative refusée.
- Quatre rechargements de la même origine : référence, référence, candidat,
  référence. Même empreinte complète de cache, images exactes au rendu admis,
  contenus logiques inchangés et quatre fenêtres de douze rendus sans travail
  lourd, chargement ou réponse dans ces fenêtres.
- Dix-neuf origines invalides refusées avant les workers/terrain : cache inconnu,
  incomplet ou supplémentaire, requête ou réponse inattendue, taille ou empreinte
  erronée, stockage local/session, IndexedDB ou service worker présents. Les
  contenus avant/après sont comparés et restent identiques, marqueur IndexedDB
  inclus.
- Six cycles habituels référence/candidat passent aussi, avec des caches de
  fixtures préparés dans des contextes de test neufs. Reprises avec cache mémoire
  et reconstructions après libération gardent les images exactes. Vingt gardes
  de phase et six gardes d'éclairage passent. Total :46 refus vérifiés, en comptant
  celui de la fenêtre sur origine vide.
- TypeScript référence/candidat, lint/format des nouveaux scripts, builds Web et
  2015 tests sur172 fichiers passent. Lint produit réussi ; `npm run check` reste
  en échec sur les sept problèmes de formatage préexistants. Les refus initiaux
  de type readonly et de préparation du contexte de garde sont conservés ; leurs
  corrections ont été vérifiées avant les exécutions finales.

## APK prêts

Deux assemblages debug hors ligne, chacun précédé d'un contrôle à blanc de153
tâches, ont réussi. Les 119 tâches actionnables sont exécutées ; aucune tâche
d'installation, publication ou release. Les sorties et caches Gradle propres au
lot restent bornés avec réserve de disque surveillée.

Identité inchangée `com.suntrail.threejs.benchmark`, BenchActivity,
5.92.2-benchmark/code920, SDK minimal déclaré24/cible36. Même certificat dédié,
signature v2 et alignement16K vérifiés. Vingt-et-un assets exacts,406 entrées de
ressources inchangées ; dix DEX identiques entre variantes et aux APK antérieurs,
6320 classes, mêmes gardes et plugins. La clé locale existante est référencée,
sans duplication ni inclusion dans Git. Permissions et configuration restent
inchangées, avec DisableDeploy=true et origine https://localhost.

Sous `outputs/progressive-terrain/normal-isolated-bench-origin-local-2026-10-21/`,
chaque APK se trouve à `<variante>/build-output/app/outputs/apk/debug/app-debug.apk`.

| Variante  |  Octets | SHA-256                                                            |
| --------- | ------: | ------------------------------------------------------------------ |
| référence | 8085860 | `7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde` |
| candidat  | 8087052 | `6cbbf28193268804cc761010ab455f672a249d77f339ae6cfeaa38720acc743d` |

Lot local d'environ97Mio, sans copie du pack terrain. Après assemblage : environ
C:19,5Gio et D:12,0Gio libres. APK, clés et sorties de compilation ne sont pas
ajoutés à Git ; les preuves compactées et les documents le sont.

## Prochaine étape et limites

Avant toute mise à jour, lire le contenu actuel des caches du Banc sur A53 et
vérifier qu'il correspond à cet état connu. Si l'appareil ou les données ne
correspondent pas, arrêter sans modifier ni effacer. Après accord distinct pour
les installations, effectuer référence → candidat → référence corrigée, avec
contrôle de reprise et d'image, en arrêtant au premier échec. Les autres SunTrail
restent hors périmètre. Cette étape fonctionnelle ne vaut pas mesure de vitesse.

Le rendu de l'ancienne référence éclairée sur A53 reste acquis. Les métadonnées
des caches et les reprises des nouveaux APK sur ce téléphone ne le sont pas.
Three.js reste retenu ; coût réel de capture≤5ms, isolation native complète et
comparaison CPU/PSS/énergie restent ouverts. Aucun gain supplémentaire annoncé.

Preuves : `web-quality.json`, `origin-tests.json`, `browser-tests-fixed.json`,
`apk-quality.json`, `quality.json`, logs produit et dossiers par variante.
Archive : `experiments/isolated-bench-origin-local-2026-10-21/manifest.json`.
