# Normales — assets du banc préparés, 20 octobre 2026

Les fichiers du pilote corrigé sont préparés dans deux projets locaux distincts,
référence et candidat. Chaque projet reprend exactement les dix-huit fichiers de
la coque native déjà compilée et les dix-neuf assets Web de sa variante. La paire
Web représente 5 654 735 octets ; aucun pack complet, APK ou dépôt n'est recopié.
**Préparation locale validée ; aucun assemblage Android ni essai appareil ici.**

Les deux projets portent la même identité `com.suntrail.threejs.benchmark` et
le même nom SunTrail Banc. Il ne s'agit pas de deux nouvelles applications à
installer simultanément. `selection.json` impose un choix explicite, sans défaut,
et chaque capsule conserve son manifeste de hashes, son profil et un verrou de
construction fermé. Les sources Java, manifeste, plugins et réglages natifs
sont identiques entre les variantes et à la coque précédente.

## Vérifications nouvelles

- Les assets sont copiés sans reconstruction ni modification. Les hashes
  correspondent aux builds Web à ordre fixe déjà validés. Le worker, les imports
  dynamiques, le profil et les cinq extraits du pack sont présents, sans entrée
  produit, service worker ou fichier étranger ajouté.
- Quatorze cas négatifs refusent notamment l'absence de sélection, un profil
  modifié, une entrée supplémentaire, un worker manquant ou venant de l'autre
  variante, l'identité de production et l'ouverture du verrou de construction.
- Le vrai `BenchUrlPolicy.java` est compilé seul sur le JDK local et vérifie
  154 conditions portant sur les 38 chemins Web, leurs méthodes, leurs requêtes
  et l'entrée `https://localhost/app.html?mode=test`. Cela n'exécute pas WebView.
- Quatre contextes Chromium neufs chargent les seuls fichiers préparés, sous
  cette origine HTTPS, avec les restrictions de réponse du filtre natif. Deux
  contextes ajoutent le vrai cœur `native-bridge.js`, avec des interfaces Android
  et des en-têtes de plugins **émulés**. Le runtime rapporte bien `android` dans
  ce modèle ; aucune implémentation Java de plugin n'est exécutée.
- Douze cycles couvrent démarrage, reprise cache et rechargement après éviction.
  Toutes les images restent identiques à celles du pilote admis ; les fenêtres
  de douze rendus n'ajoutent ni chargement, ni réponse, ni contrôle lourd. Aucun
  message vers un plugin n'est observé dans le modèle de pont. LocalStorage,
  sessionStorage et IndexedDB restent vides ; seuls les caches couleur propres
  au banc sont présents. Les contextes neufs sont fermés à la fin.

Lint, format et les contrôles ciblés passent. Les sources produit n'ont pas
changé : les 2 015 tests, TypeScript et lint produit encore valides sont réutilisés.
Le contrôle global de format reste signalé en échec sur sept fichiers préexistants.

## Limites et prochaine étape

Les sources/configurations sont préparées, **pas encore fusionnées par Gradle
dans ces nouveaux dossiers**. L'injection HTML réelle, le serveur d'assets
Capacitor, `blockNetworkLoads`, l'ordre des callbacks et la WebView Android ne
sont pas qualifiés par Chromium. Les plugins natifs présents conservent leurs
capacités ; zéro message dans ce modèle ne démontre pas leur confinement global.

Le pilote refuse une origine déjà occupée. Une future seconde installation ou
reprise après un premier essai peut donc nécessiter un traitement distinct de
l'état propre au banc. Aucune remise à zéro, restauration réelle ou autorisation
d'écriture sur téléphone n'est déduite de ce lot.

La prochaine étape locale est une fusion d'assets/ressources Android dans une
capsule de construction revue, avec comparaison des fichiers réellement produits,
sans créer d'APK. Le lancement réel sur A53 et le coût de capture <=5 ms restent
ouverts, ainsi que les mesures CPU/PSS/FPS/énergie. Aucun gain de fluidité nouveau
n'est établi. Aucun téléphone, installation, reset, push ou publication.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-assets-local-2026-10-20/`
(`selection.json`, `reference/`, `candidate/`, `source-pins.json`, `validation.json`,
`policy-tests.json`, `browser-tests.json`, `quality.json`). L'archive Git compacte
garde les sources natives, manifestes et preuves ; les copies d'assets générés et
classes Java ne sont pas dupliquées dans Git. Leurs hashes et origines sont épinglés.
