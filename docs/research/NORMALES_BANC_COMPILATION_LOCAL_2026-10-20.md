# Banc isolé — compilation native locale du 20 octobre 2026

La coque native compile hors ligne : `compileDebugJavaWithJavac` réussit en
25.062 secondes, puis `processDebugResources` dans une copie distincte
réussit en 19.799 secondes. Aucun APK ou AAB produit, aucune installation,
remise à zéro ni commande vers un téléphone. Aucun code du produit n'est modifié.

Le lot précédent `e432a2bc` qualifiait uniquement le manifeste XML. Les 13 fichiers
de configuration et les 154 empreintes de sources/ressources restent contrôlés.
La coque conserve son identité benchmark et ses modules App, Filesystem, Network
et Preferences ; ni les sources Java de guidage/REC ni leurs services ne sont
ajoutés. Les deux APK existants sont vérifiés par empreinte sans copie. Aucun
pack de 620 Mo ni arbre Web de production n'est copié.

Deux contrôles préalables ont refusé des tâches de ressources absentes de ma liste :
`processDebugNavigationResources` avant la compilation, puis
`compileDebugNavigationResources` avant la liaison des ressources. Aucun travail
de compilation n'avait commencé dans ces deux lancements (aucune ligne `> Task`).
Chaque trace est conservée ; chaque correction ajoute uniquement le prérequis
nommé à une copie neuve. Les dossiers et preuves précédents restent inchangés.
Ce ne sont donc pas deux succès dès le premier lancement.

Le passage Java/Kotlin compte 61 tâches dans le graphe et
47 actionable tasks: 47 executed. Filesystem compile en Kotlin ; sa tâche Java est
`NO-SOURCE`. Le fichier réel `BenchActivity.class` porte l'identité attendue,
hérite de `BridgeActivity` et utilise le format Java 21 (version majeure 65).
La compilation ne déclenche pas la liaison finale des ressources sous cette
configuration AGP : celle-ci est donc vérifiée séparément, avec
76 tâches dans son graphe et 64 tâches exécutées.

L'archive `.ap_` de ressources contient bien un manifeste Android binaire et une
table `resources.arsc`. Son empreinte et celle de la classe sont enregistrées,
sans recopier ces binaires dans l'archive de preuves. Cela ne constitue pas un
APK exécutable : aucun DEX, assemblage ou signature d'application n'est demandé.
Le manifeste XML fusionné est identique octet pour octet à celui du lot précédent.
Les valeurs finales des libellés dans la table binaire ne sont pas inspectées.

Les avertissements des dépendances sont conservés : anciennes API de variantes
et options Gradle dépréciées, API `downloadFile` dépréciée, ainsi qu'un avertissement
Kotlin `String?`/`String` dans `LegacyFilesystemImplementation.kt:66`. Aucun de ces
avertissements ne fait échouer cette compilation ; cela ne prouve pas leur
innocuité à l'exécution. Aucune dépendance n'est modifiée pour les masquer.

Chaque lancement Gradle reste hors ligne, limité à 300 secondes avec réserve
de 4 Gio sur C/D, journal de 2 Mio et deux workers. Les sorties des sept projets
sont confinées au dossier dédié de chaque passage. Le résultat du passage Java
occupe 5.25 Mio de sorties et 0.38 Mio de cache de projet ;
celui des ressources 12.09 Mio et 0.67 Mio respectivement.
Ces mesures excluent les caches Gradle globaux et leurs éventuelles variations.
Les caches, binaires, rapports HTML et sorties de construction sont exclus de
l'archive Git ; seuls les petits textes, configurations, journaux, empreintes
et manifestes inspectés sont archivés. Aucun nettoyage de données existantes.

La compatibilité de compilation Java/Kotlin et de liaison des ressources de
cette coque est établie, pas celle d'une application Web opérationnelle. Restent
le contrôle des navigations WebView et des Intent, les voies de sauvegarde et de
transfert, les initialisations/écritures Web, puis des données synthétiques
reproductibles et un chargement hors ligne effectivement vérifié. L'assemblage
d'un futur APK de banc vient après ces vérifications. Aucun accès à l'A53 n'est
nécessaire pour l'étape locale suivante.

Three.js reste retenu. Ce lot n'ajoute aucun résultat CPU, mémoire, images/s ou
fluidité, et ne ferme ni le seuil de capture >5 ms, ni la comparaison native des
normales, ni la qualification de restauration réelle. Commit local seulement,
aucun push ; changements étrangers des cinq espaces de travail préservés.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-compile-local-v2-2026-10-20/`.
Archive : `docs/research/experiments/isolated-bench-compile-local-2026-10-20/manifest.json`.
