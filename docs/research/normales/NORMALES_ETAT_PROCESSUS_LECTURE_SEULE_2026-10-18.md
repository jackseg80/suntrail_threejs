# État des processus : lecteur local validé, A53 verrouillé

Le 18 octobre 2026, un observateur distinct est préparé pour examiner les
candidats directs de SunTrail Diagnostic. Il ne modifie pas la garde existante
et ne relance pas l'essai de restauration externe consommé.

Seize tests locaux passent avec des entrées et transports simulés : identité,
état, disparition, changement de démarrage, incohérences entre lectures,
limites de taille, budget et refus avant accès par défaut. Une première erreur
de fixture de test (PID égal à son parent) est corrigée avant tout accès A53 ;
les journaux initial, corrigé et final sont conservés.

Le lecteur accepte au plus trois candidats directs et 22 lectures en 30 secondes,
trois secondes par commande. Les fichiers `stat` et `status` sont limités à
4 Kio chacun. Il confronte deux observations à la liste des candidats et à
l'identité de démarrage du téléphone. Noms et commandes des candidats ne sont
pas publiés en clair ; leurs empreintes permettent de détecter les changements.
Les opérations disponibles sont exclusivement des lectures de métadonnées.

L'interprétation distingue le champ d'état et l'identité du processus de son
nom. Les champs sont documentés par les pages Linux
[`proc_pid_stat`](https://www.man7.org/linux/man-pages/man5/proc_pid_stat.5.html)
et [`proc_pid_status`](https://www.man7.org/linux/man-pages/man5/proc_pid_status.5.html).
Même un état Z constaté deux fois ne change aucune admission dans ce lot.
Il ne reconstituerait pas l'état historique du PID 15443, dont l'heure de
démarrage n'avait pas été relevée lors de l'ancien refus.

L'unique tentative de lecture A53 s'arrête après deux commandes : modèle,
puis politique de verrouillage. Le téléphone est reconnu, mais verrouillé.
**Aucune liste de processus, aucun `stat` ou `status` n'est lu. Le nombre et
l'état des candidats sont indisponibles.** Le compteur zéro affiché par défaut
dans le résumé de sortie en cas d'échec ne constitue pas une observation ;
le résultat JSON n'a pas de liste de candidats et conserve l'échec explicite.

Aucune écriture sur le téléphone, installation, suppression, modification de
réglage, signal, fermeture d'application ou reprise du test synthétique.
Les preuves précédentes sont contrôlées et conservées. Le retour externe
synthétique reste acquis dans son périmètre ; l'essai global reste refusé.
Le verrouillage global, la restauration utilisateur réelle et les gains de
performance restent non qualifiés.

La prochaine action est une observation distincte en lecture seule après
déverrouillage confirmé. Ne pas effacer ni réutiliser `native-read`, réservation
consommée. Employer une nouvelle réservation avec les six mêmes sources
épinglées ; arrêter à la première erreur. Aucun assouplissement de la garde
ne découle de cette préparation. Aucun nouveau test de performance n'a été fait.

Preuves : [évaluation](experiments/android-process-state-readonly-2026-10-18/assessment.json.gz),
[résultat natif](experiments/android-process-state-readonly-2026-10-18/native-read/result.json.gz),
[tests](experiments/android-process-state-readonly-2026-10-18/tests-final.log.gz),
[revue](experiments/android-process-state-readonly-2026-10-18/review.json.gz).
