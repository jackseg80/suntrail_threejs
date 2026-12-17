# Normales — lecteur d'horloge navigateur préparé localement, 16 octobre 2026

**Le lecteur CDP est validé localement : 12 tests et un essai dans un vrai Chromium
séparé. Il lit la fonction d'horloge existante, refuse un changement de document
et conserve les réponses. Aucune mesure A53 ni qualification physique d'horloge
ne découle de ce lot.** Base `70c7e087`.

Le [protocole](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md) et l'[adaptateur
Android](NORMALES_ADAPTATEUR_LECTURE_SEULE_LOCAL_2026-10-16.md) restent inchangés.
Aucun code produit, APK, pack, ancienne campagne ou ancien résultat n'est modifié.

## Lecture et identité du document

`BrowserClockReader` ouvre explicitement une connexion WebSocket vers une page
déjà sélectionnée, uniquement sur `127.0.0.1`. Il ne découvre pas d'appareil, ne
crée pas de transfert de port et ne navigue pas dans l'application. URL Diagnostic
locale en `mode=test`, frame principale, contexte JavaScript unique et epoch sont
fournis par le futur conducteur, puis vérifiés contre les réponses.

Les seules commandes exposées sont `Page.getFrameTree`, `Runtime.enable` et
l'évaluation fixe `globalThis.__residencyDiagnostic.clock.sample()`, dans le contexte
unique attendu. Aucune expression libre, commande de navigation ou action caméra.
La fonction existante garde son contrôle de monotonie ; elle n'est pas remplacée.

Le lecteur vérifie la frame/URL avant et après l'échantillon. Epoch, domaine
`performance.now`, type, valeur finie positive ou nulle et monotonie sont requis.
Un contexte détruit, un rechargement, une réponse ambiguë, un message binaire,
une erreur CDP/JavaScript ou une lecture concurrente terminent le lecteur.
Aucune tentative automatique avec un autre document ou contexte n'est prévue.

L'identité du contexte protège contre un rechargement qui réutiliserait le même
epoch. Le rattachement de cette cible CDP au bon package/PID Android demeure
un prérequis du conducteur natif, **pas une attribution indépendante acquise ici**.
La compatibilité de ces commandes avec le WebView de l'A53 reste à vérifier.

## Délais et conservation

Préparation de la connexion/contexte : 1 s maximum ; lecture : 250 ms. L'évaluation
demande aussi un délai CDP de 200 ms. Le budget inclut les contrôles et écritures
synchrones de la lecture ; une écriture finale trop lente refuse le résultat.
Comme précédemment, une écriture ou un `fsync` bloqué n'est pas préemptible : le
contrôle du temps au retour ne démontre pas un délai absolu du système de fichiers.

Le lecteur ferme sa connexion sur échec. Cela ne prouve pas à lui seul l'arrêt
de toute exécution distante dans le navigateur. Il n'arrête ni l'application,
ni le navigateur, et ne revendique pas une perturbation instrumentale nulle.

Bornes : message WebSocket ≤16 Kio, 256 Kio de messages reçus, 64 requêtes et
128 événements conservés ; fichiers ≤32 Kio et magasin ≤512 Kio. Les messages
trop grands sont refusés par la couche WebSocket ; leur corps intégral n'est donc
pas prétendu conservé. Les erreurs et les réponses effectivement reçues restent
dans un dossier neuf, sans écrasement, avec empreintes, flush et `fsync`.

Un reçu d'échantillon décrit une observation encore soumise au contrôle final
de budget. Sa seule présence n'atteste pas que le callback a accepté la lecture.
Les refus de lecture et de persistance ont leurs fichiers dédiés ; une double
panne remonte les deux erreurs. Aucun ancien résultat n'est écrasé.

La copie locale existante de `ws` 8.21.1 est utilisée sans installation. Dix-neuf
fichiers de dépendances/helpers sont épinglés. Les modules natifs optionnels
absents pendant la qualification provoqueraient un refus s'ils apparaissaient.

## Une seule horloge hôte par fenêtre

Le lecteur utilise le vrai `createHostClock` déjà qualifié. Le collecteur Node
existant reçoit exactement ce même objet pour encadrer les lectures : pas de
conversion silencieuse entre les nanosecondes Node et celles de Python.
La collecte PSS Python reste un passage distinct. Le futur conducteur devra
maintenir cette séparation ou qualifier explicitement une correspondance.

Les ancres et l'alignement restent conditionnels aux bornes déclarées ; les valeurs
2 ms/100 ppm ne deviennent pas des caractéristiques mesurées de l'A53. Aucun
comptage de présentations, temps GPU ou gain de fluidité n'est déduit du lecteur.

## Vérifications conservées

**12 tests Node passent**, couvrant lecture et monotonie, intégration au collecteur
d'ancres existant, contexte/URL/epoch invalides, réponse absente, taille/type/ID
incorrects, erreurs CDP, commandes interdites, concurrence, panne de stockage et
écriture finale trop lente. Les originaux sont préservés en cas de collision.

Un **vrai Chromium installé** utilise un document minimal appartenant au test,
avec le fichier original `window-runtime.mjs`. Deux lectures passent, puis huit
ancres sont collectées sur une seule horloge hôte ; les valeurs BOOTTIME y sont
synthétiques. Le rechargement du document avec le même epoch est refusé. Aucune
erreur de page. Ce n'est ni le rendu complet de SunTrail ni une mesure Android.
Les profils temporaires créés par ces essais ont été fermés et supprimés.

La première tentative de tests a été bloquée par `EACCES` sur les connexions locales
du bac à sable ; son journal est conservé. Les tests et l'essai Chromium ont ensuite
été exécutés dans l'environnement normal, uniquement sur la boucle locale.
Le contrôle de style a aussi demandé de documenter deux `AggregateError` : les
exceptions locales précisent que leurs deux erreurs originales sont déjà dans
`.errors`. Le code minifié avant/après formatage reste identique.

La suite produit passe : **2 015 tests / 172 fichiers** ; TypeScript passe. Les sept
écarts de formatage préexistants restent. La preuve ESLint précédente est réutilisée
après vérification des sources inchangées. Les cinq espaces de travail sont préservés.
[Sources et résultats archivés](experiments/normal-browser-clock-local-2026-10-16/manifest.json).

## Suite

Le lecteur navigateur est préparé. La prochaine étape locale est l'assemblage
du futur conducteur avec ses prérequis et ses arrêts, en gardant les passages PSS
séparés des fenêtres de fluidité. Les contrôles physiques et la calibration restent
ouverts. Le manifeste A53 à 5,6 ms demeure refusé sous le plafond de 5 ms ; ce lot
ne justifie donc pas à lui seul un nouvel APK ou pilote natif.
