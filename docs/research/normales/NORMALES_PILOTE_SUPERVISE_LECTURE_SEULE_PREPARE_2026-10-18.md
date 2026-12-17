# Pilote Android supervisé en lecture seule préparé

Le 18 octobre 2026, depuis `60cce4a1`, un pilote distinct est préparé pour
vérifier le nouveau transport sur une commande Android sans écriture :
`run-as com.suntrail.threejs.diagnostic id -u`. **45 tests locaux passent**,
dont les 31 contrôles de transport/conducteur conservés et 14 nouveaux tests
du pilote. Aucun accès A53 ni observation native dans ce lot.

## Périmètre exact

Le plan épingle neuf sources et le SDK ADB, fixe le téléphone A53, le paquet
Diagnostic et l'UID attendu 10469. Le lancement par défaut refuse avant tout
accès appareil. L'option explicite prépare une réservation exclusive
`native-read`, qui ne peut pas être réutilisée, y compris après un refus.
Un code source modifié ou un ensemble de sources ambigu est refusé avant
création de cette réservation.

Le conducteur lit modèle, verrouillage, température, services des trois
applications, identité de démarrage, capacité `shell_v2`, puis les processus.
Il conserve la garde directe existante. Une unique lecture supervisée `id -u`
doit retourner exactement `10469` suivi du saut de ligne et un accusé de fin
correct. Il compare ensuite les candidats filtrés et l'identité de démarrage.
Un résultat inconnu, un changement, un processus direct Diagnostic ou un échec
de journal arrête la séquence sans réessai.

Au maximum onze lectures de métadonnées et une lecture supervisée, dans un
budget partagé de 45 secondes. Chaque commande est limitée à trois secondes ;
les règles de nettoyage et de journal d'échec bornés du transport sont conservées.
La fabrique vérifie le SDK à sa création et juste avant le lancement, accepte
uniquement cette commande exacte, désactive stdin et consomme son usage avant
de lancer le processus. Aucune commande de fichier, installation, suppression,
fermeture d'application, orientation ou réglage n'est disponible dans ce pilote.

Les métadonnées d'encadrement utilisent le lecteur conservé, dont le catalogue
est restreint. La capacité `features` est une requête du client ADB ; les autres
métadonnées restent sur son transport historique. Leur code hôte ne devient
pas une preuve de code distant ou de verrouillage global. L'objet du pilote est
le retour supervisé de `id -u`, jamais la validation d'une commande de fichiers.

## Changements limités et preuves locales

Le transport est identique octet pour octet au lot précédent. Le helper de
reçu change sur une condition seulement pour accepter la sortie d'une lecture
de métadonnées ; la fabrique native refuse toutes les opérations de fichiers
que le banc synthétique conserve pour ses tests. Les trois helpers d'identité
et de garde restent identiques. Le lecteur de métadonnées ajoute seulement
la requête hôte `features` et retire les lectures dynamiques de processus de
son catalogue. Les deltas exacts sont contrôlés.

Les nouveaux tests vérifient préconditions, capacité absente, UID incorrect,
candidat direct avant/après, population isolée modifiée, garde de cinq candidats,
source altérée, fabrique à usage unique, erreur de lancement, SDK modifié,
persistance et liens. Le scénario hôte complet vérifie les onze lectures,
l'unique commande simulée et les reçus durables. Le scénario verrouillé
s'arrête après deux lectures sans inventer un nombre de candidats égal à zéro.
L'erreur primaire et l'échec de sauvegarde du résultat sont conservés ensemble.

Le harnais refuse tout vrai lancement ADB et n'autorise que les trois scripts
Bash locaux exacts du banc conservé. La fabrique ADB et les métadonnées sont
simulées dans les tests du pilote. Les six scénarios synthétiques et les deux
scénarios hôtes sont figés dans 122 fichiers. Le contrôle local des imports
a d'abord refusé le chargement du mauvais lecteur depuis le dossier historique ;
l'ordre d'import de cette vérification est corrigé avant génération du plan.
Cette correction ne change ni le code exécuté dans les 45 tests ni le pilote.

## État et prochaine action

Le pilote est prêt, **pas encore exécuté sur Android**. La prochaine action est
de vérifier ses empreintes puis de lancer une seule fois ce plan sur l'A53
branché et déverrouillé. Il s'arrête sur la première erreur ; une réservation
consommée reste conservée. Aucun nouvel APK ou essai synthétique n'est requis
pour cette observation. Les anciennes réservations ne doivent jamais être
réinitialisées.

Une réussite prouverait seulement cette compatibilité et ce retour observés.
Elle ne qualifierait ni les propriétaires isolés, ni l'identité de démarrage
de chaque processus, ni les descendants ou l'annulation distants. L'origine
et l'état historiques de `[tar]`, le verrouillage global, le retour des données
réelles et les performances resteraient ouverts. Le refus à 5,6 ms face au
plafond de 5 ms reste inchangé.

Produit, dépendances, cinq espaces Git, travaux étrangers et deux APK sont
préservés. Commit local, sans push. Preuves :
[plan](experiments/android-supervised-readonly-prepared-2026-10-18/read-plan.json.gz),
[tests](experiments/android-supervised-readonly-prepared-2026-10-18/tests-initial.log.gz),
[qualité](experiments/android-supervised-readonly-prepared-2026-10-18/quality.json.gz),
[revue](experiments/android-supervised-readonly-prepared-2026-10-18/review.json.gz).
