# Banc Android isolé — manifeste réellement fusionné le 20 octobre 2026

La tâche réelle `:app:processDebugMainManifest` réussit hors ligne dès le premier
essai, code 0, en 22.309 secondes. Il s'agit du manifeste XML fusionné,
pas encore d'un APK ni d'une validation sur appareil.

Le lot précédent `2bb39eec` préparait seulement la configuration (15 contrôles
statiques). Ce lot utilise une copie distincte de ses 13 fichiers : seul le verrou
de construction locale est ouvert, et la liste des tâches autorisées est réduite
à la fusion du manifeste. Le projet préparé initial reste inchangé. Les 154
empreintes de sources et ressources sont contrôlées ; JDK 21.0.9 et les deux
outils de lancement Gradle 9.4.1 sont identifiés par empreinte. Les caches locaux
permettent cette résolution hors ligne ; cela ne qualifie pas encore les
dépendances nécessaires à une compilation Java ou à un APK complet.

Le graphe observé comprend 7 projets et 24 tâches (12 réellement exécutées).
Aucune compilation Java, assemblage ou installation n'est demandée. Toutes les
sorties de projet sont confinées au dossier dédié ; les caches Gradle globaux
restent utilisés sur place. Le délai était limité à 180 secondes, journal à 2 Mio
et réserve à 4 Gio sur C et D ; aucun arrêt forcé ni nouvel essai.

Le manifeste final contient :

- L'identité `com.suntrail.threejs.benchmark`, sans utilisateur partagé, et
  l'unique activité `BenchActivity` avec son seul filtre de lancement.
- Deux permissions utilisées : `ACCESS_NETWORK_STATE` et une permission AndroidX
  propre au banc, déclarée avec protection `signature`. Aucune permission
  INTERNET, GPS, facturation, stockage partagé ou service de premier plan.
- Un fournisseur AndroidX Startup non exporté, avec autorité propre au banc et
  initialisations EmojiCompat, cycle de vie et ProfileInstaller.
- Un récepteur ProfileInstaller exporté, protégé par `android.permission.DUMP`,
  avec ses quatre actions de profilage. Leur présence est recensée ; elle ne
  prouve pas l'absence d'effets au démarrage ou pendant une mesure.
- Aucun service, alias d'activité ou filtre d'URI OAuth/GPX. Sauvegarde désactivée,
  références aux règles propres au banc et trafic en clair désactivé.

Les libellés sources sont « SunTrail Banc » ; les ressources n'ont pas encore
été compilées. Les 12 avertissements de suppression concernent des permissions
absentes des manifestes entrants : les gardes de suppression sont conservées.
Le manifeste et son rapport d'attribution sont copiés à l'identique avec leurs
empreintes. Le journal, le graphe, la commande exacte, l'inventaire, les contrôles
et le relais sont archivés ; les caches et sorties de construction sont exclus
de l'archive Git. Les sorties dédiées occupent 86090 octets et le
cache de projet 94237 octets à la fin du contrôle. Les
disques ont alors environ 23,69 Gio libres sur C et 12,51 Gio sur D ; il s'agit
d'un instantané, pas d'une garantie de place future.

Les deux APK de référence sont contrôlés par empreinte sans copie. Aucun pack
volumineux copié, APK produit, accès au téléphone, changement de ses réglages ou
nouvelle expérience de restauration. Le produit et les changements étrangers
des cinq espaces de travail sont préservés. Commit local seulement, aucun push.

La prochaine étape locale consiste à préparer puis vérifier la compilation de
l'activité et des ressources de cette coque, avec un verrou adapté au périmètre.
Il reste ensuite la politique de navigation WebView/Intent, les écritures et
initialisations Web, les voies de sauvegarde/transfert et la reproductibilité des
données synthétiques. Le manifeste seul ne qualifie aucun de ces comportements.
Aucune installation ou remise à zéro n'est autorisée par ce lot.

Three.js reste retenu. Le banc n'apporte aucun nouveau résultat de fluidité,
mémoire ou performance, et ne clôt pas la comparaison native des normales.

Preuves locales :
`outputs/progressive-terrain/normal-isolated-bench-manifest-local-2026-10-20/`.
Archive contrôlée :
`docs/research/experiments/isolated-bench-manifest-local-2026-10-20/manifest.json`.
