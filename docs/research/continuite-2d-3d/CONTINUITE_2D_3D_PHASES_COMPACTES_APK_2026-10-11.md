# Continuité 2D→3D — paire Diagnostic avec phases compactes

Qualification locale du 11 octobre 2026. Aucun téléphone consulté ou modifié pour ce lot.

Les deux APK sont prêts pour un nouvel essai ciblé. Ils exposent la même API compacte
`suntrailTileDiagnostics.phaseSummary(ids)` ; la référence conserve les améliorations
caméra et zoom 2D acceptées, tandis que le candidat ajoute seulement le prototype
isolé de continuité 2D→3D. Aucun changement du moteur de production ni adoption
du candidat à ce stade.

## Résultat et limites

Le contrôle compact évite de copier tout l'historique, les ressources et les
statistiques de cache pendant l'admission. Il lit uniquement les traces demandées,
avec les limites de 128 identifiants et 256 événements par trace. Le module utilise
le véritable cache de SunTrail ; le double de test du laboratoire est exclu des APK.
L'historique complet et le fonctionnement du chargement restent inchangés.

Cela prépare une mesure moins intrusive. Cela ne prouve pas encore un affichage
plus fluide, un coût inférieur à 5 ms sur l'A53, un gain de mémoire, ni une supériorité
de la continuité proposée. La référence reste retenue. Les essais A53 précédents
sont clos et leurs preuves sont préservées : le dernier contrôle a dépassé le
budget à 5,6 ms avant tout passage en 3D.

## Preuves locales

| Contrôle | Référence | Candidat |
| --- | ---: | ---: |
| Tests de régression TypeScript | 2 026 | 2 045 |
| Tests Android | 10 | 10 |
| Tests de l'assemblage du pack | 4 | 4 |
| Tests Chromium sur les fichiers construits | 7 | 7 |

Les sept tests Chromium comprennent les six parcours smoke habituels et un
contrôle de l'API réellement construite : mêmes phases que l'historique complet,
copie indépendante, historique préservé, refus des identifiants inconnus et des
requêtes trop grandes, désactivation correcte.

Les 27 contrôles du nouveau protocole passent : admission exacte, refus d'un ancien
APK sans API compacte, budget inchangé, absence d'installation sans autorisation,
refus des noms et autorisations des campagnes closes, nettoyage des observateurs.

Compilation web, budget du bundle, contrôle des assets Capacitor, assemblage,
lint Android, signature et alignement passent. La vérification indépendante
confirme le même certificat, le même DEX/code natif, les mêmes workers et le même
pack canonique stocké sans compression. Les fichiers web inclus dans les APK
correspondent exactement aux fichiers construits. La seule différence de source
fonctionnelle entre les variantes est `src/modules/terrain.ts`, accompagnée des
19 tests du prototype de continuité.

`npm run check` n'est pas globalement vert : il termine sur les sept défauts de
formatage historiques inchangés. TypeScript passe avant cet arrêt ; formatage et
lint des quatre fichiers de l'instrumentation passent. Ces défauts historiques
ne sont pas corrigés dans ce lot.

Le premier passage de régression de la référence a reçu par erreur les variables
du pack Diagnostic : 2 013 tests passaient et 13 échouaient. La préparation sépare
désormais environnement de test habituel et environnement du build Diagnostic.
Le passage complet corrigé est vert ; le rapport initial est conservé, jamais
remplacé. Deux corrections du vérificateur local ont aussi été nécessaires :
respecter la séparation des chunks Vite et lire explicitement les rapports UTF-8.
Elles n'ont pas modifié les sources ou les APK construits.

## Artifacts

Racine locale : `outputs/progressive-terrain/loading-phase-summary-android-prepared-2026-10-11/`.

| APK | Taille | SHA-256 |
| --- | ---: | --- |
| `reference/suntrail-phase-reference-diagnostic.apk` | 633 913 804 octets | `fb553018774465e715407879ac892ad2989abfb961a566a121599ad7a8ff2b44` |
| `candidate/suntrail-phase-candidate-diagnostic.apk` | 633 913 804 octets | `a5b342849c57172947610918fb110d634fe9f3956466406478edce77875c09fa` |

Le pack de 620 200 343 octets est ajouté une fois à chaque APK final depuis le fichier
canonique, sans copie dans les sources, les distributions web ou les assets Gradle.
Après vérification indépendante, les quatre APK temporaires non signés/alignés
de ce lot ont été supprimés : 2 535 401 531 octets récupérés. Les APK finaux,
les restaurateurs précédents, les données utilisateur et les caches sont préservés.

Les scripts, résultats synthétiques, empreintes et sources pertinentes sont archivés
dans `docs/research/experiments/phase-summary-apks-2026-10-11/`. Les gros rapports
bruts, APK et sources de construction restent locaux dans `outputs/` ; leurs
empreintes figurent dans la qualification. Les scripts archivés sont des preuves
de préparation, à replacer dans leur racine locale avant toute reproduction.

## Prochaine étape soumise à autorisation distincte

Une nouvelle campagne `native-v1-phase-summary`, deux passages naturels de
30 secondes : référence puis candidat. Départ partiellement chargé en 2D,
images opaques présentes et préparation encore active. Le candidat ne démarre
que si phases, grille, profil et position de caméra correspondent exactement.
Budget de 5 ms, attente maximale de 20 secondes et cadence de 100 ms conservés.
Arrêt immédiat si l'API manque, une trace disparaît, un contrôle dépasse le budget,
l'occasion est manquée ou les départs diffèrent. Aucun nouvel essai automatique,
retard artificiel, préchauffage, purge ou substitution par un passage à chaud.

Captures et mémoire avec horaires encadrés ; aucun résultat FPS, pic mémoire,
énergie ou couverture réelle d'affichage ne sera déduit de ces seules mesures.
Restauration de l'APK Diagnostic entrant exact et des réglages bruts, vérifiée sur
deux redémarrages. Empreintes, UID et première installation de production et
Progressive, redirections, luminosité et cinq espaces Git contrôlés ; Diagnostic
arrêté à la fin. Si l'APK entrant n'a pas de restaurateur exact connu, arrêt avant
toute installation.

La qualification locale n'autorise aucune installation. Le propriétaire doit
autoriser ce nouvel essai et laisser l'A53 branché et déverrouillé. Aucun push,
publication ou promotion du candidat n'est inclus.
