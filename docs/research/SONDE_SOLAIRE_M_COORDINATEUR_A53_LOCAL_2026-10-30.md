# Sonde solaire M — coordinateur fonctionnel A53 préparé localement

Le 30 octobre 2026, un coordinateur est préparé pour **une paire fonctionnelle
des APK actuels A/M à Grindelwald**, suivie de la restauration de l'ancien A et
des préférences capturées. Aucun accès au téléphone dans ce lot local. Ce
coordinateur n'est pas la campagne complète des quinze paires.

## Déroulement proposé

Une opération distinctement autorisée sera limitée à **quinze minutes**, dont
quatre réservées au nettoyage et à la restauration. Les trois APK signés exacts
— entrant, A et M — seront reconstruits sur le PC avant la première installation.
Le contrôle exige 3 Gio libres sur le PC et 2 Gio sur le téléphone pour les
fichiers temporaires et l'installation Android.

1. Vérifier appareil, absence de guidage/REC, version entrante et identités des
   applications SunTrail présentes. Ouvrir uniquement SunTrail Diagnostic par son intention
   MAIN/LAUNCHER et lier la connexion à son processus, UID et durée de vie.
2. Capturer sur le PC les quinze clés de préférences listées, avec leurs chaînes
   exactes et leurs absences. Le fichier privé est synchronisé sur disque avant
   toute installation. La capture se fait après le démarrage normal de l'ancien A.
3. Installer A, puis M. Pour chacun : même préparation de cinq étapes, file calme
   trois secondes dans le délai initial de 45 secondes, échauffement de 20 secondes,
   puis trajet prescrit de 60 secondes. Vérifier état natif, profil, terrain,
   stabilité et sorties solaires. Les lots solaires restent hors du déplacement.
4. Exiger la correspondance exacte des rasters, poses, profils, hauteurs et
   résultats A/M. Un refus sur A arrête M ; une population différente exclut la
   paire. Aucun réessai automatique de la comparaison.
5. Réinstaller l'ancien A, restituer les préférences, vérifier leur persistance
   sur deux démarrages neufs et contrôler les autres applications/redirections.

Si nécessaire, seul le bit USB de `stay_on_while_plugged_in` est ajouté
temporairement pour éviter la veille pendant l'opération. La valeur d'origine
ou son absence est capturée puis restituée exactement. Une modification
concurrente inattendue n'est pas écrasée. Cette écriture système conditionnelle
doit figurer dans l'accord futur ; elle n'est pas faite pendant cette préparation.

## Préférences et limites de restauration

Les quinze clés couvrent les réglages d'affichage, Pro, clés API, acceptation,
onboarding, indices d'interface, préférence de mouvement et version applicative.
Les valeurs restent privées. Les traces enregistrées, GPX, bases IndexedDB,
espaces CE/DE/externes et caches ne sont pas restaurés par ce mécanisme.
Les lectures normales et les essais peuvent réchauffer les caches.

Le programme ne lance ni guidage ni REC et n'efface aucune donnée d'application.
Ce périmètre est une restitution des préférences sélectionnées, **pas une
sauvegarde complète des données utilisateur**. La sauvegarde exacte de l'APK
entrant reste celle déjà obtenue et vérifiée.

Une installation dont l'issue reste inconnue interdit une nouvelle installation
automatique de restauration. Une indisponibilité ou un refus de restauration
est signalé comme `restorationPending` ; les APK temporaires et la capture des
préférences sont alors conservés. Le résultat global ne peut pas être déclaré
réussi si restauration ou nettoyage manquent. Les connexions possédées et le
réglage de veille font l'objet de leur nettoyage prévu, sans supprimer les
redirections d'autres travaux.

## Contrôle local de persistance

Deux premiers essais sur navigateur local ont refusé la persistance. Ils sont
conservés, avec leur implémentation. Le diagnostic constate qu'une demande
`Page.setWebLifecycleState(frozen)` laisse ici la page visible et le minuteur
d'écriture actif, sans événement de gel observé. Il relève également la
réouverture d'anciens onglets par le navigateur de bureau après arrêt forcé.
Ces observations ne reclassent pas les anciennes preuves natives déjà obtenues.

