# Appel de capture dans la trace navigateur — 17 octobre 2026

**Un appel réel du snapshot de référence est maintenant retrouvé dans une
trace du navigateur local, sur un seul thread, avec ses deux horloges
enregistrées. Le résultat ne mesure pas le coût CPU exact du snapshot et ne
qualifie ni la WebView Android, ni une nouvelle comparaison A53.**

Base `ad9e756edbe701c9a16c78553aad990ae87721f6`. Three.js reste le moteur ;
aucune optimisation de capture n'est ajoutée. L'ancien refus à 5,6 ms demeure
fermé et le plafond de temps écoulé de 5 ms reste inchangé.

## Collecte réelle effectuée

Le test réutilise les 55 fichiers du Web de référence minifié du lot précédent,
tous vérifiés par empreinte, sans recompilation. Chromium installé
`151.0.7922.34` démarre dans un profil isolé possédé par le test. Les requêtes
externes et service workers sont bloqués ; aucun pack ou réglage utilisateur.

Un seul appel de `__residencyDiagnostic.snapshot()` est entouré de deux marques
UserTiming uniques. Il n'y a ni chauffe du helper, ni horloge simulée, ni
deuxième capture pour chercher un résultat favorable. La garde interne de
5 ms reste celle du snapshot qualifié. Le cache est vide dans ce profil, au
zoom initial : ce n'est pas une scène terrain comparable à l'A53.

La collecte CDP utilise explicitement le backend `chrome`, un buffer de 4 Mio
en arrêt sur saturation, un flux JSON limité à 4 Mio et 80 lectures de 64 Kio,
avec garde de durée de session de 10 s. Échantillonnage JS, traçage système,
screenshots et heap dumps ne sont pas activés. Le flux réel demande dix
lectures et contient **551 147 octets / 2 082 événements**. L'événement de fin
signale `dataLossOccurred:false`. Flux, session, contexte, navigateur et serveur
local sont fermés ; le reçu de nettoyage est conservé.

Les paramètres s'appuient sur la [définition CDP Tracing](https://chromedevtools.github.io/devtools-protocol/tot/Tracing/),
également vérifiée dans les types de la dépendance installée. Le backend
`system` n'est pas supposé disponible sur Android à la place du backend Chrome.

## Ce que les données montrent

Les deux événements UserTiming sont des instants de portée thread, avec le
même PID/TID. Le lecteur JSON exact et le trace processor déjà installé
retrouvent **les mêmes noms, PID, TID, timestamps de trace et timestamps de
thread**, sans choisir le thread sur son seul nom. L'importeur Perfetto conserve
ces timestamps de thread pour les instants de portée thread ; voir
[l'implémentation de référence](https://android.googlesource.com/platform/external/perfetto/+/b20762ff887945dc4a02ca355ef6c3ee4f0c92a7/src/trace_processor/importers/json/json_trace_parser.cc).

| Donnée de ce seul appel local, cache vide        | Valeur enregistrée |
| ------------------------------------------------ | -----------------: |
| Temps écoulé entre les marques dans la trace     |             536 µs |
| Différence d'horloge du thread entre les marques |             435 µs |
| Résidu entre ces deux différences                |             101 µs |
| Temps écoulé interne rapporté par le snapshot    |     environ 200 µs |

**Les 435 µs ne sont pas le coût CPU exact du snapshot.** Les marques encadrent
aussi du travail du wrapper et leur propre instrumentation. Les timestamps ne
sont pas calibrés comme une mesure physique à cette précision. Le résidu n'est
pas attribué à une attente CPU, au GC, au cache ou à un blocage. Soustraire les
200 µs internes pour obtenir un coût fixe des marques serait tout aussi injustifié.
Ces microtemps ne sont ni des FPS ni des résultats sur téléphone.

## Contrôles et limites du lecteur

Onze tests Python vérifient marques uniques et ordonnées, même PID/TID,
catégorie/phase/portée exactes, unités, entiers sans arrondi, limites de taille,
horloges incohérentes, perte ou absence de statut de perte, et absence de
timestamps CPU. Un timestamp manquant donne « inconnu » ; une différence
enregistrée nulle ne prouve jamais un coût CPU nul. Les formes d'événements
non testées, notamment une autre phase que `I`, sont refusées explicitement.

Cinq tests Node vérifient l'appel unique, la conservation du refus à 5,6 ms,
l'échec d'une marque sans effacement de l'erreur du snapshot, les labels
réutilisés, l'absence de bridge et la conservation conjointe des erreurs.
Le résultat CPU interne reste toujours `null` ; tous les indicateurs
d'admission native, de performance et de précision physique restent faux.

Après la collecte réussie, les chemins d'erreur ont été durcis : marque de fin
défaillante conservée séparément, statut de fin explicitement faux requis pour
les pertes, conservation de l'erreur principale avec les erreurs de nettoyage,
et tentative d'arrêt si le démarrage distant est incertain. Les sources
exactes du premier essai sont archivées à part. Ces changements sont testés
en local sans relancer la capture réelle. Tous les scénarios de panne du
transport CDP ne sont pas qualifiés par ces tests ; ce script reste un banc
local possédant son navigateur, pas un conducteur appareil prêt à exécuter.

Le décodage du brut sauvegardé a été repris pour le dernier durcissement du
lecteur, sans nouvel appel de capture : les mêmes valeurs sont retrouvées.
La lecture via Perfetto vérifie la conversion exacte µs→ns et l'identité des
marques, sans fusion avec une autre trace ou une horloge hôte.

## Décision et suite

La faisabilité locale du repérage est acquise. Contrairement à la trace
historique sans scheduler, cette collecte navigateur fournit effectivement
des timestamps du thread sur les deux marques. Leur disponibilité dans la
WebView de l'A53 reste inconnue. Les marques ne remplacent pas les états
d'ordonnancement pour expliquer la cause du résidu.

La prochaine préparation utile est un conducteur Diagnostic de référence
strictement limité à cette question : identité du document et du processus,
une seule capture et sa trace, sauvegarde/restauration, arrêts bornés et
conservation du refus. Le coût des marques et de la trace et les horloges
physiques doivent rester distincts de l'admission de performance. Aucun
nouvel APK, essai téléphone ou relancement d'une campagne fermée n'est autorisé
ou exécuté par ce lot.

Sources produit et dépendances inchangées : 2 015 tests et contrôles produit
précédents réutilisés, sept écarts de formatage historiques conservés.
Syntaxe Python et syntaxe/ESLint/formatage à code exécutable équivalent des
helpers Node vérifiés. Cinq workspaces et travaux étrangers préservés ; aucun push.

[Archive et empreintes](experiments/normal-capture-trace-local-2026-10-17/manifest.json).
Le brut local est compressé ; aucun APK, pack, exécutable ou trace personnelle
n'est recopié dans l'archive.
