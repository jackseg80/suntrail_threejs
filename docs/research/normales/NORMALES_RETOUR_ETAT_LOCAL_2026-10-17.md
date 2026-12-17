# Sauvegarde et retour d'état locaux — 17 octobre 2026

La sauvegarde et le retour sont vérifiés sur des **fichiers de banc réels sur le
PC**. Les changements d'APK sont simulés. Un contrôle séparé du Web du nouvel
APK confirme les 30 réglages effectifs et le retour des chaînes originales.
**Aucun accès A53, installation ou mesure native dans ce lot.**

HEAD entrant : `8c1d231a51ef22084fb59f531e4dab769ce54812`.

## Retour de fichiers et orchestration

`LocalVault` accepte uniquement un dossier de fixture possédé sous le nouveau
dossier de sorties. Les modes Android et chemins extérieurs sont refusés. Le
lecteur inventorie tous les fichiers ordinaires et dossiers, y compris les
dossiers vides, sans liste de sous-dossiers silencieusement exclus. Les données
de banc comprennent préférences, base/WAL factices, stockage WebView, OPFS dans
Storage/Buckets et CacheStorage. Leur présence n'est pas une preuve des chemins
ou du fonctionnement de ces moteurs sur le téléphone.

Les plafonds sont 20 000 entrées, 2 Gio et des blocs de copie de 64 Kio. Ils peuvent
être abaissés, pas relevés. Une contrainte d'espace libre précède la copie.
Liens physiques, liens symboliques/jonctions, types non ordinaires, chemins
non portables et collisions de casse sont refusés. Les grands volumes et tous
les types de liens ne font pas l'objet d'une qualification de performance.

La copie est relue par empreinte. Le contenu source est recontrôlé et le manifeste
et le sceau sont écrits exclusivement et synchronisés avant admission du checkpoint.
Une erreur de persistance empêche le scénario de commencer. Aucun contenu privé
de fichier ou réglage brut n'entre dans le rapport public ; les données de banc
et leurs manifestes restent hors de l'archive Git.

Pour revenir au contenu d'origine, un témoin de l'état courant possédé doit
correspondre. La copie de restauration est préparée et relue avant la bascule ;
un second contrôle détecte les modifications pendant cette préparation. La
bascule utilise deux renommages, **elle n'est pas une transaction atomique unique**.
L'état d'essai est conservé en quarantaine. Une erreur entre les mouvements tente
de remettre cet état courant en place ; les erreurs principale et de retour
restent distinctes. Un échec d'écriture du reçu final interdit de déclarer le
succès, même lorsque le contenu d'origine est déjà visible.

Un nouveau processus peut reprendre un checkpoint scellé, après relecture et
vérification. Une récupération explicite est aussi disponible pour le seul état
interrompu pris en charge : live absent, quarantaine et stage présents, intention
persistée et deux arbres correspondant à leurs empreintes attendues. Tout autre
état reste intact pour diagnostic. Aucune quarantaine n'est supprimée automatiquement.

L'orchestrateur raccorde le plan des deux APK, la préparation de profil déjà
validée et ces fichiers de retour. Dans le banc, un échec ou accusé perdu ne
dispense jamais de relire l'identité courante. Un APK inconnu, un témoin de
données différent, une sauvegarde corrompue, des auteurs non arrêtés ou une
opération encore en attente interdisent le retour supposé sûr. Les identités
des quatre autres applications sont comparées avant/après dans le modèle, sans
chercher à inverser une modification étrangère. Le travail n'est appelé qu'une
fois et son refus demeure conservé après un retour réussi.

## Preuves exécutées

**27 tests Node** passent : plafonds, portée locale, fichier lié physiquement,
source modifiée, sauvegarde ou reçu non persisté, checkpoint altéré, conflit de
données, interruption de bascule, double erreur de retour, reprise, profil effectif
incorrect, accusés perdus, opération tardive, dérive d'application protégée et
fermeture des entrées consommées. Le premier passage est conservé : le sandbox
refusait la création du lien physique du test ; le même contrôle passe avec
l'accès fichier autorisé, sans modification de la garde ni test ignoré.