Le nouveau mécanisme exige un événement **`Debugger.paused`**, vérifie l'origine
du contexte arrêté, écrit par `Debugger.evaluateOnCallFrame`, attend dix secondes
de commit et arrête le processus avant déconnexion. Le banc de bureau utilise
un démarrage froid sans restauration d'anciens onglets, équivalent du scénario
WebView prévu ; il ne modifie pas sa base Local Storage pour obtenir le succès.

Le contrôle réel sur un profil Chromium neuf réussit : trois écritures attestées,
deux redémarrages complets, valeurs exactes et absences conservées, données
enregistrées de fixture non concernées préservées. Les navigateurs, serveurs et
profils de test possédés sont fermés ou retirés après vérification des chemins.
**Cette preuve est locale ; la nouvelle restitution n'est pas encore qualifiée
sur la WebView A53.**

Les 28 tests locaux couvrent les arrêts, l'issue d'installation inconnue, les
différences de terrain, la restitution, le lanceur, les identités et les limites
de la pause/veille. Les tests de simulation ne sont pas une mesure appareil.

## Décision et suite

Le prochain accord pourra viser ce premier contrôle fonctionnel sur l'A53 et
ses mises à jour Diagnostic, sa capture/restitution des préférences et le réglage
de veille temporaire. Les accords précédents d'identité et de copie sont
consommés et ne sont pas repris.

Les **quinze paires / trois scènes**, les interactions solaires pendant l'usage,
gestes réels, hors ligne, couverture visible à 95 %, cadence calibrée, mémoire
attribuée et S23 restent ouverts selon la spécification initiale. Cette paire
ne les remplace pas. Les temps RAF/soumission CPU ne sont pas des FPS présentés.
M reste désactivé par défaut ; aucune installation, publication ou nouvelle
mesure native dans ce lot local.

Capsule : `outputs/progressive-terrain/solar-pair-coordinator-local-2026-10-30/`.
Plan `pair-plan.json`, contrôleur `run-pair.mjs`, acteurs et tests.
Les [preuves compactes](experiments/solar-pair-coordinator-local-2026-10-30/manifest.json)
excluent tout APK, pack, préférence utilisateur réelle et accord natif privé.
Les sources produit, artefacts vérifiés et cinq espaces Git restent préservés.

## Revue finale : chemin d'installation Android

La revue locale suivante relève qu'une mise à jour Android peut déplacer le
fichier APK dans un nouveau dossier `/data/app/`, même avec restauration exacte
du même APK signé et conservation de l'identité applicative. La comparaison
brute des chemins aurait donc pu produire un faux refus final.

Le plan **v2**, dans
`outputs/progressive-terrain/solar-pair-path-fix-local-2026-10-30/`, remplace le
plan local v1 avant toute autorisation ou utilisation native. Il permet uniquement
le changement du chemin de l'APK Diagnostic ; SHA-256, UID, première installation,
version et ensemble des APK restent exigés. Les chemins et identités des autres
applications restent stricts. Le périmètre des mesures et de la restitution ne
change pas. L'ancien plan et ses sources restent intacts.

Six tests supplémentaires passent, dont l'appel au véritable acteur de
restauration après deux preuves de préférences et le refus d'un UID différent.
Les 28 tests et les deux redémarrages de bureau précédents restent valides sur
leurs sources inchangées. Les
[preuves du correctif](experiments/solar-pair-path-fix-local-2026-10-30/manifest.json)
et son relais `REPRISE.md` conservent cette distinction. Aucun nouvel essai A53,
installation ou réglage du téléphone dans cette revue locale.

## Contrôle d'entrée natif suivant

La tentative v2 autorisée s'est ensuite arrêtée avant toute ouverture ou
installation : le lecteur d'espace libre refusait l'alias de montage annoncé
par Android. Veille USB restituée, connexions fermées et copies APK temporaires
PC retirées après vérification. Aucun résultat A/M n'est produit.
Le [compte rendu et correctif v3](SONDE_SOLAIRE_M_CONTROLE_ENTREE_A53_2026-10-30.md)
conservent le refus et préparent la suite, soumise à un nouvel accord.
