# Normales — collecteur Android préparé en local, 21 octobre 2026

Le collecteur est raccordé au pilote de méthode : identité de la référence,
origine/cache avant et après, pixels exacts, deux fenêtres de 60/120 dessins et
délai global partagé. **20 tests et cinq scénarios Chromium/CDP passent. Aucun
accès A53, installation ou nouveau résultat de vitesse Android dans ce lot.**

Base : `72f11708806a9d033ca89181b02798278b9078c2`. Le collecteur réutilise
les observateurs validés dans la préparation précédente, sans changer les
sources produit, les APK ou leurs caches. Three.js reste retenu.

## Contrat prêt à proposer

Un seul pilote de méthode, sur la référence déjà installée de **SunTrail Banc**,
package `com.suntrail.threejs.benchmark`, A53 `R5CT309CGAV`. Le programme refuse
avant les mesures si le modèle/SDK/utilisateur, le déverrouillage, l'application
au premier plan, son APK ou son PID ne correspondent pas, ou si un service de
guidage/enregistrement est signalé. Il ne démarre ni ne rouvre l'application.
Le niveau et la température de batterie sont enregistrés ; aucun classement
entre variantes ni stabilisation thermique n'est revendiqué.

L'APK attendu est la référence corrigée de SHA-256
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
Ce choix vient de la dernière séquence native validée, pas d'une nouvelle
lecture du téléphone. Sa présence actuelle reste à vérifier.

Le collecteur ouvre sa propre connexion de débogage, sélectionne exactement
`https://localhost/app.html?mode=test` et n'importe que le module d'état déjà
chargé. Il vérifie le profil, les quatre tuiles, les formats de normales RGBA,
les ressources graphiques et l'absence de fenêtre de mesure antérieure.
Le lecteur d'origine déjà qualifié est repris avec ses octets et ses épingles.
L'empreinte des caches doit être celle admise lors du dernier contrôle A53.

Le pilote vérifie une première image, dessine 60 images de préparation,
revérifie l'image, mesure 120 dessins et revérifie l'image. Il conserve les
durées synchrones de soumission et leur cadence JavaScript, pas des
présentations écran ou un temps GPU. Les trois images doivent correspondre
exactement à la référence native ; le budget actif de capture et celui de
l'instantané d'état restent chacun à 5 ms. Le contrôle final compare aussi
caches, propriétaires de ressources, chargements et compteurs graphiques.

Le délai hôte de **60 secondes** commence avant la première commande appareil.
Il inclut préparation, connexion, lecture distante, transfert, validation et
fermeture de la seule redirection détenue par le collecteur. Trois secondes
sont réservées à cette fermeture ; le budget distant vient du temps restant,
sans remise à zéro. Chaque opération distante exige encore dix secondes de
marge avant de commencer. L'échec d'une garde interrompt la séquence, sans
recherche d'une observation plus favorable ni lecture de postcontrôle après
un refus. Les seuls travaux de nettoyage propres au contrôle restent permis.

Un délai expiré ou un état distant refusé rend le banc inutilisable pour une
suite automatique. Une création de redirection non confirmée ne donne pas
le droit d'en supprimer une inconnue ; une ambiguïté ou un échec de nettoyage
est conservé comme échec global. Aucun arrêt ou redémarrage automatique du
téléphone/de l'application ne sert de récupération.

Le lanceur exige une autorisation humaine future liée au SHA-256 du plan
scellé et à un identifiant de tentative neuf. Aucun fichier d'autorisation
n'est créé dans ce lot. Il n'a ni commande d'installation, ni effacement,
changement de réglage, lancement ou rechargement. Les écritures persistantes
de fichiers utilisateur ne sont pas ciblées ; les fenêtres et tampons de
mesure modifient temporairement l'état d'exécution du banc.

## Preuves locales

- 20 tests : arrêt au premier refus, absence de postcontrôle après erreur,
  budget commun, annulation d'une requête bloquée, sélection unique du bon
  contexte, contenu de réponse invalide, nettoyage et parseur des identités
  Android. Toutes les commandes ADB sont simulées.
- Cinq scénarios avec vrai WebGL et vrai transport HTTP/WebSocket CDP local :
  succès complet, cache altéré, image attendue incorrecte, Android exigé dans
  Chromium Web et fenêtre de mesure déjà présente. Un seul appel distant par
  scénario ; les quatre refus n'ouvrent aucune nouvelle fenêtre de dessin.
  Le marqueur du cache altéré est conservé. Aucun accès réseau externe.
- Le succès local réalise trois contrôles exacts et les fenêtres de 60/120
  dessins, avec méthodes originales restaurées et état final cohérent.
  Les opérations de disponibilité et de redirection ADB restent simulées :
  ce succès ne qualifie pas Android WebView ou la connexion ADB réelle.

Les scripts sont vérifiés séparément ; les octets exécutés et les preuves de
formatage sans changement sémantique sont conservés. Les 2 015 tests produit
et les contrôles de types/lint antérieurs sont réutilisés après contrôle des
empreintes inchangées. Les sept défauts de formatage préexistants restent
ouverts ; aucun nouveau succès global de `npm run check` n'est annoncé.

## Décision et prochaine étape

La préparation permet de proposer le pilote sur la seule référence A53,
sans installation. Il doit vérifier la méthode native avant une comparaison
alternée référence/candidat. Un succès ne prouvera ni un gain de fluidité du
candidat, ni une économie réelle de mémoire totale, ni la vitesse de la carte
en mouvement. Les campagnes de sauvegarde/restauration antérieures restent
closes et ne sont pas rejouées.

Preuves : `outputs/progressive-terrain/normal-isolated-bench-collector-local-2026-10-21/`.
Archive : `experiments/isolated-bench-collector-local-2026-10-21/manifest.json`.
