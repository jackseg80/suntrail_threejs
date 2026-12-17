# Normales — fusion Android des assets, 20 octobre 2026

La fusion Android réelle réussit pour la référence et le candidat. Les sorties
contiennent exactement les fichiers préparés du pilote à ordre fixe et les
ressources de la coque native déjà validée. **Aucun APK, AAB ou DEX n'est créé ;
aucune WebView Android ni téléphone n'est exécuté.**

Deux nouvelles capsules reprennent les projets préparés sans toucher à leurs
verrous fermés. Dans les nouvelles copies, seul `settings.gradle` change : le
verrou admet la variante de la capsule et les deux tâches explicites
`:app:mergeDebugAssets` et `:app:processDebugResources`. Les sources Java,
ressources, manifeste, configurations et assets applicatifs restent inchangés.

## Exécution vérifiée

Chaque capsule passe d'abord un graphe à blanc hors ligne, puis l'exécution.
Les graphes comportent chacun 88 tâches dans sept projets, avec 70 tâches
actionnables exécutées. Aucune tâche hors liste ni sortie de tâche extérieure
au dossier de construction possédé n'est admise. Pas de tâche d'assemblage APK,
de compilation des activités/plugins Java, de DEX, d'installation ou de nettoyage.

| Variante  | Contrôle du graphe | Exécution | Assets fusionnés | Ressources compilées |
| --------- | -----------------: | --------: | ---------------: | -------------------: |
| Référence |             11,8 s |    17,0 s |               22 |                  406 |
| Candidat  |             11,8 s |    17,1 s |               22 |                  406 |

Les 22 assets sont les 19 fichiers Web de la bonne variante, les deux JSON de
configuration/plugins, puis `native-bridge.js` fourni par Capacitor. Les noms,
ensembles de chemins et octets sont vérifiés sans fichier supplémentaire ni
collision de casse. Le profil, worker et imports dynamiques restent ceux du
pilote admis ; l'autre variante n'est pas mélangée aux sorties.

Le manifeste XML fusionné correspond exactement à celui de la coque avec garde.
Les 406 entrées décompressées de chaque archive de ressources liée sont également
identiques à la précédente coque, manifeste binaire compris. L'inspection réelle
avec `aapt2` confirme `DisableDeploy=true` et l'origine `https://localhost`, sans
origine générique. L'archive de ressources `.ap_` n'est pas un APK installable.

Les lanceurs bornent chaque essai à cinq minutes, deux workers et un journal de
2 Mio, avec réserve disque de 4 Gio. Aucun arrêt forcé ou réessai n'a été requis.
Les sorties de construction occupent environ 31,2 Mo pour les deux variantes,
plus 1,43 Mo de caches projet. L'espace libre observé après exécution est de
26,1 Gio sur C: et 12,3 Gio sur D: ; aucune suppression n'a été effectuée.

## Preuves réutilisées et limites

Les octets Web et du pont natif étant identiques, les douze cycles Chromium et
contrôles du pont émulé précédents sont réutilisés. Ils ne sont pas rejoués
gratuitement. Les 2 015 tests, TypeScript et lint produit restent réutilisables
car le produit est inchangé. Son contrôle global de format conserve les sept
signalements préexistants. Les nouveaux scripts passent leurs vérifications de
syntaxe ; les preuves, entrées et outils sont épinglés.

La compilation Java de la coque précédente reste une preuve séparée de cette
fusion. L'assemblage complet, DEX et signature du futur banc ne sont pas encore
qualifiés. L'injection réelle dans WebView, le serveur Capacitor avec
`blockNetworkLoads`, l'isolation native, le retour à un état de données propre
et le coût de capture <=5 ms demeurent ouverts. Aucun gain CPU/PSS/FPS/énergie
sur A53 n'est déduit de ce lot.

La suite locale est la préparation d'une construction debug distincte des deux
APK du banc, avec graphe et identité vérifiés avant tout assemblage. Une future
installation A53 et tout reset restent des étapes distinctes. Aucun push ni
publication dans ce lot.

Preuves :
`outputs/progressive-terrain/normal-isolated-bench-assets-merged-local-2026-10-20/`
(`inventory.json`, `source-copy.json`, `reference/`, `candidate/`, `quality.json`).
Par variante : `preflight/`, `execution/`, `merged-assets.json`,
`resource-entries.json`, `compiled-cordova-config.txt`, `captured/AndroidManifest.xml`.
Les builds, assets générés et caches ne sont pas dupliqués dans l'archive Git ;
leurs hashes sont conservés avec les scripts, configurations et preuves compactes.
