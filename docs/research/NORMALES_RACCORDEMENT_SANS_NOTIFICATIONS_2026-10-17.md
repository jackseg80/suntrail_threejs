# Raccordement sans abonnement aux notifications — 17 octobre 2026

Le raccordement en lecture seule réussit sur l'A53 : **10 messages / 4 644 octets**,
deux lectures identiques, objet libéré et connexion temporaire retirée. Aucun
snapshot, trace, réglage écrit, navigation ou installation. La page ouverte ne
possède pas `__residencyDiagnostic`. L'APK installé est identifié exactement : il
correspond à l'APK entrant restauré, sans les marqueurs de la référence instrumentée
actuelle dans ses fichiers JavaScript publics. La mesure CPU reste à préparer.

## Nouvelle méthode et limites

HEAD entrant : `9cc3b2f18b94a8fba0697c6661ae9a19f7da3a85`. Le refus précédent à
64 messages est conservé ; aucune limite n'est relevée. Le nouveau lecteur n'envoie
ni `Runtime.enable`, ni commande d'effacement de console. L'implémentation V8
consultée montre que l'activation de Runtime rapporte les contextes puis les
messages conservés. C'est une explication plausible du refus passé, dont les
preuves ne nommaient pas les événements, sans établir la cause exacte sur la
WebView 155. [Source V8 consultée le 17 octobre](https://chromium.googlesource.com/v8/v8/+/refs/heads/main/src/inspector/v8-runtime-agent-impl.cc).

Le lecteur acquiert par une expression fixe un petit objet propre contenant les
références au document et à sa fenêtre, l'URL et l'origine temporelle. Il ne pose
aucune propriété sur la page. Son identifiant distant opaque demeure privé au
canal. Deux fonctions de lecture fixes s'exécutent sur cet objet ; elles vérifient
le document, la fenêtre principale, l'URL et l'origine temporelle, puis réutilisent
le lecteur existant de source/réglages. L'appel par objet utilise son contexte V8.
Il ne faut pas présenter cela comme la collecte d'un `uniqueContextId` : la
nouvelle liaison repose sur l'objet possédé et les contrôles de document.
[Protocole Runtime](https://chromedevtools.github.io/devtools-protocol/tot/Runtime/).

Le bail Android existant conserve package, UID, PID, startTicks et socket exacts,
les préconditions avant/après, les GET `/json/version` et `/json/list` seulement,
ainsi que le nettoyage et les erreurs cumulées. Le document principal, son
chargeur et son URL sont contrôlés autour de l'acquisition et de chaque lecture.
Une lecture échouée ne peut pas être retentée sur ce canal. L'URL et les chaînes
privées ne sont pas archivées en clair ; les réglages et la source utilisent les
empreintes UTF-16LE déjà qualifiées.

Les plafonds restent : 64 messages, 512 Kio acceptés, 128 Kio par message. Le
maximum de commandes passe de huit à dix, car la méthode ajoute le contrôle après
acquisition et la libération de son seul objet. Les deux lectures restent fixes,
sérielles et bornées. Toute notification reçue compte dans le même budget ; elle
n'est pas filtrée pour faire passer le contrôle. Les paramètres privés des
notifications ne sont pas enregistrés.

`Runtime.callFunctionOn` n'a pas de paramètre de délai d'exécution dans le protocole
consulté, contrairement à `Runtime.evaluate`. Le délai hôte de 500 ms n'est donc
pas une preuve d'interruption du JavaScript distant. Après réponse perdue,
seul le canal possédé est détaché, sans nouvelle lecture ; annulation et quiescence
distantes restent non qualifiées. Ce lecteur ne sait appeler ni le snapshot ni
une trace. La propriété d'une capture et sa restauration restent un travail distinct.

La fermeture demande la libération du seul identifiant connu, sans libérer un
groupe partagé. Une libération refusée/perdue est conservée comme erreur, même
si le socket est fermé. Une fermeture non confirmée ne devient pas un succès.

## Banc local distinct

Un passage sur Chromium `151.0.7922.34` utilise une page possédée avec **128 messages
console synthétiques préchargés**. Le module de l'ancien lecteur, utilisé comme
témoin sur ce nouveau banc, refuse à 64 messages. Sa CLI consommée et les anciens
essais A53 ne sont pas relancés.

Le lecteur par objet réussit en dix messages, sans événement. Un observateur
distinct sur cette seule page synthétique retrouve ensuite les 128 messages
dans leur ordre : l'historique n'a pas été effacé. Le changement des réglages
est détecté et conservé sans écrasement. Le rechargement invalide la lecture ;
la libération de l'ancien objet est alors refusée avec le code `-32000`, conservé
dans le résultat. Les ressources locales possédées sont fermées. Le compteur
de snapshot est vérifié à zéro avant et après rechargement.

Quinze tests Node passent : garde du document, identité de l'objet, absence
d'appel au snapshot, erreurs et navigation, réglages, plafonds inchangés, réponses
malformées/perdues, libération, intégration au bail Android et fermeture des
entrées consommées. Syntaxe, ESLint et formatage équivalent sont contrôlés ; le
script PowerShell d'inspection des fichiers a aussi une analyse syntaxique valide.
Les sources exactes des passages réels sont conservées avant formatage et fermeture.
Le contrôle explicite de confirmation de fermeture du socket, ajouté après le
banc local, est couvert par les tests et présent dans la lecture A53 réussie ;
le banc local n'a pas été rejoué après cet ajout.

## A53 et provenance de l'APK

La première disponibilité échoue téléphone verrouillé : six commandes de lecture
des préconditions, aucune identification de processus, connexion, requête HTTP
ou commande CDP. Après le déverrouillage explicitement confirmé par le propriétaire,
une reprise distincte est autorisée seulement parce que la première n'est jamais
entrée dans un document. Une collision de nom dans le lanceur de reprise a été
corrigée après un refus de compilation, avant toute exécution ; sa source refusée
est conservée. Aucun essai de mesure n'est réitéré.

À `2026-10-17T19:35:46.520Z`, le résultat confirme :

- A53 `SM-A536B`, déverrouillé, thermique zéro, aucun guidage/enregistrement actif,
  au début et à la fin ;
- Diagnostic `com.suntrail.threejs.diagnostic`, PID `19691`, UID `10469`,
  startTicks `69994783`, identiques avant/après ;
- WebView `Chrome/155.0.8059.43`, protocole `1.3`, page hors `mode=test` ;
- dix réponses, 4 644 octets, aucun événement, deux empreintes de réglages
  identiques, version de réglages `5.10.0` ;
- bridge et snapshot absents, révision et empreinte de fonction nulles ;
- libération d'objet acquittée, socket fermé et table des connexions restaurée.

Un contrôle séparé lit l'empreinte du seul APK installé, sans connexion WebView.
Elle égale celle du fichier entrant conservé :
`d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331`,
655 634 858 octets. Le processus reste identique pendant ce contrôle. Aucune
copie d'APK supplémentaire n'est créée.

L'inspection locale bornée des 51 fichiers `.js` sous `assets/public/` de cet
APK ne trouve ni `__residencyDiagnostic`, ni `camera-scratch-checks-v1`.
Elle ne décompresse aucun pack sur disque et n'exécute aucun code de l'APK.
Une recherche de marqueurs n'est pas une preuve générale de comportement :
le résultat direct de lecture porte sur la page actuellement ouverte seulement.
Ces éléments suffisent à refuser l'identité de référence instrumentée attendue ;
ils ne justifient pas de naviguer la page ou d'installer un APK sans préparation.

## Décision et prochaine action

Le problème de raccordement est levé pour cette lecture A53. Les refus historiques
restent conservés ; aucun gain de fluidité, CPU, mémoire ou autonomie n'est acquis.
`referenceIdentityQualified`, `nativeCaptureReady`, `performanceQualified` et
`remoteExecutionCancellationQualified` demeurent faux. Le refus de capture à
5,6 ms face au plafond strict de 5 ms n'est pas modifié.

Préparer ensuite l'APK de référence depuis l'assemblage Web déjà qualifié, en
identifiant précisément ses sources et son entrée de diagnostic. Réutiliser les
artefacts et packs conservés, préparer sauvegarde/profil/restauration avant
installation et limiter la prochaine question native à la vraie référence.
Aucune comparaison de candidat ou promotion de moteur ne doit partir de ce lecteur.
Les CLI réelles et le scan de fichiers consommés sont explicitement fermés.

Code produit, Android, dépendances et travaux étrangers restent inchangés ; les
cinq espaces Git sont contrôlés. Les suites produit antérieures sont réutilisées,
sans nouveau bilan global vert. Aucun push, APK construit ou nouvelle copie de pack.

Preuves : [manifeste de l'archive légère](experiments/object-binding-local-2026-10-17/manifest.json).
Sorties : `outputs/progressive-terrain/normal-object-binding-local-2026-10-17/`.
