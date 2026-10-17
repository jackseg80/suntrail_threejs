# APK de référence préparé — 17 octobre 2026

Un unique APK **SunTrail Diagnostic** de référence est préparé et vérifié localement.
Il expose l'instrumentation attendue uniquement en `mode=test`. Aucune installation,
connexion au téléphone, mesure CPU native ou comparaison de candidat dans ce lot.

## Artefact vérifié

- Fichier : `outputs/progressive-terrain/normal-reference-apk-prepared-2026-10-17/reference/suntrail-reference-cpu-reference-diagnostic.apk`.
- Taille : **654 688 746 octets**, environ 655 Mo.
- SHA-256 : `ce6dfecd0bf512c4d7cd146c00b630b6971da7940e4117745edc917e0cb9838b`.
- Package Diagnostic `com.suntrail.threejs.diagnostic`, version `5.92.2-diagnostic`,
  code Android `920`, certificat debug historique et alignement 16 Kio vérifiés.
- 546 charges natives identiques à la coque qualifiée, 68 fichiers Web relus par
  empreinte, pack Suisse v6 canonique de 620 200 343 octets embarqué sans compression.
  Le worker et Three sont identiques à la référence native précédemment qualifiée.

Le SHA-256 du certificat est
`b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914`.
Le pack conserve l'empreinte
`ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.
Ces contrôles établissent l'identité des fichiers ; ils ne remplacent pas une
qualification de rendu, de couverture ou de mémoire sur appareil.

## Assemblage et preuve locale

HEAD entrant : `80f48ff3e896d784c80514c56fc07e832fcfff5d`. L'assemblage réutilise les
plugins de référence déjà qualifiés et les sources exactes du snapshot avec
compteurs d'échec. Le lecteur de cache par défaut demeure celui d'origine ; le
transport aplati rejeté n'est pas inclus. Les paramètres Android rétablissent le
catalogue et le pack locaux, les cinq entrées HTML standard et le découpage des
traductions. Il s'agit d'un nouvel assemblage natif de ces sources, pas d'une
reprise à l'octet du Web synthétique de 55 fichiers.

Aucune recompilation Java/Gradle ou copie de dépôt n'a lieu. La coque est relue
par empreinte puis ses charges natives sont reprises sans modification. La
lecture indépendante vérifie à nouveau ZIP, charges natives, Web, pack,
configuration Capacitor, signature et alignement. Aucun ancien pilote n'est relancé.

Le nouveau smoke navigateur charge l'application minifiée construite : bridge
absent en usage normal, présent en mode test avec révision
`camera-scratch-checks-v1`, snapshot schema 2 et fonctions attendues. Une horloge
constante permet un succès de câblage ; une horloge simulée croissante provoque
un refus à 7 ms pour le seuil intact de 5 ms, avec huit lectures, sept phases et
compteurs d'échec cohérents. L'horloge est restaurée, aucune erreur de page,
contexte et navigateur fermés. Le cache capturé est vide, 63 objets actifs sont
comptés ; cela ne démontre pas une couverture de terrain ou un coût physique.

L'empreinte UTF-16LE du texte de la fonction compilée est
`f0e48972a11bf4ed91199522c9dd62c7bd24bacd1800557f5b703be29c0f3c2f`.
Elle est associée à cet APK et à `https://localhost/app.html?mode=test` pour le
futur contrôle par objet. Le contrat d'identité refuse l'ancien APK, un bridge
absent, une mauvaise révision/source/page/processus ou un nettoyage incomplet.
Même une identité reconnue n'autorise ni installation ni capture et ne qualifie
pas profil, restauration ou quiescence distante.

Quatre tests Node du contrat et un test Python de copie ZIP passent. Les suites
produit et les qualifications de modules inchangées sont réutilisées ; aucune
nouvelle validation globale n'est revendiquée. Syntaxe, lint et formatage
équivalent des nouveaux outils sont contrôlés.

## Refus conservés et espace disque

Le premier Web limité à app.html échoue au contrôle des liens : legal.html
référence index.html absent. Une correction générée remplace aussi un chemin
donneur par erreur et échoue avant production complète ; le journal et le code
exécuté sont conservés. L'assemblage explicite suivant passe les liens mais
échoue au budget : traductions regroupées à 385,4 Kio pour une limite de 300 Kio.
La version finale reprend les cinq pages et le découpage Android standard des
traductions ; les mêmes limites de liens, bundle et précache passent.

Ces essais d'assemblage ne sont pas des répétitions de mesure de performance.
Leurs sources, manifestes et journaux restent conservés. Après vérification,
142 fichiers issus seulement des Web intermédiaires refusés sont retirés, soit
52 094 936 octets, avec contrôle des chemins et des empreintes. Les deux APK
temporaires de signature/alignement sont également supprimés après lecture
réussie. Le seul nouvel APK final et son Web final sont conservés. Le pack Suisse
n'est pas recopié dans les répertoires Web ; il est lu depuis son original lors
de son intégration à l'APK. Aucun ancien fichier utilisateur n'est supprimé.

## Retour préparé et travail restant

L'APK entrant conservé et identifié sur A53 reste
`loading-camera-convergence-android-prepared-v2-2026-10-09/suntrail-loading-A-diagnostic.apk`,
SHA-256 `d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`.
Son empreinte et sa signature sont relues localement. Le certificat est le même
que celui du nouvel APK : une mise à jour et un retour sont compatibles au
niveau de la signature, sans prétendre avoir testé un retour natif de données.

Le plan concret contient les deux APK, leurs empreintes, la page attendue,
l'identité du bridge, la clé/version de réglages et le seuil de 5 ms. La sauvegarde
des données/réglages du prochain essai, leur restauration native exacte et la
quiescence restent à raccorder et à vérifier. Les anciens lanceurs ne doivent
pas être repris : certains arrêtent l'application ou manipulent les anciennes clés.

Prochaine étape locale : assembler ce contrôle de référence avec sauvegarde,
profil et retour, en réutilisant le lecteur par objet et le cycle de trace
qualifiés séparément. Pas de trace native tant que ces gardes ne sont pas
réunies. `installationAuthorized` et `nativeCPUExecutionReady` restent faux.
Le refus historique de 5,6 ms face à 5 ms demeure ; aucun gain CPU/FPS/PSS ou
nouveau choix de moteur n'est établi.

Les cinq espaces Git, le produit, Android, les dépendances et les travaux
étrangers sont conservés. Commit local après validation, aucun push.

Preuves : [archive et manifeste](experiments/reference-apk-prepared-2026-10-17/manifest.json).
Plan détaillé : `outputs/progressive-terrain/normal-reference-apk-prepared-2026-10-17/restoration-plan.json`.
