# Collecteur raccordé au flux d'horloges : validation locale

État vérifié le 22 octobre 2026, base `4437732f`.

Le collecteur asynchrone accepte les réponses du lecteur persistant et construit
des ancres avant/après une fenêtre sur **une seule horloge hôte Python**.
**23 tests locaux passent**, dont un flux JVM réel. Aucun ADB, CDP ou téléphone
n'est utilisé dans ce lot. Le navigateur et la fenêtre de l'essai d'intégration
sont synthétiques ; aucun rendu n'est effectué.

## Deux incompatibilités traitées explicitement

L'ancien collecteur du 16 octobre attend `/proc/uptime` au centième de seconde.
L'alignement Banc/60 s conserve ce format pour ses ancres BOOTTIME. Le nouveau
lecteur fournit des entiers nanosecondes pour BOOTTIME et MONOTONIC. Les arrondir
pour fabriquer un ancien texte d'uptime masquerait le changement de contrat.

Les lecteurs navigateur existants encadrent leurs appels avec une horloge Node,
tandis que le lecteur persistant utilise Python. Leurs nombres hôtes ne peuvent
pas être simplement mélangés sous un identifiant commun. Le nouveau collecteur
encadre donc lui-même les deux callbacks avec le même objet `HostClock`, fondé
sur `time.monotonic_ns`, et construit les bornes hôtes de la fenêtre observée.

Les éventuels reçus Node restent dans `transportReceipt`, conservés et exclus
du calcul. Un reçu hôte étranger placé à plat, ou des marqueurs hôtes étrangers
dans la valeur de la fenêtre, sont refusés. Ce wrapper ne met pas en œuvre le
transport IPC/CDP du callback navigateur : ce raccordement reste la prochaine
préparation locale.

## Collecte et domaines

Le lecteur persistant doit déjà être ouvert. Le collecteur lie son boot, son
nonce et son PID déclaré au document navigateur attendu : epoch, frame, loader
et contexte. L'ordre est imposé : quatre ancres avant, callback de fenêtre,
quatre ancres après. Chaque phase alterne navigateur/natif/navigateur/natif.
Quatre demandes natives donnent huit triplets au total.

Un seul instant du premier triplet sert d'ancre par réponse ; le second triplet
et la réponse complète sont conservés comme données brutes. Ils ne sont pas
comptés comme des observations indépendantes supplémentaires. Une ancre garde
sa vraie enveloppe hôte ; les copies protègent les preuves contre les modifications
du callback de conservation. Le coût de conservation est inclus dans les 250 ms.

Le domaine est déclaré : par défaut MONOTONIC, ou BOOTTIME explicite. Pour la
future lecture des présentations, le chemin MONOTONIC évite de présenter un
alignement BOOTTIME comme s'il appartenait au même domaine. Cela ne qualifie
pas encore la relation physique avec SurfaceFlinger Samsung. Le helper séparé
de conversion BOOTTIME/MONOTONIC reste intact et conditionnel ; aucune ancienne
valeur ni ancienne décision n'est convertie dans ce lot.

Les phases consommées ou hors ordre, changements d'identité, horloges reculant,
délais dépassés et appels concurrents refusent la collecte. Après un refus
concurrent, la lecture déjà engagée peut revenir, mais aucun callback suivant
n'est lancé. Les débuts et fins connus restent dans les preuves partielles ;
une fin inconnue n'est pas remplacée par une durée nulle. Le collecteur ne tue
pas de processus qu'il ne possède pas : le conducteur conserve la responsabilité
de fermeture du flux.

## Calcul conditionnel distinct

Une copie prospective de l'alignement est créée sous le contrat
`bench-clock60-native-ns-v1`. Elle reçoit des ancres `native` avec identités et
domaine, et exige une précision native déclarée en plus de la précision navigateur
et de la dérive maximale. Aucun défaut de précision de 1 ns n'est injecté.
Le helper historique et son refus de ce nouveau schéma sont conservés par empreinte.

Les autres plafonds sont conservés : fenêtre nominale au plus 60 s, 8 à 16 ancres,
250 ms par lecture, couverture des ancres au plus 70 s, incertitude maximale
100 ms, précision déclarée au plus 10 ms et dérive au plus 1 000 ppm. Une hypothèse
déclarée peut être refusée si l'incertitude correspondante consomme le budget.

Les sorties sont des fenêtres intérieure/extérieure sous hypothèses. Le calcul
local ne qualifie pas les bornes physiques. La sortie `nativeAdmission` reste
explicitement refusée faute de preuve des domaines, précisions, dérive et liaison
navigateur native. Aucun simple booléen fourni par le callback ne l'active.

## Vérifications

Les 23 tests couvrent la chaîne à huit ancres, le modèle synthétique 60 s, les
domaines explicites, l'absence de précision, les identités et budgets invalides,
les refus de mélange Node/Python, les copies, le coût de conservation, le recul
d'horloge et l'arrêt après refus concurrent. Un PID booléen ne passe pas comme
une identité entière. Un oracle distinct décale sept jeux d'instants connus et
vérifie l'inclusion de la vraie fenêtre synthétique dans les bornes calculées.
Un décalage hôte supérieur à la précision entière JavaScript conserve le résultat.

L'intégration utilise un vrai processus JVM, le cœur compilé du lecteur et le
client de tuyaux déjà validés. Elle effectue quatre demandes de deux triplets,
avec huit ancres Python et un arrêt acquitté à 0. Les classes compilées reprises
sont vérifiées contre leurs empreintes archivées. Le modèle JVM d'horloge, le
PID déclaré 1234, le navigateur et les marqueurs de rendu sont synthétiques.
La courte attente n'est pas un dessin ou une mesure de fluidité. Ses hypothèses
de précision/dérive sont conservées comme hypothèses, pas comme mesures Android.

Un exemple autonome de 60 s purement virtuelles est archivé ; il n'attend pas
60 s et ne rejoue aucun relevé A53. Les anciennes campagnes et les performances
3,1074/2,3119 ms du pilote A53 ne sont pas réinterprétées.

## Suite et limites

Préparer le callback navigateur réel vers l'adaptateur CDP existant, avec transport
persistant, identités liées, enveloppe Python et conservation séparée des reçus
Node. Le conducteur devra rester borné et fermer ses propres processus après
refus. Cette étape n'est pas encore exécutée ou validée sur A53.

Ensuite seulement, traiter les preuves physiques et l'encadrement d'une vraie
fenêtre, la continuité/coût et la calibration avant comparaison. Aucune nouvelle
mesure native, fenêtre longue, mémoire PSS, FPS ou gain candidat n'est admis.
Three.js reste retenu. Aucun nouvel accord téléphone n'est demandé ici.

Sources produit et dépendances inchangées ; contrôles produit antérieurs réutilisés,
sept écarts de formatage historiques persistants. Les cinq espaces et travaux
étrangers sont contrôlés avant commit local ; aucun push.

Preuves : `outputs/progressive-terrain/normal-clock-stream-anchors-local-2026-10-22/`.
Archive compacte : `experiments/clock-stream-anchors-local-2026-10-22/manifest.json`.
