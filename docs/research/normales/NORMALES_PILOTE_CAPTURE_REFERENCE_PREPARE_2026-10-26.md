# Pilote complet de capture de référence préparé — 26 octobre 2026

Le lanceur relie désormais les contrôles Android, Banc, le rendu et la capture
système à l’analyse du fichier reçu. **Il est testé localement et exécutable sous
un nouvel accord explicite ; aucun accès à l’A53 dans ce lot.** Il ne compare pas
encore le candidat et ne qualifie aucun gain de performances.

## Ce que fera le pilote autorisé

Un seul essai sur l’A53 `R5CT309CGAV`, 150 secondes au maximum, dont cinq réservées
à la fermeture et à la conservation des reçus. Il vérifie modèle/SDK, utilisateur,
réveil/déverrouillage, absence de service de guidage/enregistrement, batterie et
température, puis l’empreinte exacte de l’APK référence de Banc. Après ces gardes,
il ouvre lui-même uniquement `com.suntrail.threejs.benchmark/.BenchActivity` si
nécessaire, une seule fois. Aucune installation, réinitialisation ou modification
de réglage. Les autres SunTrail ne sont pas ciblés.

Le processus, son démarrage, UID, fenêtre et couche buffer sont identifiés avant
la connexion. La redirection ADB reçoit un port neuf ; ses propriétaire et cible
sont vérifiés avant usage et avant retrait. Les redirections préexistantes sont
préservées. La page et le contexte de Banc sont liés à cette preuve native.

Préparation et image initiale précèdent la trace. Après preuve de démarrage et
de propriété de Perfetto : huit ancres navigateur/BOOT encadrent une minute de
rendu. Quatre lectures BOOT utilisent une commande directe en lecture seule,
plafonnée à 250 ms chacune, fermeture du sous-processus comprise. Aucun nouveau
lecteur n’est copié sur le téléphone. Les échantillons et l’image finale sont lus
après fin naturelle et transfert de la trace. Processus, couche et APK sont
vérifiés de nouveau avant l’analyse.

La trace demandée dure 70 secondes : tampon de 8 Mio, deux sources, dossier et
nom à nonce neuf, fichier reçu limité à 16 Mio. Le dossier/fichier téléphone et
les reçus PC restent conservés ; aucune suppression ni signal distant. Une fin
distante non prouvée est marquée comme telle, même si tous les processus locaux
sont fermés. Les données de trace et l’analyse sont privées dans `outputs/`.

Le protocole conserve les limites existantes, notamment démarrage 2 s, preuve
de préparation 5 s, callback 62 s, transfert complet 10 s, lecteur léger 5 ms,
incertitude d’horloge maximale 100 ms et analyse 15 s. Les échéances de phase sont
plafonnées par celle du parent. Un premier refus clôt l’essai ; seules les
fermetures des ressources possédées suivent, sans réessai automatique.

## Validation locale

**25 tests passent**, dont douze scénarios du conducteur : deux succès simulés
(Banc déjà affiché et ouverture nécessaire) et dix refus attendus. Ils couvrent
guidage actif, mauvais APK, cible ambiguë, redirection étrangère, changement de
couche, image finale différente, transfert modifié, BOOT divergent, perte de
trace et incertitude excessive. Les autres tests vérifient le nouvel accord,
ses limites, les quatre lectures maximales, le coût des reçus, les sous-processus
bloqués/annulés et la taille des sorties d’analyse.

Les commandes de contrôle et de transport traversent des processus Node réels.
La WebView, les réponses Android/Perfetto, les horloges d’admission et les lignes
FrameTimeline restent simulées. Le coût de commande du scénario positif est un
paramètre de son horloge virtuelle (10 ms), **pas une durée mesurée sur A53**.
Les reçus conservent séparément les vraies durées des processus locaux.
Le scénario à 65 ms modélisés est refusé par la limite de 100 ms d’incertitude.
Un premier essai local utilisant les coûts réels de lancement Node a également
été refusé sur cette limite ; son résultat est conservé sans correction des données.

La minute réelle Chromium et les vingt contrôles du lot précédent sont réutilisés
par empreinte, sans refaire gratuitement ce rendu. Ce lot n’a aucun nouveau
rendu réel de 60 secondes et aucune capture Android. La capacité de lecture BOOT
à satisfaire l’incertitude sur l’A53 reste à établir ; le pilote devra refuser si
elle ne la respecte pas. Aucun relèvement de seuil n’est proposé.

## Accord et provenance

Le plan composite `reference-banc-owned-trace60-pilot-v1` inclut explicitement
ouverture de Banc, rendu, module temporaire, redirection et écriture de trace.
Le plan de transport subordonné reste `draw:false` : il décrit ce seul transport.
Son accord est dérivé exclusivement d’un accord complet lié à l’empreinte du
nouveau plan ; les anciens accords de lecture/rendu ne sont pas recyclés.
Toutes les fabriques natives sont derrière cette vérification. Aucun fichier
d’autorisation n’est créé par la préparation.

Sources, module injecté et quatre outils sont scellés. L’analyse choisit
l’interpréteur Python par chemin absolu vérifié et relit les octets transférés
avec le processeur de trace déjà fixé. Le champ de révision décrit la base du
checkout du lanceur ; il n’est pas une preuve indépendante de compilation de
l’APK. L’APK attendu est contrôlé séparément par son SHA-256 complet. La précision
physique, l’admission de méthode et les performances restent non qualifiées.

Le premier scellement a refusé une omission de la référence au module chargé
dynamiquement. Ce refus, les scripts précédents et les résultats de tests sont
conservés. Le module est maintenant inclus explicitement et un test supplémentaire
vérifie sa présence dans les sources scellées, avant toute activation native.

Les cinq espaces Git, ROADMAP et six fichiers étrangers sont préservés. Produit
inchangé depuis `246576253c74b5b60306a1b41424551107e232d4`, résultats produit
antérieurs réutilisés et sept défauts historiques de formatage conservés. Commit
local uniquement, sans push. Archive légère de sources/reçus, aucun APK ou pack.

[Manifeste des preuves](experiments/reference-capture-launcher-local-2026-10-26/manifest.json).
Plan et relais : `outputs/progressive-terrain/normal-reference-capture-launcher-local-2026-10-26`.
Prochaine étape : accord pour ce premier pilote de référence ; comparer ensuite
le candidat seulement si l’acquisition réelle est recevable.
