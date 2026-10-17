# Capture : CPU et temps écoulé — préparation du 17 octobre 2026

**Les données existantes ne permettent pas d'expliquer le refus à 5,6 ms.
L'inventaire de la trace historique vérifiée ne contient aucun événement
d'ordonnancement CPU. Un helper local prépare le calcul de bornes sur de futures
données ; il ne mesure pas le téléphone et ne rend aucun pilote prêt.**

Base `17e4cc161137cf69855b98f8446481359bb0ee45`. Three.js est conservé. Le
snapshot reste complet et soumis au plafond de 5 ms de temps écoulé, même si
une analyse future trouve moins de 5 ms de temps CPU. Les anciens pilotes
restent fermés, sans reconstruction ou nouvelle installation dans ce lot.

## Pourquoi cette question

Le lecteur réellement assemblé parcourt directement les entrées de la Map du
`BoundedCache`. Il n'appelle ni `get()` remettant en LRU, ni tri, ni restauration
des pixels. Chaque binding conserve ses propres métadonnées et alias : la
déduplication des lectures ne constitue pas une optimisation admissible du
contrat actuel. Les compteurs d'échec raccordés précédemment décrivent la
population, mais n'attribuent pas son temps à une cause.

La documentation Perfetto distingue les intervalles où un thread tourne sur
CPU (`sched`) de ses autres états (`thread_state`). Le résidu entre temps
écoulé et exécution ne suffit pas à distinguer attente de CPU, sommeil ou
blocage. Voir les [tables d'ordonnancement](https://perfetto.dev/docs/analysis/perfetto-sql-getting-started#scheduling)
et la [source CPU Scheduling](https://perfetto.dev/docs/data-sources/cpu-scheduling).

## Preuves obtenues en lecture seule

La trace sauvegardée du 9 octobre, déjà utilisée pour la compatibilité des
requêtes FrameTimeline, est relue avec le même trace processor vérifié par
SHA-256. Les empreintes des deux fichiers sont contrôlées avant et après.

| Inventaire de cette trace                        | Résultat |
| ------------------------------------------------ | -------: |
| Intervalles `sched`                              |        0 |
| États `thread_state`                             |        0 |
| Événements `ftrace_event`                        |        0 |
| Threads inventoriés pour le processus Diagnostic |       92 |

Les 92 threads n'identifient pas celui exécutant la capture JS. Les noms ou
les PID de cette ancienne trace ne doivent pas être attribués au pilote du
13 octobre arrêté à 5,6 ms. Aucun intervalle réel de capture n'est sélectionné,
aucun coût CPU ou résultat historique n'est recalculé. Le résultat de la
requête de compatibilité vide prouve seulement la disponibilité du schéma SQL.

Le premier inventaire énumérait les threads et s'est arrêté sur la garde de
64 lignes. La version finale pose uniquement la question nécessaire, sous
forme de compte agrégé par processus, sans relever cette garde. Le premier
résultat et son arrêt sont conservés ; il ne s'agit pas d'une trace rejouée.

## Helper mathématique qualifié en local

`account.py` ne fait aucune lecture de fichier ni opération appareil. Il
consomme les bornes Smin≤Smax≤Emin≤Emax dans **un même domaine de temps du trace
processor**, un utid explicite et des slices fournies par l'appelant. Il ne
convertit pas `performance.now`, BOOTTIME ou l'horloge hôte dans ce domaine.

La somme des intersections avec [Smax,Emin) donne la borne basse d'exécution
sur les lignes fournies ; celle avec [Smin,Emax) donne la borne haute. Le
complément au temps écoulé est appelé « résidu non expliqué », sans attribution
de cause. La complétude de trace et l'identité indépendante restent inconnues.
Une liste vide produit des intersections nulles sur les données fournies,
**jamais une preuve de zéro CPU ou une admission native**.

Les valeurs sont des entiers exacts en nanosecondes. Le helper refuse les
durées ouvertes, identifiants dupliqués, mauvais thread, ordre incohérent,
chevauchements y compris lors d'une migration, domaines d'horloge différents,
fenêtres de plus de 100 ms ou plus de 10 000 lignes. La requête bornée retourne
au maximum 10 001 lignes pour détecter puis refuser une troncature, sans
calculer une somme partielle favorable.

Neuf tests Python passent, dont un oracle indépendant sur 256 distributions
d'exécution et les neuf fenêtres possibles de chaque cas (2 304 comparaisons).
Sont aussi contrôlés les frontières exactes, migrations, entiers au-delà de la
précision JavaScript, entrées non mutées, limites et requête SQL exécutée dans
SQLite. La requête est également acceptée par le vrai trace processor déjà
présent. Aucun paquet ou outil n'est installé.

## Préparation prospective et limites

Un brouillon `scheduler-draft.pbtxt` décrit une collecte dédiée de dix secondes
et 4 Mio avec `linux.ftrace` (`sched_switch`, `sched_waking`) et les métadonnées
de processus, conformément à la source officielle ci-dessus. **Il n'est ni
exécuté ni raccordé à un lanceur.** Les permissions Android, compatibilité du
collecteur, pertes, coût, dimensionnement réel et alignement avec l'appel JS
ne sont pas qualifiés par cette configuration documentaire.

Une future investigation aurait une question différente d'une comparaison de
fluidité : expliquer le premier appel de la seule référence, sans chauffe du
helper ni candidat. Elle demanderait notamment l'identité du thread JS, des
bords temporels fiables dans le domaine de trace, une couverture scheduler
complète et un contrôle des pertes. Sans cela, l'outil doit conserver « inconnu ».
Ce lot ne suffit pas à autoriser ou proposer un essai natif exécutable.

Le coût complet, le raccordement natif du conducteur et les comparaisons
mémoire/fluidité restent ouverts. Aucun gain de FPS, PSS, GPU ou autonomie.
Sources et dépendances produit inchangées : les 2 015 tests et contrôles
précédents sont réutilisés ; sept écarts de formatage historiques subsistent.
Les nouveaux helpers passent la compilation syntaxique Python et, pour les
scripts Node, syntaxe/ESLint/formatage à code exécutable équivalent. Les cinq
workspaces sont préservés ; aucun push ou accès appareil.

[Archive, requêtes et empreintes](experiments/normal-scheduler-accounting-local-2026-10-17/manifest.json).
Pas de copie de trace native, exécutable, pack, APK ou réglages privés dans
l'archive.
