# Sonde solaire M — pauses et restitution préparées en local

**Mise à jour native distincte :** le pilote de la nouvelle écriture réussit
sur l'A53, avec deux démarrages exacts et ressources fermées. De nouveaux plans
sont liés à cette preuve, sans modifier les plans préparatoires historiques.
Voir le [bilan du pilote et les plans qualifiés](SONDE_SOLAIRE_M_PILOTE_RESTITUTION_A53_ET_PLANS_QUALIFIES_2026-10-31.md).
Les mentions « non qualifiée » ci-dessous décrivent l'état de préparation.

Le lot du 31 octobre 2026 prépare le prochain protocole sans utiliser l'A53.
La restitution antérieure reste clôturée et les quatre paires solaires
acceptées restent descriptives. Aucun APK, pack ou fichier produit n'est
modifié, reconstruit ou installé ; M reste désactivé par défaut.

## Pause thermique fixe

Le contrôleur de cinq paires et son ordre A/M, M/A, A/M, M/A, A/M sont réutilisés.
Une pause fixe de 60 secondes est prévue **avant chacune des dix sélections**,
application Diagnostic arrêtée, avec contrôle thermique normal avant et après.
Elle précède l'éventuelle installation ; les contrôles existants à l'ouverture
et après le trajet restent stricts. Une alerte ne provoque aucune attente
répétée jusqu'à obtenir un résultat admissible : premier refus, arrêt.

Les dix minutes de pauses sont comprises dans les 45 minutes de mesure.
Le plafond total reste 55 minutes, dont dix réservées à la restitution et au
nettoyage. Les pauses ne garantissent pas encore l'absence d'échauffement :
leur efficacité sur l'A53 reste inconnue. Budget épuisé ou anomalie thermique
produisent un résultat incomplet, sans prolongation ni remplacement automatique.

Cette condition constitue une nouvelle série distincte. Elle ne complète pas
artificiellement la cinquième paire de l'essai refusé et ne mélange pas ses
résultats avec les quatre paires antérieures. Les scènes Grindelwald, Zurich
et Zermatt restent des plans séparés, à autoriser séparément.

## Écriture protégée et preuves sans réécriture

La commande précédente `Debugger.pause` pouvait manquer sa prochaine instruction
sur une page inactive. La variante retenue programme une instruction de pause
explicite après 50 ms ; sa commande doit être acquittée avant la suite. Une
pause réelle, une frame active et l'origine exacte sont exigées avant d'écrire
les quinze clés. Un événement de reprise avant l'arrêt refuse la procédure.

Les valeurs sont comparées exactement, conservées dix secondes, puis le
processus possédé est arrêté avant déconnexion. Deux processus neufs relisent
ensuite chacun deux échantillons, après cinq secondes de stabilisation et une
seconde d'intervalle. Il n'y a plus d'écriture supplémentaire après chaque
preuve : une différence est conservée comme refus. La lecture native est celle
déjà réussie sur A53 ; la **nouvelle écriture sous pause n'est pas encore
qualifiée sur téléphone**.

La vérification de restitution ne dépend plus du seuil thermique des mesures :
un téléphone devenu trop chaud pour mesurer doit toujours pouvoir recevoir son
APK entrant et ses réglages. Les contrôles d'identité, UID, empreintes, arrêt
du guidage/REC et déverrouillage restent exigés. Cela n'assouplit pas le seuil
thermique des passages mesurés.

## Débogage et preuve du banc local

Cinq essais locaux refusés restent conservés avec leurs sources et rapports :
la première variante laissait une commande d'évaluation en attente après arrêt ;
les suivantes retrouvaient une valeur modifiée par un écrivain périodique.
Deux variantes exploratoires (gel de cycle de vie et agent DOMStorage) ne sont
pas retenues. L'arrêt prioritaire des processus de rendu n'a pas suffi.

L'observation des pages au démarrage montre ensuite que Chrome réouvrait
l'ancien onglet `?stale=1`. Cet onglet réécrivait la valeur de la fixture durant
la preuve. Le banc est corrigé en retirant **uniquement ses fiches d'onglets**
du profil de test, après arrêt du navigateur et avant redémarrage. Les fichiers
de stockage local et de session sont vérifiés par empreinte avant/après cette
opération et ne sont pas modifiés. Aucun profil personnel n'est utilisé.

Deux cas réels passent avec le banc corrigé : un écrivain périodique toutes
les 50 ms avant la pause, puis une page inactive sans minuterie applicative.
Chaque cas effectue une écriture protégée puis deux redémarrages complets,
avec valeurs brutes/null exactes et clé étrangère conservée. Les pages initiales
sont toutes `about:blank` ; navigateurs et serveurs sont fermés et les profils
de réussite retirés. Les refus historiques ne sont pas transformés en réussites.
Cette correction du banc ne modifie aucun mécanisme du téléphone.

## Disque et préservation

Les trois APK complets déjà vérifiés de la série historique deviennent des
entrées partagées en lecture seule. Le nouveau contrôleur vérifie leur taille
et leur empreinte, les utilise sans les recopier et ne les supprime pas. Aucune
nouvelle matérialisation de près de 2 Go. Le minimum d'espace PC passe de 3 Gio
à 512 Mio pour les journaux bornés et captures ; le minimum de 2 Gio sur téléphone
reste inchangé. Les recettes et packs sont conservés.

Les snapshots personnels, consentements réels et données brutes du téléphone
ne sont pas archivés dans Git. Les modifications de ROADMAP et les six anciens
documents hors lot, ainsi que les cinq espaces de travail, sont préservés.

## Étape native suivante, volontairement courte

Les campagnes longues sont bloquées dans leur lanceur tant qu'un pilote natif
de cette écriture n'est pas qualifié pour le même code, appareil et APK entrant.
Le pilote prêt lit d'abord les quinze **valeurs actuelles**, exige leur stabilité
et en conserve un snapshot durable sur PC avant de réécrire ces mêmes valeurs.
Il vérifie ensuite deux démarrages neufs, les identités des cinq SunTrail et la
fermeture des connexions. Il ne réutilise pas un ancien snapshot pour remplacer
des réglages que l'utilisateur aurait changés depuis.

Pilote : cinq minutes maximum, aucune installation, mesure, modification USB
ou suppression ; premier refus, aucun réessai automatique. Un accord explicite
doit autoriser cette nouvelle écriture des quinze valeurs, la pause temporaire
et les redémarrages. Un succès sera audité et lié aux plans des campagnes avant
leur activation ; un échec laisse les campagnes bloquées. Aucun accord de mesure
ou de restitution antérieur n'est réutilisable.

Les scénarios locaux du lot et les contrôleurs existants sont testés. Les
2 033 tests produit dans 174 fichiers passent ; TypeScript et le lint produit
passent. `npm run check` reste en échec sur les sept fichiers historiques de
formatage, inchangés par ce lot. Les détails et limites sont dans l'archive
`docs/research/experiments/solar-cooled-restoration-local-2026-10-31`.
