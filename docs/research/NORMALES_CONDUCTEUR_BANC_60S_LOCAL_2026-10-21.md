# Normales — conducteur Banc/60 secondes vérifié en simulation, 21 octobre

Le conducteur local relie maintenant identité, huit ancres, fenêtre de 60 s,
fin de trace et analyse hors ligne dans une même séquence. **21 tests passent**,
dont une intégration au véritable adaptateur fichiers Python avec contenus de
trace et réponses du lecteur entièrement synthétiques. **Aucun accès A53,
installation ou changement produit. Le conducteur refuse les modes natifs.**

Base : `053d997531447cf88951341148a5864ab2f4b66f`. Three.js reste conservé.
Ce lot complète l'orchestration locale ; il ne qualifie pas une mesure appareil.

## Séquence et réutilisation

Le conducteur `session.mjs` réutilise le collecteur Node d'ancres du 12 octobre,
sans le modifier. Le lecteur hors ligne et les trois helpers Banc/60 s restent
ceux des deux lots précédents, avec leurs empreintes. Sept sources nécessaires
à la préparation sont conservées dans `source-pins.json`.

Ordre : identité d'entrée → accusé de démarrage exclusif de trace → quatre
ancres avant → fenêtre nominale de 60 s → quatre ancres après → identité de
sortie → fin/transfert de trace → analyse et contrôle des identités/empreintes.
Le conducteur n'ajoute pas les contrôles d'image du pilote précédent à la
fenêtre chronométrée ; la préparation visuelle reste une admission distincte.

Une seule horloge hôte en nanosecondes entières encadre toutes les phases. Un
recul de cette horloge, des échantillons navigateur ou de BOOTTIME arrête dès
sa première observation, même s'il est inférieur à la marge d'incertitude. Les
identités déclarées comprennent package, activité, URL, PID/UID, création du
processus, document/contexte JavaScript, boot et APK/révision. Elles doivent
rester identiques avant et après. Leur égalité dans des réponses injectées
ne prouve pas encore leur attribution indépendante au téléphone.

L'analyse reçue doit correspondre au SHA-256 de la trace, au processus, au
document/boot/horloge, à la référence APK/révision et aux contrats
`bench-trace60-v1` et `bench-clock60-v1`. Les indicateurs d'admission native
doivent rester faux ; un résultat qui s'annoncerait admis est refusé.

## Budgets et propriété

| Élément                  | Limite locale préparée                         |
| ------------------------ | ---------------------------------------------- |
| Session complète         | 100 s, dont 3 s réservées au nettoyage détenu  |
| Contrôle d'identité      | 3 s par lecture                                |
| Accusé de démarrage      | 2 s                                            |
| Lecture d'ancre complète | 250 ms, conservation synchrone incluse         |
| Fenêtre                  | 60 s nominales exactement ; appel borné à 62 s |
| Trace                    | 70 s, au plus 128 Mio transférés               |
| Fin/transfert            | 20 s, toujours soumis au budget global restant |
| Analyse                  | 15 s, toujours soumis au budget global restant |

Ces plafonds de phase ne sont pas additionnés pour accorder un délai supérieur
au budget partagé. Ils peuvent être abaissés, pas augmentés. Un brouillon de
configuration conserve FrameTimeline/process stats, tampon de 8 Mio en mode
DISCARD et durée de 70 s, déjà utilisés dans le helper historique. **Ce brouillon
n'est pas exécuté ou dimensionné sur l'A53 pour ce nouveau montage.**

Une instance du conducteur est consommée par son premier appel, réussi ou non.
Il n'y a ni reprise automatique ni registre persistant interprocessus dans ce
module. Le futur adaptateur devra imposer ses dossiers et identifiants exclusifs.

Un accusé manquant, tardif ou incohérent n'accorde aucune propriété sur une
trace. Aucun arrêt générique n'est alors demandé. Après un accusé valide,
seul le callback d'arrêt de cette trace détenue peut être tenté sur échec,
dans la réserve restante. Une erreur primaire et une erreur de nettoyage
restent distinctes ; l'arrêt distant n'est jamais déclaré vérifié ici.

## Preuves et refus

Les 21 tests couvrent notamment : ordre et horloge unique, identité changée,
mode natif interdit, plafonds relevés refusés, perte d'accusé, mauvaises ancres,
lecture trop lente ou qui ne répond pas, conservation trop coûteuse, marqueurs
invalides, trace tronquée, analyse d'une autre origine, retour d'horloge,
budget partagé, disque plein et erreurs primaire/nettoyage simultanées.
Un vrai délai asynchrone d'une milliseconde vérifie aussi l'arrêt d'un callback
qui ne répond pas ; il ne s'agit pas uniquement d'un temps virtuel dépassé.

L'exemple complet conserve les huit ancres produites par le collecteur réel.
Le véritable `analyze.execute` traite des fichiers temporaires synthétiques,
vérifie leurs empreintes et les helpers, reçoit cinq réponses CSV simulées,
puis produit des bornes de deux à trois présentations. Requête, données
synthétiques, SQL/CSV/journaux et résultat sont inclus dans la preuve sauvegardée.
Les petits fichiers temporaires du test sont retirés par son gestionnaire dédié.

Les 60 s et 70 s sont avancées sur une horloge virtuelle ; aucune attente réelle
de ces durées et aucune acquisition Android. Quatre refus représentatifs sont
enregistrés séparément, avec phases, lectures partielles et appels de nettoyage.
Les listes sont copiées pour éviter une réécriture de preuve par alias.

Le stockage est un callback synchrone injecté : son coût est contrôlé au retour,
mais un appel bloquant ne peut pas être interrompu par le minuteur JavaScript.
Un délai expiré ne prouve pas l'annulation d'un travail distant. Une panne de
conservation ne fait pas disparaître l'erreur primaire ; les faits restent dans
l'exception, sans garantie de persistance quand le disque refuse l'écriture.
Ces limites sont conservées, sans annoncer un délai physique absolu.

## État et suite

Il manque les adaptateurs réels Banc : sélection/rattachement du contexte,
lecture d'horloge légère, fenêtre de rendu de 60 s, démarrage/fin de trace et
transfert borné avec preuve de propriété. Le pilote précédent de 60/120 dessins
ne fournit pas automatiquement une fenêtre réelle de 60 secondes. Aucun
lanceur appareil n'est présent ou rendu exécutable par cette simulation.

La suite locale est de raccorder et vérifier ces adaptateurs sur un navigateur
de test appartenant au banc, avant toute proposition native. Bornes physiques,
couverture/contenu, attribution des présentations, coût indépendant de la trace,
neutralité visuelle, PSS et calibration A/B restent ouverts. Aucune comparaison
candidat, amélioration de fluidité ou autonomie déduite de ce lot.

Sources produit/dépendances inchangées : réutilisation des 2 015 tests, types et
lint précédents ; sept défauts historiques de formatage toujours ouverts. Les
nouveaux modules passent syntaxe/ESLint/formatage à code exécutable équivalent,
ainsi que la syntaxe Python. Cinq espaces de travail préservés, aucun push.

Preuves : `outputs/progressive-terrain/normal-bench-session60-local-2026-10-21/`.
Archive compacte sans APK, pack, trace native, lecteur ou clé :
`experiments/bench-session60-local-2026-10-21/manifest.json`.
