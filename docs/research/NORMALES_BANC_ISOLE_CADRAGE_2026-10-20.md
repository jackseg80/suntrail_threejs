# Banc séparé pour les normales — cadrage local du 20 octobre 2026

Le périmètre retenu pour préparation est **une application de banc distincte**,
nom proposé **SunTrail Banc**, identifiant proposé
`com.suntrail.threejs.benchmark`. Les deux variantes utiliseraient ce même
identifiant, successivement : au plus **une application supplémentaire**.
Aucun APK n’est construit ou installé dans ce lot ; le nom n’est pas réservé
sur le téléphone et son absence n’a pas été vérifiée.

Le banc n’utiliserait aucune donnée d’une application existante. Il éviterait
ainsi d’exiger leur sauvegarde et leur restauration pour cette comparaison.
Il ne résout pas la restauration Android générale, ni le coût de capture refusé
à 5,6 ms pour le plafond de 5 ms. Ces conclusions restent inchangées.

## Identité et limites d’isolation

Le source Gradle utilise `com.suntrail.threejs` et le suffixe debug `.diagnostic`.
Les APK déjà vérifiés visent Diagnostic. Ils ne sont donc **pas des APK de banc**
et leur installation reste exclue de cette nouvelle stratégie. Leurs anciens
exécuteurs visent aussi un package/UID Diagnostic fixes : ne pas les réactiver.

