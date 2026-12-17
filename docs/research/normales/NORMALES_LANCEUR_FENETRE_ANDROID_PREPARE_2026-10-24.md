# Normales — lanceur Android de la fenêtre préparé localement

État vérifié le 24 octobre 2026, après `ba6e2ef876bbcf7769d25b27880d95abe16c0365`.
Lanceur assemblé et testé localement ; aucun essai téléphone dans ce lot.
Three.js reste retenu ; aucun nouveau gain du candidat normales n'est établi.

## Résultat local

**31 tests passent**. Deux scénarios utilisent un vrai Chromium et un vrai
WebSocket CDP, avec toutes les commandes Android simulées : une fenêtre complète
de 60 secondes, puis une annulation contrôlée pendant une autre fenêtre.

| Contrôle                           | Fenêtre complète      | Annulation contrôlée              |
| ---------------------------------- | --------------------- | --------------------------------- |
| Durée du lanceur, nettoyage inclus | 60 122,0363 ms        | 439,2646 ms                       |
| Appels de rendu retournés          | 3 601                 | Résultat refusé, aucun gain admis |
| Relevés d'horloge réussis          | 8                     | 4 avant interruption              |
| Module de mesure retiré            | Oui                   | Oui                               |
| Fermeture WebSocket confirmée      | Oui                   | Oui                               |
| Retrait du forwarding              | Vérifié en simulation | Vérifié en simulation             |
| Forwarding tiers préservé          | Oui, en simulation    | Oui, en simulation                |

Les images locales avant/après la fenêtre complète sont identiques à
`876cd0103fe0cc27b57e2989661abdb8b0108b788bb8244e89d439a3fe8f6912`.
Le test utilise explicitement cette empreinte locale à la place de l'empreinte
native attendue. APK, PID, boot et indicateurs Android sont simulés ; leur
vérification native et la fermeture d'un vrai forwarding ADB restent à éprouver.

Le premier journal unitaire conserve un refus : l'ancien mock de lecture renvoyait
un résultat incomplet, rejeté par le nouveau contrôle. Le mock a été corrigé pour
fournir la preuve d'horloge attendue ; le contrôle n'a pas été assoupli.

## Nouveau plan natif distinct

Le plan cible uniquement la référence déjà qualifiée de **SunTrail Banc**,
`com.suntrail.threejs.benchmark`, sur l'A53 `R5CT309CGAV` : APK SHA-256
`7bb2dd5c8ff22a3bd31aa368b7ae36d7ae4054a21427e390c23c7699fb009dde`.
L'empreinte d'image native attendue reste
`fab6ad7267800147153005379b0d5dcf21f4cbf96de943c9d88e99c7957a4427`.
Aucune installation ne compense automatiquement une identité différente.

Le budget global est de **150 secondes**, dont **5 secondes réservées au
nettoyage**, pour un seul essai. Le précontrôle vérifie appareil, SDK, utilisateur,
éveil/déverrouillage, absence des services de guidage/REC, batterie et identité
APK/PID/premier plan. Le boot est lu avant/après. La redirection choisie par ADB
doit être nouvelle et appartenir au PID vérifié ; une propriété incertaine
interdit sa suppression. Les redirections tierces ne sont pas retirées.

La connexion et la collecte disposent de 113 secondes maximum ; une annulation
est demandée à 111 secondes pour laisser la fermeture se terminer. La collecte
intérieure conserve son contrat de 110 secondes. Chaque phase exige son budget
complet disponible. Après la fenêtre et la fermeture du socket, l'identité native
et le boot sont comparés, puis le forwarding possédé est contrôlé, retiré et son
absence vérifiée. Un échec invalide le résultat et aucun réessai n'est automatique.

Le nouveau socket reste limité à la source scellée du module de mesure, à
l'époque, à l'origine temporelle et au contexte déjà liés par la lecture fixe.
Après un refus, seule l'expression exacte de nettoyage reste admise. Une réponse
tardive à une requête abandonnée ne peut pas acquitter une autre requête ni
invalider l'acquittement du nettoyage. Les limites de taille, nombre, horloge,
messages et fermeture sont testées. L'ancien socket de lecture reste inchangé.

L'essai introduit un petit module temporaire dans le document de Banc, contrôle
l'image hors fenêtre et soumet des dessins pendant 60 secondes. Il ne crée aucun
fichier téléphone, ne change aucun réglage, n'installe aucun APK, ne lance/recharge
aucune application et ne réinitialise aucune donnée. SunTrail production,
Diagnostic et Progressive ne sont pas ciblés. Le téléphone devra déjà afficher
SunTrail Banc sur « Terrain de test prêt ».

## Autorisation et intégrité

Le lanceur natif refuse de démarrer sans autorisation explicite associée au SHA-256
du plan. L'ancien accord pour quatre lectures ne valide pas ce contrat avec dessin
et injection temporaire. Un dossier d'essai neuf consomme l'autorisation même
en cas de refus. Le garde CLI sans autorisation est testé et aucun dossier natif
`runs/` n'existe dans cette préparation.

Plan final :
`e66392f1fad727b96a2faf132ac358bc099d719b16c83fc94e5767d7ab8d1b4f`.
La revue du graphe d'import a ajouté l'empreinte d'une dépendance indirecte du
précontrôle ; aucun code d'exécution n'a changé. Le plan initial des essais locaux
et son empreinte sont conservés séparément. Toutes les sources d'exécution du plan
final sont couvertes et inchangées par rapport aux essais.

## Limites et suite

Suivi du même jour : après un premier arrêt sur PID et une nouvelle demande
humaine, le pilote A53 réussit sa fenêtre de 60 secondes, ses huit lectures et
son nettoyage. Voir le
[rapport natif et ses limites](NORMALES_FENETRE_ANDROID_A53_2026-10-24.md).
Le présent rapport conserve la préparation locale et son plan inchangé.

À la clôture de cette préparation, l'étape suivante était l'accord puis
**un essai natif de méthode sur la référence**.
Ce n'est pas encore une comparaison référence/candidat. Aucun gain A53, FPS présenté,
temps GPU, précision physique, alignement JS/compositeur ou calibration n'est
qualifié. Les horloges Android et les frames présentées restent à raccorder après
validation de cette méthode native. Les preuves natives anciennes sont conservées.

Les résultats produit des 2 015 tests dans 172 fichiers sont réutilisés par identité
de `src`, Android et des dépendances projet depuis
`246576253c74b5b60306a1b41424551107e232d4`. Aucun check produit global vert n'est
inventé : sept défauts historiques de formatage restent ouverts. Formatage/ESLint
ciblés passent ; les cinq espaces Git et modifications étrangères sont préservés.
Aucun APK/pack copié, push ou publication.

Sources, tests, refus initiaux, plan, journaux et relais :
[archive compacte](experiments/native-window-launcher-local-2026-10-24/manifest.json).
Préparation locale :
`outputs/progressive-terrain/normal-native-window-launcher-local-2026-10-24`.
