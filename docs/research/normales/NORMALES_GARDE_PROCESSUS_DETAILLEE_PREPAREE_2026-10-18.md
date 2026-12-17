# Diagnostic des processus raccordé, essai externe préparé

Le 18 octobre 2026, préparation locale sur la base
`9c2217730e01c60c08e5cf540a59cd61bcf1257b`. Aucun accès à l'A53. Les deux
conducteurs déjà consommés et leurs preuves restent inchangés.

Un conducteur distinct est limité au seul espace externe encore non testé. CE
et DE sont exclus de son catalogue de commandes de fichiers. Son nouveau jeton
désigne un dossier exclusif différent des deux essais précédents. Deux archives
synthétiques A/B (40 960 octets au total) réutilisent exactement les contenus déjà
revus pour l'externe ; aucun APK ou pack n'est créé ou copié.

La garde enregistre maintenant une synthèse des candidats avant la lecture de
leurs états. Si un UID Diagnostic ou un nom Diagnostic est directement observé,
elle refuse immédiatement avec les PID concernés. Le cas réel conservé du
PID 10171 nommé `[tar]` déclenche ce refus dans le test local ; aucune origine,
activité de l'application principale ou présence d'un zombie n'en est déduite.
Ce cas était déjà bloquant dans la garde précédente.

Si la première liste ne contient aucun candidat direct Diagnostic, la garde
effectue les mêmes lectures qu'auparavant. Après la seconde liste, elle conserve
les identités numériques avant/après et les PID ajoutés, retirés ou dont
l'identité a changé, puis refuse toute différence. Les noms sont représentés par
leur empreinte SHA-256 dans ces nouvelles synthèses. Les propriétaires ne sont
pas réputés connus du seul fait de la stabilité de la liste. La garde existante
d'attribution croisée reste obligatoire, ainsi que les deux lectures de début
de processus et la stabilité de l'identifiant de démarrage du téléphone.

Le changement de liste et le changement d'identifiant de démarrage produisent
deux erreurs distinctes. Un échec d'écriture de la synthèse bloque aussi la suite ;
lorsqu'un refus existe déjà, le résultat garde les deux erreurs. Aucune nouvelle
lecture native, attente, répétition ou exception pour les applications étrangères
n'est ajoutée. Le plafond reste de 24 lectures par contrôle, dont 23 au maximum
dans le scénario admis de cinq candidats. Les inconnus restent refusés.

Dix-huit tests locaux passent. Ils couvrent le candidat réel, les variations de
PID/UID/nom, les données ambiguës, la confidentialité des synthèses, les erreurs
d'écriture, l'arrêt précoce, le changement de démarrage, la réutilisation de PID,
l'attribution inconnue et les budgets. Les tests d'orchestration positive de
l'attribution utilisent un résultat simulé ; le parseur d'attribution lui-même
est inchangé et ses preuves antérieures sont réutilisées. Une simulation complète
externe comporte 16 commandes et deux gardes. Les simulations d'un refus initial
et final conservent respectivement zéro et un reçu. Elles ne sont pas des essais
Android.

La préparation vérifie que les modifications du conducteur sont exactement
celles attendues : synthèses/refus, périmètre externe, réduction des plafonds à
16 commandes de fichiers et deux gardes, ajout du module aux empreintes exigées.
Le transport, l'attribution et le parseur de stat sont identiques octet pour octet
à la version précédente. Le produit et les dépendances sont inchangés ; les
contrôles produit antérieurs sont réutilisés, avec les sept défauts de formatage
historiques toujours signalés. Les cinq espaces Git et les APK conservés sont
vérifiés. Commit local seulement, aucun push ni publication.

Le prochain essai proposé nécessite un accord distinct, les précédents étant
clos à leur première erreur. Il vise uniquement un nouveau dossier externe du
Diagnostic : deux minutes maximum, cinq secondes par commande, 16 commandes de
fichiers au maximum (11 mutations, cinq lectures d'archive), arrêt à la première
erreur, aucun réessai et fichiers conservés. Aucun APK, suppression, arrêt
d'application ou changement des données/réglages utilisateur. CE et DE ne seront
pas rejoués. L'A53 devra être branché et déverrouillé, sans REC ni guidage actif.

La restauration de données réelles, le verrouillage global et les performances
CPU/mémoire/fluidité restent non qualifiés. Le résultat d'un éventuel essai ne
doit pas être anticipé à partir de ces tests locaux.

Preuves : [plan](experiments/android-membership-guard-prepared-2026-10-18/fixture-plan.json.gz),
[tests](experiments/android-membership-guard-prepared-2026-10-18/tests-qualified.log.gz),
[simulations](experiments/android-membership-guard-prepared-2026-10-18/local-replay.json.gz),
[revue](experiments/android-membership-guard-prepared-2026-10-18/review.json.gz).
