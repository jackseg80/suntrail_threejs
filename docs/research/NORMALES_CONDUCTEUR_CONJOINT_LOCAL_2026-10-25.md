# Conducteur conjoint : validation locale — 25 octobre 2026

Le conducteur assemble maintenant fenêtre de rendu, ancres du document, lecteur d’horloges et collecte concurrente des présentations. L’essai Chromium/JVM réel de 60 secondes passe. Les présentations, les identités natives et les valeurs d’horloge Android restent simulées. Aucun téléphone n’a été utilisé et aucun gain candidat n’est admis ; Three.js reste retenu.

## Preuves acquises

- 46 tests passent : 38 Node et 8 Python. Les 17 tests du collecteur sont rejoués sur sa nouvelle copie. Les contrôles couvrent identité divergente avant/durant le rendu, annulation, panne du lecteur, échec du stockage des preuves, commande bloquée et fermeture non confirmée.
- Chromium local et WebSocket réels, lecteur JVM et ses pipes réels : fenêtre de 60 000 ms, 3 602 appels de rendu, 8 lectures du document, 4 paquets natifs simulés / 12 ancres distinctes, 230 lectures de présentation simulées.
- Le premier relevé précède la fenêtre ; le dernier commence après la réponse de fin. La collecte termine avant le téléchargement des échantillons. Le lecteur reçoit son arrêt, son processus local termine ; le module est retiré, la session CDP détachée et navigateur/contexte possédés fermés. Aucun processus de téléphone n’est arrêté.
- L’analyse utilise le modèle d’horloges antérieur inchangé. La couverture conditionnelle est complète et progressive : 7 197 à 7 203 instants simulés dans les bornes calculées. Aucun FPS n’est publié.

L’historique de cette fixture est construit sur une relation d’horloge modélisée à partir d’une ancre. Il sert à vérifier le câblage logiciel ; sa concordance ne constitue aucune preuve d’indépendance physique. Le lecteur JVM fournit des valeurs de modèle et n’appelle aucune API Android.

## Transport et arrêts

`SurfaceTransport` n’exécute rien à l’import ou à la construction. Il exige des fonctions explicitement injectées pour rafraîchir l’identité et exécuter une commande. Son unique forme de commande est une lecture `dumpsys SurfaceFlinger --latency` de la couche explicitement fournie, avec caractères autorisés et citation shell. Aucun install, launch, reset ou latency-clear.

Chaque lecture exige un contrôle d’identité frais avant et après, avec références de preuves process/window/layer/document et sortie bornée à 16 Kio. Le budget total de la lecture reste 250 ms. Une réponse sans confirmation de fin du processus local est refusée. Le transport ferme ses propres appels et refuse de confirmer sa fermeture si une fonction injectée reste bloquée. La fin d’un processus ADB local ne prouve pas la fin d’une commande distante : `remoteTerminationProven` reste faux.

Le conducteur vérifie le même objet d’horloge Node, le document et l’attachement. Une panne du lecteur ou de la collecte déclenche une seule demande d’arrêt du document. Les ressources déjà ouvertes sont fermées à la sortie et les refus sont conservés. Les contrôles de couverture, de chevauchement FIFO et de budget précédents restent présents.

Les références et identités produites par l’inspecteur sont déclaratives dans ce lot ; aucun inspecteur natif indépendant ni lanceur ADB complet n’est livré. Le support de provenance `native-readonly-response` ne qualifie pas les horloges, l’exhaustivité ou le contenu WebGL. L’analyse du présent essai refuse une substitution de provenance native à sa fixture synthétique.

## Refus conservés et qualité

Les deux démarrages locaux initiaux ont refusé une fixture contenant trop peu d’entrées avant la première lecture. Leur lecteur, module et navigateur ont été fermés. Le modèle fournit désormais l’historique préexistant nécessaire ; le seuil de 127 lignes n’a pas été relâché. Les résultats et versions exécutées initiaux sont conservés.

Une vérification de copie a ensuite refusé uniquement les fins de ligne CRLF/LF ; l’égalité des adaptations reste contrôlée après normalisation de ces fins de ligne. Formatage et ESLint des scripts passent. Les adaptations du collecteur et de l’analyse d’historique sont limitées à la provenance explicite et à son indicateur d’accès au téléphone ; les calculs et refus sont conservés.

Les sources produit sont inchangées depuis `246576253c74b5b60306a1b41424551107e232d4`. Les 2 015 tests produit / 172 fichiers précédents sont réutilisés par identité des sources. Sept défauts historiques de formatage restent ouverts : pas de contrôle produit globalement vert revendiqué.

## Conservation et prochaine action

Sources et reçus : `outputs/progressive-terrain/normal-joint-conductor-local-2026-10-25`. Archive compressée : `docs/research/experiments/joint-conductor-local-2026-10-25`. Les cinq espaces Git et les modifications étrangères sont vérifiés à la clôture ; aucune copie d’APK/pack et aucun push.

La prochaine préparation locale porte sur l’inspecteur de propriété natif et le lanceur complet : précontrôles, flux de lecture d’horloges, transport de surface, arrêt distant vérifiable et manifeste distinct. Le plan natif ancien reste inchangé avec `nativeStreamReader:false`. Il ne doit pas être élargi ; les accords des essais clos ne sont pas réutilisés. Le pilote A53 viendra après cette préparation et un accord portant sur ce nouveau dispositif.

Les admissions native, identité physique, domaine d’horloge, indépendance, couverture physique, contenu WebGL, calibration et performance restent toutes fermées. L’essai A53 antérieur de 7 184 dessins demeure une preuve JS distincte.
