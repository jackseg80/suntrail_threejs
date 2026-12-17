# Banc isolé — navigation native et audit du démarrage Web, 20 octobre 2026

Un verrou de navigation propre au banc est préparé, testé sur l'hôte et compilé
contre les vraies API Android/Capacitor. Les 137 contrôles locaux passent ;
compilation Java/Kotlin et liaison des ressources réussissent hors ligne en
21.801 secondes (82 actionable tasks: 82 executed, 96 tâches dans le graphe).
Aucun APK, AAB ou accès au téléphone ; aucun code du produit modifié.

Le lot prolonge `39407a99` dans un dossier distinct. Les 13 fichiers de base sont
copiés : seule l'activité du banc, sa configuration Capacitor et le verrou des
deux tâches de compilation sont modifiés ; six fichiers s'ajoutent (cinq classes
Java et la surcharge Cordova XML). Les 19 entrées et 158 empreintes de sources et
ressources du produit sont vérifiées. Six classes principales et une classe
anonyme générées sont inspectées et épinglées ; aucune copie binaire archivée.

La politique accepte uniquement HTTPS, l'autorité exacte `localhost` sans port,
GET et des chemins canoniques ASCII. La navigation principale reste limitée à
`/app.html?mode=test` ; seules ses ancres peuvent varier. Les ressources locales
sont autorisées sans query, sauf celle de cette page. Les origines voisines,
identifiants utilisateur, ports explicites, chemins encodés/traversants,
schémas externes et passerelles `_capacitor_*` sont refusés. Le client ne délègue
pas la navigation à `Bridge.launchIntent` ; une réponse locale nulle donne 403,
sans repli vers le réseau. Les headers de réponse, notamment Content-Range,
sont conservés et une CSP limite connect-src à la même origine, sans frames,
objets, base ni formulaires.

Le plugin installe ce client avant le chargement initial dans l'ordre du code
Capacitor épinglé. Il désactive les accès réseau WebView, fichier/contenu, la
géolocalisation, le contenu mixte et les fenêtres automatiques. Les requêtes
Service Worker sont refusées ; la configuration empêche Capacitor de remplacer
ce client Service Worker. L'activité remplace ensuite le client Chrome avant
de rendre la main à la boucle UI : fenêtres secondaires, sélecteurs de fichiers,
permissions média/géolocalisation et téléchargements sont refusés ou ignorés.
Les Intent entrants doivent être MAIN/launcher, sans URI, ClipData, extras ni
catégorie étrangère. Un garde absent arrête le chargement et le JavaScript.

Un plugin `WebView` propre au banc remplace les quatre méthodes qui exposent ou
changent la racine des fichiers ; elles rejettent les appels. Son installation
est vérifiée par le garde. La configuration Cordova propre au banc limite
access à https://localhost et pose DisableDeploy=true, afin de ne pas restaurer
un ancien chemin depuis les préférences. Cette valeur est vérifiée avec aapt2
dans le XML **compilé**, pas seulement dans la source. Les correctifs de
compatibilité de construction et les avertissements tiers restent inchangés.
Le manifeste fusionné est identique octet pour octet au lot précédent : aucune
permission ou composant Android ajouté par ces classes.

Les 137 contrôles exécutent les classes Java réelles contre des API Android et
Capacitor explicitement simulées : origines/chemins hostiles, méthodes, frames,
absence de réponse, absence de délégation Intent, préservation des headers,
refus SSL/Service Worker, configuration erronée, racine mutable, fenêtres,
sélecteurs et Intent froid/chaud ainsi qu'absence du garde. Ils vérifient notre
routage, pas le fonctionnement de Chromium ou d'Android. La vraie compilation
vérifie les signatures et les ressources ; elle ne valide pas l'ordre effectif
des callbacks, les workers blob, les redirections ou la survie du garde après
recréation. Le chargement réel des assets avec blockNetworkLoads doit encore
être essayé avant de déclarer le banc utilisable.

L'API Android précise que les interceptions ne couvrent pas toutes les URL
(notamment javascript, blob et certains assets file), ni tous les cas de
navigation et de redirection. Les différents garde-fous ne constituent donc
pas à eux seuls une preuve d'isolation à l'exécution. Sources primaires :
[WebViewClient](https://developer.android.com/reference/android/webkit/WebViewClient)
et [WebSettings](https://developer.android.com/reference/android/webkit/WebSettings).
Le pont Capacitor conserve aussi des API natives (dont Filesystem et HTTP) :
la CSP n'est pas une restriction globale de ces API. L'absence de permission
INTERNET dans le manifeste est conservée ; les accès/écritures natifs et les
voies sauvegarde/transfert restent à qualifier séparément.

L'audit en lecture seule du démarrage du produit conserve 22 sites précis,
avec lignes et empreintes dans boot-audit.json. Ce ne sont ni 22 bugs ni 22
requêtes observées : certains chemins sont conditionnels. Il recense la
reprise REC/guidage, l'historique, les réglages persistants, les achats, le
catalogue/nettoyage/migration des packs, la batterie et l'import GPX. mode=test
bypasse MapTiler et force certains choix UI, mais le résolveur ORS distinct peut
encore lire le Gist et les autres initialisations restent présentes. Le main du
produit ne doit donc pas être utilisé tel quel comme entrée du banc. Le verrou
pourrait bloquer des accès et laisser cette entrée attendre ou échouer ; cela
ne constitue pas un test de rendu valide.

La prochaine action locale est de préparer une entrée Web dédiée qui conserve
le chemin terrain/worker/shader à comparer et remplace ces initialisations par
un contrat de données synthétiques déterministe. Il faudra prouver le chargement
local effectif, la couverture et l'égalité référence/candidat avant tout essai
A53. Aucun faux service natif ne doit faire passer un contrôle produit pour vert.
Les deux variantes devront partager les mêmes restrictions : ce banc réduit ne
représente pas à lui seul toute l'application de production.

Les sorties natives occupent 15064037 octets et le cache de projet
931314 octets, hors caches Gradle globaux et petits fichiers de
tests hôte. Aucun gros pack n'est recopié. Caches, classes, archive de ressources
et rapports HTML sont exclus de l'archive Git. Les deux APK canoniques sont
vérifiés sans copie. Cinq espaces de travail et leurs changements étrangers
sont préservés. Commit local uniquement ; aucun push, installation ou reset.

Three.js reste retenu. Ce lot n'ajoute aucune mesure native de fluidité, mémoire,
CPU ou autonomie ; capture >5 ms, comparaison native des normales et restauration
réelle restent ouvertes. Aucun ancien essai de restauration n'est rejoué.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-navigation-local-2026-10-20/`.
Archive : `docs/research/experiments/isolated-bench-navigation-local-2026-10-20/manifest.json`.
