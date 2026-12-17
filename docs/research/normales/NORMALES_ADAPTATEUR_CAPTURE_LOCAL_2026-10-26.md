# Adaptateur de transport de capture préparé localement — 26 octobre 2026

Le pilotage concret des commandes est implémenté autour du lecteur de service validé sur l’A53. Le lot est testé **sans téléphone**, avec de vrais processus Node qui simulent les commandes Android, leurs réponses et leurs erreurs. Il ne constitue pas encore le pilote complet de mesure Banc.

## Chaîne implémentée

Le module vérifie le service, crée un dossier distant exclusivement neuf, envoie la configuration par stdin à `perfetto --background-wait`, contrôle l’accusé et l’identité stable du client, puis confirme la session exacte active. Le callback de rendu n’est accessible qu’après ces vérifications. Si la préparation dépasse cinq secondes depuis l’appel de démarrage, il est refusé avant de commencer, pour conserver une marge dans la capture demandée de 70 secondes.

Après le callback, l’adaptateur attend la fin naturelle demandée. Les vérifications bornées de session et de client ne commencent qu’après la fenêtre prévue ; il ne pollue pas le callback de rendu avec ses lectures d’état. Il n’utilise aucun signal distant, arrêt par nom, session détachée ou suppression. Un démarrage/accusé défaillant peut laisser un état distant non résolu : le compte rendu le conserve, sans déduire un arrêt distant de la seule fermeture d’ADB local.

Avant et après le transfert, le fichier doit conserver son chemin, type régulier, propriétaire, périphérique, inode, taille et empreinte. Les flux binaires utilisent base64 avec `pipefail`. Les octets reçus sont conservés sous `trace.part` ; le nom définitif n’est publié qu’après validation. La session et le client sont revérifiés après transfert. Une modification, un lien symbolique, une empreinte différente ou un état qui réapparaît restent refusés. Les dossiers et fichiers existants ne sont pas écrasés.

## Autorisation et budgets

L’accès Android réel exige un accord lié à l’empreinte du plan exact, à l’A53, à l’enregistrement et aux écritures téléphone. Ce contrôle est effectué avant tout accès appareil. Aucun accord n’est créé dans ce lot. Le code est une bibliothèque appelable ; aucun lanceur autonome du pilote Banc n’est ajouté.

Le nouveau candidat explicite une tentative, sans réessai : 150 s globales avec 5 s de réserve locale, 2 s au démarrage, 3 s par lecture, 10 s pour réception/décodage/sauvegarde locale, callback limité à 62 s et attente supplémentaire bornée après les 70 s demandées. Maximum 64 commandes, 32 Mio d’échanges cumulés et fichier final de 16 Mio. Le parent conserve les plans par copie ; l’appelant ne peut pas modifier les cibles ou la configuration transmise pendant l’exécution. Les lectures de processus sont limitées au PID acquitté. Création, démarrage et transfert sont consommables une seule fois, y compris après un échec.

La durée exacte de la trace n’est pas déduite de l’heure d’accusé du client : les bornes réelles devront être prouvées dans le contenu. La [documentation Perfetto](https://developer.android.com/tools/perfetto) décrit un `--background-wait` pouvant attendre 30 s ; le plafond hôte de 2 s est ici conservé, sans élargissement implicite. L’implémentation de référence de [la mise en arrière-plan](https://chromium.googlesource.com/external/github.com/google/perfetto/+/169fe169444569a720daff9826d5af347967a435%5E%21/) documente le PID imprimé ; son comportement réel sur le Samsung reste à qualifier lors d’un futur essai autorisé.

## Validation locale

**25 tests passent**, dont 20 scénarios du protocole avec des processus locaux réels et une horloge de session simulée. Ils couvrent les transferts cohérents, la fin retardée, les autorisations absentes, les dossiers/sessions préexistants, démarrage échoué ou bloqué, mauvais propriétaire, client remplacé, fin non constatée, changement de démarrage système, fichier modifié/symbolique, empreinte différente, transfert interrompu/tronqué, retour de session, callback en échec et préparation trop lente. Les sorties partielles et refus sont conservés ; toutes les commandes locales possédées terminent. Des tests distincts bloquent le second démarrage, les sorties locales non vides et les mutations du plan, de la configuration ou du propriétaire retourné. Le format `stat` est également exécuté dans un vrai shell POSIX local pour vérifier que ses séparateurs ne deviennent pas des opérateurs shell.

Trois scénarios de transport réussissent, 17 refus attendus sont reproduits. Les faits d’absence distante appartiennent au simulateur et ne sont jamais qualifiés comme preuve indépendante Android. Aucun passage réel de 60/70 s, aucune activation de source sur téléphone ni validation de contenu `.pftrace` ne sont effectués ici. Le fichier de test est explicitement synthétique. Les précédentes preuves du lecteur de service restent réutilisées par identité.

## Prochaine étape

Raccorder localement le rendu Banc existant, ses images et ancres d’horloges à ce transport, puis relier la trace transférée à l’analyse FrameTimeline renforcée. Le plan actuel garde `draw:false` et ne doit pas autoriser implicitement ce futur pilote complet. Aucune comparaison de moteurs, calibration ou performance n’est admise. Le téléphone n’est pas nécessaire à cette préparation.

Lot : `outputs/progressive-terrain/normal-owned-trace-adapter-local-2026-10-26`. Archive dérivée : `docs/research/experiments/owned-trace-adapter-local-2026-10-26`, sans trace native ou APK. Les reçus de commandes volumineuses conservent taille, empreinte et préfixe explicitement signalé plutôt qu’une seconde copie intégrale du flux. Produit, cinq espaces et travaux étrangers préservés ; commit local uniquement, sans push.
