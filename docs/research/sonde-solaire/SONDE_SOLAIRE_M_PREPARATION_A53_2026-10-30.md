# Sonde solaire M — préparation du complément A53

Le 30 octobre 2026, le protocole initial est rapproché des preuves actuelles et
un **contrôle d'entrée en lecture seule** est préparé et testé localement.
Ce contrôle doit identifier l'application réellement installée et la source
possible de son APK de restauration. **La campagne complète n'est pas encore
exécutable. Aucun accès au téléphone n'a eu lieu dans ce lot.**

## Protocole conservé

La spécification historique est `solar-envelope-integration-2026-10-08/PROCHAIN_CONTROLE.md`
sous `outputs/progressive-terrain/`. Son empreinte est figée dans
`qualification-contract.json` ; ses critères ne sont pas réduits.

- Grindelwald, Zurich et Zermatt : cinq paires par scène, soit **quinze paires et
  trente processus par appareil**, dans l'ordre A/M, M/A, A/M, M/A, A/M.
- Trajet prescrit de 60 secondes par processus ; pilotes, gestes et autres
  scénarios séparés. Les conditions chaudes et froides doivent être nommées.
- Mêmes rasters physiques, profil, cadrage, points, date, hauteurs et sorties
  solaires. Une population différente exclut la paire des statistiques.
- Chargement et convergence : couverture visible cible d'au moins 95 %, pas
  seulement un nombre de tuiles chargées. Matterhorn reste le cas de manque
  distinct ; Zermatt ne le remplace pas sous un autre nom.
- Interactions solaires pendant l'usage, gestes réels, hors ligne/redémarrage,
  manque couleur/relief, bord du pack et transitions 2D/3D.
- Cadence avec observateur calibré ; PSS attribué aux bons processus, période
  d'échantillonnage et rétention après cinq cycles. Les soumissions CPU et RAF
  ne deviennent pas des FPS présentés ; une mesure ponctuelle ne prouve pas une
  pointe mémoire. Les méthodes refusées ne sont pas relancées à l'identique.
- Qualification S23 séparée. Énergie seulement si ce bénéfice est revendiqué,
  avec des sessions dédiées sans recharge.

Le contrôle local actuel A/M avec GPU est acquis : terrain identique, trajet
de 60 secondes et résultats solaires exacts. Il ne remplit pas les quinze paires
ni les mesures natives ci-dessus. M reste désactivé par défaut.

## Contrôle d'entrée prêt

`entry-plan.json` lie le contrôle au modèle A53 attendu, à l'empreinte du numéro
de série, aux outils, aux sources et aux artefacts déjà vérifiés. Il réutilise
le lecteur borné et le lecteur d'alimentation compact admis ; aucun nouveau
pilote générique de mesure n'est demandé.

Une exécution future, sous accord distinct, est limitée à **90 secondes et 128
commandes**. Elle vérifie l'utilisateur Android principal, le réveil et le
déverrouillage, l'état thermique normal, l'absence de service de guidage/REC,
les APK/versions/identités de tous les paquets SunTrail présents et les
redirections existantes. Deux relevés doivent être exacts, sans redémarrage ni
changement d'identité pendant les lectures. Le contrôle s'arrête au premier
échec ; aucun réessai automatique.

Il ne lance aucune application, n'installe rien, ne lit ni ne change les
préférences, ne copie aucun fichier vers le téléphone et ne crée aucune
redirection ou trace système. Il conserve ses résultats privés sur le PC.
L'accès `run-as` est vérifié par une lecture d'identité uniquement.

L'accord futur doit viser l'empreinte du plan final, l'appareil, un identifiant
d'essai neuf et la lecture seule. Un même message d'accord ne peut pas être
consommé à nouveau sous un autre nom d'essai. Aucun accord natif ancien n'est
repris et aucun fichier d'autorisation réel n'est créé par cette préparation.

## Restauration et étapes encore ouvertes

Le catalogue vérifié comprend l'ancien M encore conservé et les recettes exactes
des deux nouveaux APK. Si l'APK entrant correspond à l'un d'eux, une source de
restauration existe localement ; sinon le contrôle le signale comme **inconnu**.
Cela n'autorise aucune installation : il faudra d'abord sauvegarder et vérifier
l'APK entrant manquant avec le périmètre approprié.

La preuve historique de restauration durable concerne l'APK et la clé des
réglages, avec gel, attente de commit et vérification sur deux redémarrages.
**Elle ne prouve pas une sauvegarde/restauration complète des espaces CE, DE et
externes.** Le contrôle d'entrée actuel ne transforme pas cette preuve limitée
en garantie complète des données. Le futur coordinateur devra annoncer son
périmètre exact et le lier à la version entrante avant toute écriture.

Restent à préparer : le coordinateur d'installation/restauration, l'interaction
solaire pendant l'usage, les mesures de couverture/cadence et l'attribution
mémoire au Diagnostic courant, puis les scénarios fonctionnels complémentaires.
Une fenêtre de gestes manuels restera ouverte jusqu'au retour de l'utilisateur.
Le contrôle d'entrée seul ne met jamais `installationReady` ou `measurementReady`
à vrai et ne démarre aucune série automatiquement.

## Validation locale

Quatorze tests locaux couvrent entre autres les dérives d'identité, un APK entrant
inconnu, les chemins/splits ambigus, le téléphone verrouillé ou en veille, les
services actifs, l'arrêt au premier échec et la liaison/consommation de l'accord.
Ils utilisent des réponses synthétiques, **sans commande appareil**. Le lecteur
borné et son transport compact restent inchangés. Syntaxe et lint des scripts
contrôlés ; sources produit, artefacts signés et cinq espaces Git préservés.

Capsule : `outputs/progressive-terrain/solar-current-native-entry-local-2026-10-30/`.
Contrat, plan final, contrôleur `run-entry.mjs` et tests sont conservés avec les
[preuves compactes](experiments/solar-current-native-entry-local-2026-10-30/manifest.json).
Aucun APK, pack, segment binaire, accord utilisateur réel ou journal privé
appareil n'est ajouté à Git. Aucune publication.

Exécution autorisée ensuite : le [contrôle d'entrée A53](SONDE_SOLAIRE_M_IDENTITE_A53_2026-10-30.md)
réussit en 19 secondes et identifie l'ancien A installé. Son APK exact n'est pas
dans le catalogue de restauration local contrôlé ; aucune installation n'a
donc lieu et sa récupération reste à préparer avant toute mise à jour.