Un banc distinct lance **dix vrais sous-processus Node**, en trois scénarios :

- sauvegarde dans un processus, restauration dans un nouveau, vérification dans
  un troisième : contenu et chaînes UTF-16 d'origine retrouvés ;
- modification extérieure après le témoin : retour refusé, changement conservé
  et sauvegarde disponible ;
- sortie contrôlée du processus entre les renommages, code 23 : arbres conservés,
  puis récupération vérifiée dans un nouveau processus.

Cette sortie contrôlée n'est ni une panne électrique ni un arrêt du système.
La durabilité des répertoires face à une telle panne reste inconnue.

Après ces bancs, une garde supplémentaire vérifie les parents de chaque chemin
de copie cible. Un test introduit une jonction entre deux fichiers de staging :
la copie est refusée avant d'écrire dans l'autre dossier possédé du banc. Les
sources antérieures et la revue de formatage sont conservées ; le durcissement
est testé localement sans rejouer les dix sous-processus ou le navigateur.

Le navigateur charge sans reconstruction le Web final de l'APK de référence
`ce6dfecd…9838b`. Trois contextes possédés testent une valeur absente, un JSON
invalide et un texte formaté Unicode. Les **30 champs effectifs** correspondent au
profil. Une dérive RANGE volontaire est refusée. Après déchargement de l'application,
les chaînes originales et les autres clés de banc sont conservées, encore après
350 ms et rechargement du document neutre. Aucune erreur de page ; navigateur et
contextes fermés. Ce délai observé n'est pas une preuve de quiescence Android.

Une erreur de chemin dans le lanceur navigateur a créé son reçu dans l'ancien
dossier avant de bloquer la copie de source, sans démarrer le navigateur. Ce seul
nouveau reçu a été déplacé dans le lot courant après vérification de son identité.
Le code refusé et le reçu sont conservés ; les sources qualifiées précédentes
restent inchangées. Le passage utile utilise bien le nouveau dossier et le Web
du nouvel APK. Sources exactes des bancs dans `executed-sources/`.

## Limites et suite concrète

Les deux preuves sont complémentaires : retour de fichiers sur fixtures et
réglages DOM sur l'application compilée. Elles **ne constituent pas un retour
complet de données Android**. Le modèle d'installation ne lance aucune commande
ADB. Les délais de l'orchestrateur ne préemptent pas les appels système synchrones ;
les opérations non achevées font retenir le retour. Les témoins de copie ne sont
pas un verrou entre processus. Les permissions, propriétaires, labels SELinux,
métadonnées et cohérence des bases Android ne sont pas qualifiés.

Les anciens scripts sauvegardaient certains dossiers et utilisaient des commandes
de déplacement/suppression : ils ne sont ni importés ni réactivés. La prochaine
étape est l'adaptateur Android à commandes fixes : identité/UID et services avant
arrêt, preuve d'arrêt des auteurs, inventaire complet, transfert privé borné,
vérification et correspondance avec les chemins et métadonnées Android. Ce
raccordement doit précéder une autorisation d'installation du nouvel APK et une
capture native. Les bancs consommés restent explicitement fermés.

`nativeBackupRestoreQualified`, `nativeCPUExecutionReady`, `performanceQualified`
et `installationAuthorized` restent faux. Le refus historique de 5,6 ms face à
5 ms et la décision de conserver le moteur actuel ne changent pas. Aucun nouvel
APK ni pack copié. Les suites produit inchangées sont réutilisées, sans nouvelle
déclaration de contrôle global vert. Les cinq espaces Git et les sources
antérieures sont vérifiés ; commit local, aucun push.

Preuves : [archive et manifeste](experiments/state-return-local-2026-10-17/manifest.json).
Sorties : `outputs/progressive-terrain/normal-state-return-local-2026-10-17/`.
