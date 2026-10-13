# Cache — diagnostic ciblé préparé localement, 13 octobre 2026

**Le lanceur d'un diagnostic unique de la référence en 2D est préparé et validé
en local. Il conserve les nouveaux compteurs d'échec, arrête sur garde et restaure
l'entrant. Aucun APK construit ou installé, aucun téléphone contacté dans ce lot.**

Base Git `82cbacad2f56a47a11d205dc9afa670824f9cb68`. Le [dernier pilote A53](NORMALES_TEMOINS_COMPACTS_PILOTE_A53_2026-10-13.md)
est clos/restauré après 6,2 ms en première capture 2D, dont 5,2 ms dans le cache.
L'[analyse locale](NORMALES_CACHE_CAPTURE_DIAGNOSTIC_LOCAL_2026-10-13.md) ne retient
pas la piste de recherches Map pour un nouvel APK ; elle prépare uniquement des
tailles de cache/actives/fading dans l'erreur, après dépassement.

## Périmètre du prochain diagnostic

Un seul APK de référence Diagnostic, une seule collecte 2D. Sauvegardes actuelles
avant installation ; baseline et ouverture historiques conservées. Travaux privés
calmes puis trois observations complètes stables sur au moins une seconde, avec
cache/LRU/alias/profil contrôlés. Les observations supplémentaires de stabilisation
autorisées par le collecteur original restent possibles dans ses limites.

Plafond de capture brute synchrone **5 ms**, délai partagé lecture/attente/tri
**60 s**, transport **4 Mio** inchangés. Le délai concerne la collecte, pas la durée
totale de transfert/installation/restauration de l'application. Aucun candidat,
transition 3D, empreinte de contenu, trace ou fenêtre de performance dans ce diagnostic.
Les méthodes 3D/trace héritées de l'adaptateur restent inertes dans ce parcours.

Une capture complète hors budget arrête immédiatement, sans nouvelle tentative
pour faire disparaître l'échec. L'état résident partiel n'est jamais admis ; un
diagnostic 2D terminé ne qualifie ni la méthode complète ni la mémoire/native FPS.

## Conservation des erreurs

Le lecteur conserve l'erreur brute existante et ajoute une interprétation côté PC :
coût total et sept phases, budget, taille du cache, nombres actifs/fading et refus.
La nouvelle erreur du vrai snapshot est testée à travers le vrai adaptateur natif,
avec page/I/O simulées. Son échec produit une seule preuve, `raw:null`, zéro
observation complète admise et aucune capture de remplacement.

L'interprétation est bornée à 4096 caractères de JSON. Elle refuse coûts invalides,
phases manquantes, champs inattendus, compteurs partiels/hors limites (512 cache,
128 actives/fading) et tout marqueur d'admission. Une erreur sans les nouveaux
compteurs est marquée ancienne, sans inventer de taille de cache. Une erreur
illisible ou une défaillance d'écriture reste un échec : rien n'est avalé.

L'erreur réelle du précédent A53 est relue : elle reste ancienne et la taille de
son cache reste inconnue. Les reçus réussis demeurent identiques, avec transfert
et canonicalisation hôte distincts. Aucun coût de transfert natif nouvellement qualifié.

## Restauration et admission de lancement

Nettoyages indépendants de l'horloge, caméra, connexion et trace éventuelle, puis
restauration après toute installation partielle ou erreur de capture. Le lanceur
exige les six vérifications : APK/UID/versions, fichiers des réglages, fichiers
des données sauvegardés, redirections, cinq espaces Git et Diagnostic arrêté.
Sans sauvegardes admises, aucun lancement/installation et vérification de
préservation seulement. Un échec d'archivage ne peut pas empêcher la restauration.

Nouveau flag `--authorized-cache-counts-reference-2d` et dossier `pilot/run-1`
inexistant. Le flag seul ne constitue pas une autorisation humaine. Une future
`qualification-native.json`, absente dans ce lot, devra lier exactement la revue
du lanceur, le SHA de l'observateur qualifié et un APK signé de référence seul.
Signature/certificat, alignement, contenus web/natifs, pack, compilation du message,
boot minifié et sources d'overlays doivent être contrôlés avant tout effet appareil.
Anciens APK/contrats et campagnes à deux variantes sont refusés par ce lancement.

Le lanceur vérifie ses sources et le SHA de l'APK avant création des preuves ou
chargement de l'adaptateur natif. Préflight exige la même qualification avant
guard/sauvegarde. **L'exécution native est donc désactivée dans l'état présent.**
Aucune autorisation d'installation revendiquée pour un APK futur.

## Validation locale

**48 tests Node passent** : parcours ciblé, refus d'autorisation ancienne, états
complets/partiels, erreur du vrai snapshot et conservation dans le vrai adaptateur,
ancien message A53, données malformées, erreurs multiples, sauvegarde, nettoyage,
restauration incomplète, écriture de preuve et contrat du futur APK. Tous les accès
page/appareil sont simulés ; le test CLI emploie un ancien flag refusé avant effet.

Sources des trois lots précédents relues après leurs empreintes : observateur,
contenu compact et adaptateur/qualification des anciens APK. Les validations
TypeScript/modules/navigateur de l'observateur inchangé sont réutilisées, sans
nouvelle déclaration de contrôle global produit vert. Formatage sémantiquement
identique, syntaxe JavaScript et ESLint du lot passent.

Cinq espaces Git, index et sept fichiers étrangers préservés ; `src/`/Android
inchangés, aucun pack, APK, worktree ou sauvegarde privée ajouté. Preuves publiques
compressées, aucun push/publication, ancienne campagne non relancée.

## Suite concrète

Préparer et vérifier **un seul APK de référence** contenant le complément d'erreur,
puis son lien avec ce lanceur. Aucune reconstruction du candidat Map/RG ni paire
de performances pour ce diagnostic. Installation uniquement après autorisation
distincte et état A53 vérifié. L'objectif reste de connaître la taille du cache
lors d'un éventuel dépassement ; la cause de la lenteur A53 reste ouverte.

[Revue](experiments/normal-cache-diagnostic-pilot-local-2026-10-13/review.json.gz),
[protocole](experiments/normal-cache-diagnostic-pilot-local-2026-10-13/PROTOCOL.md),
[relais](experiments/normal-cache-diagnostic-pilot-local-2026-10-13/HANDOFF.md).