Android distingue l’identifiant applicatif du namespace Java. Le projet pourrait
garder `com.suntrail.threejs` pour ses classes, tout en générant une nouvelle
identité applicative. Cela exige une coque et un manifeste final vérifiés ;
changer un nom de fichier APK ou son Web ne change pas l’identité native.
[Documentation Android sur l’identifiant](https://developer.android.com/build/configure-app-module).

La préparation devra contrôler indépendamment le manifeste fusionné, les
classes d’activité, composants, providers/autorités éventuels, processus,
configuration Capacitor et signature. Aucun `sharedUserId` n’est déclaré dans
le manifeste source consulté ; le manifeste final devra le confirmer. Le futur
UID de banc est inconnu et ne devra jamais être supposé égal à l’UID Diagnostic.

Les appels de service consultés utilisent un composant explicite ; les broadcasts
de service sont ciblés par `getPackageName()`, et le récepteur consulté est non
exporté. Ce sont des indices de source, **pas une qualification exhaustive de
non-interférence**. Toutes les autres applications, pas seulement les trois
identifiants déjà connus, restent protégées.

La première étape téléphone, une fois les artefacts prêts et autorisés, devra
constater l’absence de cet identifiant. S’il existe déjà ou si des données
inattendues apparaissent, arrêt sans mise à jour, nettoyage ou réutilisation.
Une application existante ne sera pas déclarée jetable à partir de son nom.

## Données neuves, connexions et réinitialisation

Le manifeste source a `allowBackup=true` et conserve un callback OAuth de
l’application principale. Les règles actuelles excluent le cloud mais permettent
encore le transfert direct de plusieurs domaines. Ces paramètres ne conviennent
pas tels quels au banc.

Le futur overlay devra retirer ses entrées OAuth et d’import GPX, exclure comptes,
achats et exports partagés du parcours, et désactiver sauvegarde et transfert
des domaines CE/DE/externe du banc. `allowBackup=false` seul n’est pas une preuve
suffisante contre tous les transferts constructeur ; les règles devront couvrir
les deux modes. [Documentation Auto Backup](https://developer.android.com/identity/data/autobackup).

Le jeu initial sera synthétique/reproductible, avec marqueur de campagne,
profil effectif et absence de compte/traces personnels à vérifier. Les données
privées sont normalement propres à l’application, mais cela ne dispense pas
de vérifier les composants et les accès partagés.
[Stockage propre aux applications](https://developer.android.com/training/data-storage/app-specific).

La remise à zéro du seul banc devra être autorisée explicitement au futur essai.
Son contrôleur devra reconnaître son installation possédée, l’APK et sa signature,
le marqueur et le package exact avant tout effacement. Une dérive ou donnée
étrangère entraîne un refus. Aucune commande de remise à zéro, arrêt,
désinstallation ou suppression d’une autre application n’appartiendra au catalogue.
Il n’existe pas encore de contrôleur exécutant ces opérations.

## Comparaison et représentativité

Le périmètre est le rendu du terrain et les normales compactes ; ni REC, guidage,
compte, paiement, import/export, ni performance globale de l’application.
Le même identifiant et la même coque sont prévus pour les variantes A/candidat,
avec sources, worker, Three, instrumentation et changements candidats épinglés
avant construction. Le graphe complet des overlays reste à vérifier.

Le pack Suisse v6 canonique est conservé : **620 200 343 octets**, SHA-256
`ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b`.
Il est prévu embarqué sans compression dans chaque APK, sans rechargement réseau
de terrain pendant les fenêtres. Le refus des sorties réseau et des actions cloud
doit être prouvé, pas déduit de l’absence de compte. Le coût d’une éventuelle
copie de ce pack dans les données du banc reste à mesurer sur le téléphone.

Initialisation effective identique, froid/chaud distingués, mêmes poses et gestes,
couverture visible et sources terrain comparables, cinq paires alternées par
scénario, frames réellement présentées et PSS attribués restent requis.
**Le seuil de 5 ms ne change pas.** L’ancien échec de capture n’est pas une raison
de supprimer une garde ; ce banc isolé n’a encore démontré aucun coût de mesure.

Un résultat dans ce banc debug constituerait une comparaison contrôlée du rendu
avec état neuf, pas une validation de toutes les données personnelles, de la
production, de l’autonomie ou du S23. Les candidats rejetés ne sont pas réintroduits.

## Place disque : audit et plan

Le fichier de référence actuel fait **654 688 746 octets**. Son entrée de pack est
bien stockée sans compression, 620 200 343 octets. La différence arithmétique,
34 488 403 octets, n’est pas la taille garantie d’un nouveau petit APK.
L’index ZIP, le pack source et le SHA de l’APK ont été relus sans extraction.
La configuration Capacitor de cet APK conserve l’appId principal ; elle devra
être cohérente avec le nouveau banc dans son futur assemblage.

À l’échelle des APK actuels, deux finaux représenteraient **1 309 377 492 octets**.
L’ancien assembleur garde unsigned, aligned et signed avant nettoyage : avec
une référence finale conservée, le pic de quatre gros APK pourrait représenter
**2 618 754 984 octets**, hors compilation, Web, caches et données téléphone.
Ce sont des projections à taille de référence, pas un pic mesuré du nouveau banc.

Stratégie de construction à préparer :

1. Une seule coque native avec la nouvelle identité, sans recopier le dépôt ni
   embarquer le pack dans ses assets intermédiaires ; sorties/caches suivis.
2. Les deux Web construits successivement, dans la racine de campagne, avec
   manifeste et preuves. Pas de `cap:sync` qui écrase les assets de travail.
3. Le pack lu depuis son fichier canonique lors du packaging, sans copie dans
   les Web ou un nouveau `public/diagnostic`. Assemblage/signature/alignement
   séquentiels, contrôle indépendant avant retrait des temporaires possédés.
4. Inventaire des dépendances/caches Gradle avant lancement ; limite de croissance
   et contrôle de place à chaque phase. Réserve minimale proposée de 4 Gio par
   volume de construction, jamais présentée comme une borne totale suffisante.

Au moment de l’audit : D environ **12,51 Gio libres**, C **23,93 Gio**. Ces valeurs
doivent être rafraîchies avant construction. Aucun ancien fichier n’est supprimé,
aucun APK ou pack n’est copié dans ce lot. La place libre sur A53 est inconnue.

## Suite et état vérifié

Prochaine étape locale : préparer les overlays d’identité, de manifeste, de
données et de build, puis leurs contrôles statiques avant toute compilation.
Il faudra ensuite mesurer le pic de construction et vérifier les APK construits
avant de demander l’accord d’installation et de remise à zéro du seul banc.

Le cadrage ne fournit pas encore ces overlays, APK ou pilote natif. Aucun nouveau
test produit n’est lancé pour cette revue documentaire ; les anciens lots restent
clos. Identité native du banc, non-interférence, initialisation reproductible,
coût d’observation, couverture et mesures sont encore ouverts.

Sources/pins et plan non exécutable :
`outputs/progressive-terrain/normal-isolated-bench-scoping-2026-10-20/audit.json`
et `bench-proposal.json`. Voir `HANDOFF.md` et `review.json` dans cette racine.
Produit, deux APK canoniques, cinq espaces et travaux étrangers préservés.
Commit local sans push ; Three.js et toutes les décisions de performance inchangés.
