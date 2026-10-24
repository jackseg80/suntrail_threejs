# Bilan du plan mÃ©moire et rendu SunTrail â€” 11 octobre 2026

**Three.js reste le moteur. Deux corrections sont intÃ©grÃ©es dans le dÃ©pÃ´t
principal : convergence de la camÃ©ra et maintien de la carte au zoom avant 2D.
Le plan complet nâ€™est pas terminÃ© ; aucun gain gÃ©nÃ©ral de fluiditÃ©, de mÃ©moire
ou dâ€™autonomie nâ€™est qualifiÃ©.** Ce bilan rapproche les preuves existantes du
[plan du 1er octobre](../plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md).
Il ne modifie ni ce plan non suivi, ni ROADMAP.md, ni les variantes expÃ©rimentales.

Mise Ã  jour du 12 octobre : aprÃ¨s autorisation distincte, le nouveau Diagnostic
RG/gardes passe l'admission fonctionnelle A53. Les shaders visibles utilisent les
normales compactes, gestes et restauration passent ; zÃ©ro erreur de suppression
observÃ©e contre au moins 128 pour la rÃ©fÃ©rence. L'entrant et toutes ses petites
donnÃ©es sont restaurÃ©s exactement. Les poses 3D diffÃ¨rent : aucune performance
globale n'est dÃ©duite de cette paire. Voir
[admission A53](NORMALES_RG_GARDES_ADMISSION_A53_2026-10-12.md).

La prÃ©paration locale suivante valide le cadrage imposÃ©, le masque de couverture
du viewport et le comptage des prÃ©sentations. Le masque rejette une vue Ã  11,3 %
malgrÃ© un nombre identique de tuiles ; la paire fonctionnelle prÃ©cÃ©dente est
refusÃ©e pour la performance. Cette prÃ©paration locale a Ã©tÃ© validÃ©e avant le
pilote appareil dÃ©crit ci-dessous. Voir [prÃ©paration des mesures](NORMALES_PREPARATION_MESURES_2026-10-12.md).

Le pilote suivant est dÃ©sormais passÃ© sur A53 : les deux versions soumettent le
mÃªme cadrage, les mÃªmes 60 rasters physiques finaux, avec 100 % de couverture
avant/aprÃ¨s. Un Ã©cart de prÃ©chargement inactif (cache 105 contre 84â†’104) empÃªche
encore une comparaison de RAM. PrÃ©sentation Android, horloges, PSS et rÃ©pÃ©titions
restent ouverts. Voir [admission de la mÃ©thode](NORMALES_METHODE_MESURE_A53_2026-10-12.md).

Le contrÃ´le local suivant dÃ©crit dÃ©sormais les identitÃ©s/LRU du cache et les
files privÃ©es de terrain/workers : 32 tests passent par assemblage et TypeScript
est valide. Il refuse les anciennes donnÃ©es pour une comparaison de RAM ;
empreintes des ressources inactives et admission A53 restent Ã  faire. Voir
[prÃ©paration du contrÃ´le rÃ©sident](NORMALES_RESIDENCE_PREPARATION_2026-10-12.md).

Les empreintes des rasters rÃ©sidents et des hauteurs CPU sont maintenant validÃ©es
en local : 18 cas du helper et 11 contrÃ´les navigateur par variante, sans changement
de cache/LRU ni rÃ©hydratation inactive. Pixels et partage des ressources sont
comparÃ©s, mais coÃ»t A53, fenÃªtres/horloges et PSS restent ouverts. Voir
[prÃ©paration du contenu rÃ©sident](NORMALES_CONTENU_RESIDENT_PREPARATION_2026-10-12.md).

Les fenÃªtres et conversions d'horloge sont prÃ©parÃ©es : 13 tests Node et 20 tests
Python passent, avec une fourchette de prÃ©sentations qui conserve les marges.
La relecture de trace utilise des ancres synthÃ©tiques ; alignement et coÃ»t A53
restent Ã  qualifier. Voir
[fenÃªtres et horloges](NORMALES_FENETRES_HORLOGES_PREPARATION_2026-10-12.md).

Les deux APK portant ces contrÃ´les sont construits et signÃ©s : 546 contenus
natifs et 67 fichiers web par variante vÃ©rifiÃ©s, workers/Three inchangÃ©s, dÃ©marrage
minifiÃ© et bridges locaux validÃ©s. Aucun APK installÃ© ; automate du prochain
pilote, coÃ»ts/horloges A53 et PSS restent ouverts. Voir
[APK prÃ©parÃ©s](NORMALES_APK_CONTROLES_PREPARES_2026-10-12.md).

L'automate de ce pilote est maintenant prÃ©parÃ© : 33 tests Node et 5 tests Python
vÃ©rifient les arrÃªts, sauvegardes, hooks, traces et restauration aprÃ¨s erreur.
Il compare les caches/contenus avant la fenÃªtre du candidat et conserve les
Ã©checs sans relance automatique. Aucun nouvel accÃ¨s A53 ni gain de performance ;
installation distinctement autorisÃ©e et admission native restent Ã  faire. Voir
[pilote prÃ©parÃ©](NORMALES_PILOTE_CONTROLES_PREPARATION_2026-10-12.md).

Le pilote autorisÃ© est ensuite arrÃªtÃ© sur A53 : rÃ©sidence 2D admise (65 entrÃ©es,
45 actives, snapshot maximal 3,2ms), mais garde de coÃ»t rÃ©sident Ã©chouÃ© pendant
la prÃ©paration 3D de la rÃ©fÃ©rence. Aucun candidat installÃ© ni fenÃªtre mesurÃ©e.
APK entrant et fichiers sauvegardÃ©s restaurÃ©s exactement, production/Progressive
prÃ©servÃ©s. La suite revient Ã  l'observateur local, sans relance de cette paire ni
gain natif revendiquÃ©. Voir [rÃ©sultat du pilote](NORMALES_PILOTE_CONTROLES_A53_2026-10-12.md).

La suite locale prÃ©pare une lecture lÃ©gÃ¨re des travaux privÃ©s avant les
manifestes complets : 25 tests Node, quatre contrÃ´les des vrais modules par
variante et TypeScript passent. Le plafond 5ms et le dÃ©lai global 60s restent
fixes ; les erreurs conservent dÃ©sormais leur durÃ©e/phase mesurÃ©e. Aucun nouvel
APK ni essai A53. Raccordement au nouveau pilote et APK restent Ã  prÃ©parer. Voir
[attente locale](NORMALES_ATTENTE_QUIESCENCE_LOCAL_2026-10-12.md).

Le nouveau pilote est raccordÃ© et les deux APK d'attente sont signÃ©s/vÃ©rifiÃ©s :
35 tests Node et cinq Python, dÃ©marrage minifiÃ© des deux apps, 546 contenus natifs
et 67 fichiers web exacts, worker/Three inchangÃ©s. Aucun accÃ¨s A53 supplÃ©mentaire,
installation ou gain natif. Le prochain pilote nÃ©cessite son autorisation
distincte ; le prÃ©cÃ©dent reste consommÃ©. Voir
[APK et pilote prÃªts](NORMALES_APK_ATTENTE_PREPARES_2026-10-12.md).

Le pilote d'attente est ensuite exÃ©cutÃ© et arrÃªtÃ© sur A53 en2D : lecture lÃ©gÃ¨re
sous budget (maximum1,8ms), premier manifeste complet5,9ms >5ms, dont cache3,5ms
et actives1ms. Aucun candidat installÃ© ni fenÃªtre mesurÃ©e. Entrant et fichiers
sauvegardÃ©s restaurÃ©s, production/Progressive et Git exacts. MÃ©thode non admise,
paire consommÃ©e ; prochaine analyse locale du manifeste, sans gain natif. Voir
[pilote d'attente A53](NORMALES_ATTENTE_PILOTE_A53_2026-10-12.md).

Le prototype local suivant rÃ©duit les temporaires du manifeste : sorties exactes
sur 500 populations, 13 tests Node et cinq contrÃ´les des vrais modules par
variante, TypeScript vert. Les chronomÃ©trages Node/Chromium sont mixtes ou Ã  la
rÃ©solution de mesure : pas de gain rÃ©gulier Ã©tabli, prototype non retenu pour
nouveaux APK. Suite locale : dÃ©finir une capture complÃ¨te avec canonisation sur
PC, sans relancer les paires closes. Voir
[prototype du manifeste](NORMALES_MANIFESTE_ALLOCATIONS_LOCAL_2026-10-12.md).

Le 13 octobre, la capture brute complÃ¨te puis le tri sur PC sont validÃ©s en
local : 16 tests Node, 23 tests par variante, trois contrÃ´les de pixels Chromium
et TypeScript passent. Le premier contrÃ´le complet coÃ»te environ 17â€“22 % de moins
dans ces bancs ; les appels rÃ©pÃ©tÃ©s Chromium sont souvent Ã©quivalents. Le coÃ»t
du tri sur PC est sÃ©parÃ© et inclus dans le dÃ©lai partagÃ© de 60s ; le plafond
5ms concerne dÃ©sormais la capture brute. Aucun gain produit/A53 ni coÃ»t natif
de transfert qualifiÃ©. Suite : raccorder le nouveau lanceur, puis prÃ©parer ses
APK ; aucune relance des paires closes. Voir
[capture et tri sur PC](NORMALES_CAPTURE_PC_LOCAL_2026-10-13.md).

Le lanceur est ensuite raccordÃ© et les deux nouveaux APK Diagnostic de capture
brute sont signÃ©s/vÃ©rifiÃ©s : 41 tests Node, cinq Python, dÃ©marrage minifiÃ©,
conversion hÃ´te et 546 contenus natifs/67 fichiers web exacts par variante.
Capture, transfert observÃ© et tri restent sÃ©parÃ©s ; le coÃ»t natif du transfert
et l'admission A53 restent ouverts. Aucun accÃ¨s tÃ©lÃ©phone ou installation ;
prochaine Ã©tape aprÃ¨s autorisation distincte : le nouveau pilote, sans relancer
les anciennes paires. Voir
[APK de capture prÃ©parÃ©s](NORMALES_APK_CAPTURE_PC_PREPARES_2026-10-13.md).

Le pilote autorisÃ© franchit ensuite la garde de capture complÃ¨te sur A53 :
rÃ©fÃ©rence 2D stable (65 entrÃ©es/45 actives, maximum 4ms), puis trois captures 3D
stables (120/57, maximum 1,8ms). Il s'arrÃªte Ã  l'empreinte sur un type d'image
non supportÃ©. Aucun candidat installÃ© ni fenÃªtre mesurÃ©e ; entrant et fichiers
sauvegardÃ©s restaurÃ©s, six contrÃ´les exacts. MÃ©thode globale non admise,
sans gain produit revendiquÃ©. Suite locale : Ã©tendre le lecteur d'images et
conserver les contrÃ´les 3D avant l'empreinte. Voir
[rÃ©sultat A53 de la capture brute](NORMALES_CAPTURE_PILOTE_A53_2026-10-13.md).

Le lecteur est ensuite corrigÃ© en local pour ImageBitmap, canvas HTML et
OffscreenCanvas : tÃ©moins mutables bornÃ©s Ã  4Mio et relecture finale synchrone,
classes de propriÃ©taires comparÃ©es entre variantes. RÃ©sidence/couverture 3D
sont conservÃ©es avant l'empreinte. 44 tests Node, 23 module/contenu et 35 contrÃ´les
Chromium par variante passent, sans tÃ©lÃ©phone ni nouvel APK. Le type exact du
dernier arrÃªt A53 reste inconnu ; nouveaux APK et pilote restent Ã  prÃ©parer.
Voir [lecteur canvas validÃ©](NORMALES_CANVAS_CONTENU_LOCAL_2026-10-13.md).

Les deux APK avec ce lecteur et le nouveau lanceur complet sont ensuite signÃ©s
et vÃ©rifiÃ©s : 44 tests Node, cinq Python, dÃ©marrage minifiÃ© et 546 contenus natifs/
67 fichiers web exacts par variante. Types et garde des tÃ©moins sont conservÃ©s,
preuves 3D enregistrÃ©es avant empreinte. Aucun tÃ©lÃ©phone ni installation ; nouvel
essai distinct aprÃ¨s autorisation, sans relancer la paire prÃ©cÃ©dente. Voir
[APK avec lecteur canvas](NORMALES_APK_CANVAS_PREPARES_2026-10-13.md).

Le pilote canvas autorisÃ© passe ensuite les captures complÃ¨tes A53 : rÃ©fÃ©rence
2D 65/45, maximum 4,1ms ; 3D 120/55, maximum 2,2ms ; couverture rÃ©elle 100 %.
Il s'arrÃªte sur la limite de 4Mio de tÃ©moins de pixels mutables. Preuves 3D
conservÃ©es, aucun candidat installÃ© ni fenÃªtre mesurÃ©e ; entrant restaurÃ©,
six contrÃ´les exacts. MÃ©thode globale non admise, seuil conservÃ©. Suite locale :
vÃ©rification des images sans retenir tous leurs pixels simultanÃ©ment. Voir
[rÃ©sultat du pilote canvas](NORMALES_CANVAS_PILOTE_A53_2026-10-13.md).

Le prototype local suivant conserve un SHA-256 de 32 octets par canvas et
effectue une relecture finale synchrone, avec les mÃªmes critÃ¨res et limites.
120 canvas synthÃ©tiques terminent en 470,5ms sur PC, tÃ©moins 3 840 octets ; le
petit cas complet est plus lent (59 contre 49,9ms), sans gain d'affichage dÃ©duit.
Trois cas SHA, 23 module/contenu et 39 Chromium par variante passent, corpus et
sources Ã©pinglÃ©s. Aucun tÃ©lÃ©phone/APK ; coÃ»t A53 et lanceur complet restent Ã 
prÃ©parer. Voir [tÃ©moins compacts](NORMALES_TEMOINS_COMPACTS_LOCAL_2026-10-13.md).

Les deux APK et le nouveau pilote Ã  tÃ©moins compacts sont maintenant prÃ©parÃ©s
localement : signatures, 546 contenus natifs/68 fichiers web par APK, licence,
dÃ©marrage minifiÃ©, 46 tests Node et cinq Python contrÃ´lÃ©s. L'admission cÃ´tÃ© PC
refuse les anciennes empreintes ; sources de hachage Ã©pinglÃ©es. Capture 5 ms,
collecte 60 s et contenu 30 s restent bornÃ©s, sans plafond relevÃ©. Aucun accÃ¨s
A53 ni gain natif ; prochain pilote soumis Ã  une autorisation distincte pour
ces APK. Voir [prÃ©paration compacte](NORMALES_APK_TEMOINS_COMPACTS_PREPARES_2026-10-13.md).

Le pilote compact autorisÃ© est clos : premiÃ¨re capture complÃ¨te 2D rejetÃ©e Ã 
6,2 ms contre 5 ms, dont 5,2 ms dans le manifeste cache. Aucun contenu compact,
3D, candidat ou fenÃªtre atteint ; aucune Ã©valuation native des tÃ©moins compacts.
L'entrant et les fichiers sauvegardÃ©s sont restaurÃ©s, six contrÃ´les vrais.
La suite revient au coÃ»t interne de la capture cache en local, sans hausse du
seuil ni relance de cette campagne. Voir [arrÃªt A53](NORMALES_TEMOINS_COMPACTS_PILOTE_A53_2026-10-13.md).

L'analyse locale du contrÃ´le cache Ã©carte une rÃ©duction des recherches Map pour
un nouvel APK : 100 cas minifiÃ©s conservent les mÃ©tadonnÃ©es, mais aucun gain
rÃ©gulier sur la premiÃ¨re capture. Un complÃ©ment de message d'arrÃªt fournit
les tailles du cache/actives/fading en O(1), uniquement aprÃ¨s refus. 19 tests
Node, six vrais modules par variante et TypeScript passent ; seuil 5 ms,
collecte 60 s et contenu compact inchangÃ©s. Cause A53 encore inconnue,
aucun tÃ©lÃ©phone/APK dans ce lot. Voir [analyse du cache](NORMALES_CACHE_CAPTURE_DIAGNOSTIC_LOCAL_2026-10-13.md).

Le lanceur ciblÃ© de la rÃ©fÃ©rence seule en 2D est prÃ©parÃ© : 48 tests passent,
nouvelle erreur du snapshot conservÃ©e par le vrai adaptateur avec I/O simulÃ©es,
ancien A53 non reclassÃ©, arrÃªts et six vÃ©rifications de restauration exigÃ©s.
Collecte 60 s/capture 5 ms inchangÃ©es ; aucun candidat/3D/trace/fenÃªtre, APK ou
tÃ©lÃ©phone dans ce lot. Le lancement reste dÃ©sactivÃ© jusqu'Ã  qualification d'un
APK de rÃ©fÃ©rence propre Ã  ce contrÃ´le, puis autorisation distincte. Voir
[diagnostic prÃ©parÃ©](NORMALES_CACHE_DIAGNOSTIC_PILOTE_LOCAL_2026-10-13.md).

L'APK unique de rÃ©fÃ©rence est maintenant signÃ©/vÃ©rifiÃ© et liÃ© au lanceur :
546 contenus natifs/68 web exacts, workers/Three inchangÃ©s, erreur Ã  compteurs
vÃ©rifiÃ©e dans l'application minifiÃ©e avec horloge synthÃ©tique restaurÃ©e. Les
48 tests du lanceur inchangÃ© sont rÃ©utilisÃ©s aprÃ¨s SHA ; aucun tÃ©lÃ©phone ou
gain natif. Un seul APK, D libre 9,00 Gio, installation non autorisÃ©e dans ce
lot ; suite : diagnostic 2D ciblÃ© aprÃ¨s accord distinct. Voir
[APK de rÃ©fÃ©rence prÃªt](NORMALES_CACHE_APK_REFERENCE_PREPARE_2026-10-13.md).

Le diagnostic autorisÃ© de la rÃ©fÃ©rence 2D est maintenant terminÃ©/restaurÃ© :
cache stable 65/45 actives, trois captures 5,0/1,5/1,0 ms, collecte 11757 ms,
six contrÃ´les de restauration vrais. PremiÃ¨re capture exactement au plafond,
aucun gain natif ou cause du prÃ©cÃ©dent dÃ©passement dÃ©duit ; nouveaux compteurs
d'erreur non sollicitÃ©s ici. Aucun candidat/3D/contenu/trace/PSS. Suite locale :
contrÃ´le de rÃ©fÃ©rence 3D et contenu compact avec APK actuel rÃ©utilisÃ©. Voir
[diagnostic A53](NORMALES_CACHE_DIAGNOSTIC_REFERENCE_A53_2026-10-13.md).

Le parcours rÃ©fÃ©rence 2Dâ†’3D/contenu compact est maintenant prÃ©parÃ© en local :
52 tests, couverture/cadrage/rÃ©sidence/contenu entier et compteurs exigÃ©s,
preuves 3D conservÃ©es avant empreinte, restauration Ã  six contrÃ´les. Adaptateur
natif inchangÃ©, APK existant relu/raccordÃ©, aucune construction ou tÃ©lÃ©phone.
Budgets inchangÃ©s, pas de candidat/trace/fenÃªtre ; essai appareil non autorisÃ©
dans ce lot. Voir [rÃ©fÃ©rence 3D prÃªte](NORMALES_REFERENCE_3D_CONTENU_PREPARATION_2026-10-13.md).

Le contrÃ´le de rÃ©fÃ©rence 3D est ensuite exÃ©cutÃ© : couverture 100 %, rÃ©sidence
120/57 actives sous 5 ms, empreinte complÃ¨te en 4,35 s et 43 canvas relus avec
1 376 octets de tÃ©moins. Le validateur final compare deux formes de camÃ©ra
incompatibles : rÃ©sultat original non admis, malgrÃ© position/cible/origine et
derniÃ¨re soumission concordantes. Restauration Ã  six contrÃ´les rÃ©ussie Ã 
19:22:37 Suisse. Suite locale : corriger ce validateur et sa fixture puis relire
les donnÃ©es sauvegardÃ©es, sans relance native. Aucun candidat/FPS/PSS ni gain
produit dÃ©montrÃ©. Voir [contrÃ´le 3D A53](NORMALES_REFERENCE_3D_CONTENU_A53_2026-10-13.md).

Le validateur camÃ©ra est corrigÃ© en local : champs correspondants demandÃ©s/
observÃ©s et derniÃ¨re soumission entiÃ¨re comparÃ©s, fixture avec vraie camÃ©ra
Three.js. 62 tests passent ; les donnÃ©es rÃ©elles A53 sauvegardÃ©es passent la
relecture corrigÃ©e, sans changer l'Ã©chec natif original. Aucun nouvel accÃ¨s
tÃ©lÃ©phone/APK ou gain mÃ©moire/fluiditÃ©. Suite locale : raccordement de cette
correction au parcours rÃ©fÃ©rence/candidat et vÃ©rification des liaisons APK,
avant un essai distinctement autorisÃ©. Voir
[correction camÃ©ra locale](NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md).

La comparaison avec le validateur corrigÃ© est maintenant prÃ©parÃ©e : 64 tests
Node, cinq Python rÃ©utilisÃ©s aprÃ¨s SHA, deux APK compacts existants exacts,
contrÃ´le de camÃ©ra avant/aprÃ¨s chaque fenÃªtre de 30 s et six vÃ©rifications de
restauration exigÃ©es. Aucun accÃ¨s tÃ©lÃ©phone ou nouveau binaire ; liaison native
techniquement prÃªte, installation non autorisÃ©e. Deux mÃªmes observateurs
embarquÃ©s, sans mÃ©langer le complÃ©ment de compteurs du diagnostic rÃ©fÃ©rence.
Ce pilote reste une admission de mÃ©thode, sans conclusion FPS/PSS ou promotion.
Voir [comparaison prÃ©parÃ©e](NORMALES_COMPARAISON_CAMERA_PREPARATION_2026-10-13.md).

Le pilote de paire camÃ©ra est exÃ©cutÃ© puis arrÃªtÃ© au premier manifeste complet
2D de la rÃ©fÃ©rence : 5,6 ms >5 ms, dont cache3,1 ms. Seize lectures lÃ©gÃ¨res
passent, mais aucune capture complÃ¨te n'est admise ; cachecomplet inconnu.
Aucun candidat/3D/contrÃ´lecamÃ©ra/trace/fenÃªtre/FPS/PSS. Restauration Ã  six
contrÃ´les rÃ©ussie Ã 19:47:29 Suisse. Campagne consommÃ©e, pas de nouveau test
appareil : prochaine action locale sur la stratÃ©gie et le coÃ»t du contrÃ´le
complet, sans seuil relevÃ© ou passage favorable recherchÃ©. Three.js conservÃ©,
RG/gardes isolÃ©. Voir [arrÃªt du pilote](NORMALES_COMPARAISON_CAMERA_PILOTE_A53_2026-10-13.md).

L'Ã©tude locale suivante teste une capture spÃ©cialisÃ©e et une visite protÃ©gÃ©e
du vrai BoundedCache : 11 tests Node, sept vrais modules par variante et
TypeScript passent, sorties complÃ¨tes conservÃ©es. Le banc final donne un
premier appel mÃ©dian plus court dans les six modÃ¨les A53 reconstruits, mais
les appels rÃ©pÃ©tÃ©s rÃ©gressent jusqu'Ã 9,4 % et la borne512HTML de11,5 % Ã  froid.
Aucune piste sÃ©lectionnÃ©eAPK, aucune marge native5ms ou gain produit acquis.
Les arrÃªts6,2/cache5,2ms et5,6/cache3,1ms sont relus, sans accÃ¨sphone/retry.
Suite locale : contrat de transport brut compact/versionnÃ© conservant toutes
les mÃ©tadonnÃ©es et la reconstruction canonique exacte. Voir
[Ã©tude du contrÃ´le complet](NORMALES_CAPTURE_SPECIALISEE_LOCAL_2026-10-13.md).

Le transport dense est Ã©tudiÃ© : 13 tests, 1 000 populations et neuf captures
natives sauvegardÃ©es reconstruits exactement, messagesâˆ’29 %2D/âˆ’41 %3D.
Mais le banc final est plus lent dans les six modÃ¨les observÃ©s : premierappel
+10â€¦19 %, rÃ©pÃ©tÃ©s+12â€¦66 %. Piste non sÃ©lectionnÃ©eAPK, pas raccordement aux vrais
modules ou au lecteur d'empreinte v2 inchangÃ© ; aucun A53 ou gain produit.
Suite locale : auditer le contrat de mesure et la position des contrÃ´les par
rapport aux fenÃªtres, sans relever les budgets ni reclasser les Ã©checs passÃ©s.
Voir [Ã©tude du transport dense](NORMALES_TRANSPORT_DENSE_LOCAL_2026-10-13.md).

L'audit du 15 octobre confirme que la mÃ©thode native reste non admise au-delÃ 
du seul plafond 5 ms : l'empreinte complÃ¨te implique de nombreuses relectures
(440 dÃ©duites pour la prÃ©paration sauvegardÃ©e), aucun contrÃ´le de retour mÃ©moire
n'est raccordÃ©, et les gardes camÃ©ra/horloge restent actifs pendant la fenÃªtre.
Six cas comptÃ©s et 100 callbacks composÃ©s sont vÃ©rifiÃ©s en local, sans mesure
de coÃ»t A53. Le pilote d'admission n'intÃ¨gre encore ni collecte PSS attribuÃ©e
ni comptage des prÃ©sentations dans son analyse. Budgets et Ã©checs conservÃ©s,
aucun nouvel APK ou accÃ¨s appareil ; prochaine action : banc local ciblÃ© des
hooks, pas une nouvelle variante de capture. Voir
[audit de la mÃ©thode](NORMALES_AUDIT_METHODE_MESURE_2026-10-15.md).

Le 16 octobre, le banc ciblÃ© des gardes est clos : 29 tests et 60 contextes
Chromium, poses et pixels exacts. La rÃ©utilisation des seuls tableaux privÃ©s
de vÃ©rification rÃ©duit le coÃ»t mÃ©dian composÃ© camÃ©ra/horloge d'environ11 %
en callbacks et15 % en soumission WebGL synthÃ©tique SwiftShader ; une paire
de callbacks rÃ©gresse de48 % et reste conservÃ©e. Candidat retenu pour un
raccordement expÃ©rimental local seulement, sans APK ni gain produit/A53.
Le plafond5ms, la prÃ©paration/neutralitÃ© mÃ©moire, PSS et prÃ©sentation natives
restent ouverts. Voir [coÃ»t local des gardes](NORMALES_COUT_HOOKS_RENDU_LOCAL_2026-10-16.md).

Le garde allÃ©gÃ© est ensuite raccordÃ© aux vrais assemblages : TypeScript complet
Ã  zÃ©ro diagnostic, trois tests d'intÃ©gration par variante, dÃ©marrage minifiÃ© et
passages UI2Dâ†’3Dâ†’2D passent. Trois cycles par variante restaurent camÃ©ra/matrices,
demande et hooks, sans erreur GL observÃ©e. Aucun pack ou terrain final qualifiÃ©,
APK, A53 ou nouveau gain mesurÃ©. Le banc rÃ©vÃ¨le aussi que le profil se prÃ©pare
dans l'objet JSON `suntrail_settings`, et non par clÃ©s individuelles : l'ancien
conducteur devra Ãªtre rÃ©auditÃ© avant rÃ©emploi. Campagnes et preuves anciennes
inchangÃ©es ; prochaine action locale : prÃ©paration/vÃ©rification des rÃ©glages.
Voir [raccordement du garde](NORMALES_RACCORDEMENT_GARDE_LOCAL_2026-10-16.md).

La prÃ©paration des rÃ©glages est ensuite qualifiÃ©e localement : format/version et
preset extraits des sources, 30 champs effectifs contrÃ´lÃ©s, 16 tests Node et deux
tests du vrai chargeur passent. Six contextes des Web compilÃ©s existants restaurent
la chaÃ®ne d'origine, y compris aprÃ¨s refus volontaire ; pas de script persistant
ou modification du statut Pro. Le preset Ã‰quilibrÃ© rÃ©applique ses couches standard,
ce qui interdit de supposer qu'un JSON contradictoire les dÃ©sactive. Les anciens
lanceurs et campagnes restent inchangÃ©s ; aucune qualification Android/PSS/FPS.
Cette correction de profil est close ; reste Ã  dÃ©cider d'un protocole cohÃ©rent
d'admission des mesures, sans nouvelle capture/APK Ã  l'aveugle. Voir
[prÃ©paration des rÃ©glages](NORMALES_PREPARATION_REGLAGES_LOCALE_2026-10-16.md).

Le protocole d'admission v1 est ensuite fixÃ© : rÃ©fÃ©rence technique, calibration
de la mÃ©thode, puis seulement comparaison d'un candidat. Le plafond de 5 ms et tous
les refus passÃ©s restent intacts. Des critÃ¨res distincts encadrent les effets
des gardes/trace/prÃ©paration et la stabilitÃ© PSS ; ils ne sont pas dÃ©jÃ  qualifiÃ©s.
Aucun nouvel APK ou essai A53 justifiÃ© Ã  ce stade. Prochaine action locale :
raccorder les prÃ©sentations attribuÃ©es dans un nouvel analyseur hors ligne,
sans relancer l'analyseur natif consommÃ©. Voir
[protocole d'admission](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md).

Le comptage est ensuite raccordÃ© dans un nouvel analyseur hors ligne : enveloppes
d'horloge, attribution Diagnostic, liens SurfaceFlinger, dÃ©duplication et refus
explicites. Seize tests locaux passent ; cinq requÃªtes sont compatibles avec le
lecteur rÃ©el sur une trace archivÃ©e, sans fenÃªtre native rÃ©analysÃ©e. Ce rÃ©sultat
ne qualifie pas les horloges physiques, la perturbation du montage ou le PSS ;
aucune comparaison A53 ni promotion n'en dÃ©coule. Voir
[analyse des prÃ©sentations](NORMALES_ANALYSE_PRESENTATIONS_LOCALE_2026-10-16.md).

La prÃ©paration des lecteurs d'horloges et PSS est ensuite validÃ©e localement :
huit ancres raccordables Ã  l'alignement, parsing PSS strict et plateau bornÃ© Ã 
60 secondes avec identitÃ©s stables, contrÃ´le de chaque processus et de la somme.
Seize tests passent ; quatre textes archivÃ©s sont relus sans modifier leurs
rÃ©sultats historiques. Les lecteurs rÃ©els, leur coÃ»t et l'attribution indÃ©pendante
restent Ã  qualifier ; aucun nouveau rÃ©sultat A53. Voir
[prÃ©paration horloges/PSS](NORMALES_PREPARATION_HORLOGES_PSS_2026-10-16.md).

L'adaptateur Android en lecture seule et sa conservation sont ensuite prÃ©parÃ©s :
commandes fixes, dÃ©lais/sorties plafonnÃ©s, preuves brutes et arrÃªt du client,
vÃ©rifications PID/UID/dÃ©but de vie/liaisons WebView et sÃ©rie PSS raccordÃ©e.
Seize tests locaux passent, sans exÃ©cution du SDK ADB ni accÃ¨s au tÃ©lÃ©phone.
Les dÃ©lais de persistance et l'arrÃªt des descendants ne sont pas qualifiÃ©s ;
attribution indÃ©pendante et coÃ»t natif restent ouverts. Voir
[adaptateur en lecture seule](NORMALES_ADAPTATEUR_LECTURE_SEULE_LOCAL_2026-10-16.md).

Le lecteur navigateur est ensuite prÃ©parÃ© : cible/contexte/epoch vÃ©rifiÃ©s,
lecture Ã  budget de 250 ms, protocole limitÃ©, messages et erreurs conservÃ©s.
Douze tests passent ; un vrai Chromium local valide la fonction d'horloge originale,
huit ancres sur une seule horloge hÃ´te et le refus aprÃ¨s rechargement avec mÃªme
epoch. BOOTTIME synthÃ©tique, aucune mesure A53 ou borne physique acquise.
Reste l'assemblage du futur conducteur et sa calibration. Voir
[lecteur d'horloge navigateur](NORMALES_LECTEUR_HORLOGE_NAVIGATEUR_LOCAL_2026-10-16.md).

## RÃ©sultats utilisables et limites

| Changement                    | RÃ©sultat acquis                                                                                                                                                                                | DÃ©cision actuelle                                                                                                         |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| CamÃ©ra                       | Convergence automatique, arrÃªt des demandes rÃ©siduelles au repos ; essai A53 et retour humain sans saut gÃªnant ; qualification locale complÃ¨te                                              | IntÃ©grÃ© localement, commit `f909fb00` ; pas publiÃ© dans ce travail                                                      |
| Zoom avant 2D                 | La carte chargÃ©e reste visible pendant lâ€™attente des dÃ©tails ; preuve visuelle locale et A53, demandes inchangÃ©es et fonds libÃ©rÃ©s Ã  convergence                                        | IntÃ©grÃ© localement, commit `17ecefcb` ; bÃ©nÃ©fice de continuitÃ©, sans accÃ©lÃ©ration ni Ã©conomie mÃ©moire dÃ©montrÃ©e |
| M, enveloppe de sonde solaire | Cinq paires A53 comparables : environ 90 % de durÃ©e en moins pour un lot de trois sondes, sorties exactes ; une paire ultÃ©rieure de navigation chaude de 60 s est fonctionnellement appariÃ©e | Candidat sÃ©parÃ©, opt-in, absent de `main/src` ; aucune adoption gÃ©nÃ©rale                                               |
| ContinuitÃ© 2Dâ†’3D           | Conservation et libÃ©ration des images existantes dÃ©montrÃ©es ; essai chaud ABBA sans avantage visuel rÃ©gulier ; essais prÃ©coces arrÃªtÃ©s par le coÃ»t du contrÃ´le                         | Prototype isolÃ© ; aucune adoption ; sÃ©rie dâ€™admission prÃ©coce close                                                   |

La sonde solaire calcule lâ€™exposition/les ombres dâ€™un point pendant la journÃ©e.
M accÃ©lÃ¨re ce calcul synchrone spÃ©cifique. Il ne remplace pas le moteur de rendu,
ne calcule pas tout le relief plus vite et nâ€™est pas appliquÃ© automatiquement
Ã  lâ€™analyse solaire dâ€™un parcours. Le contrÃ´le A/M de 60 s est fonctionnel,
avec prÃ©paration commune et rasters exacts ; ce nâ€™est pas une campagne rÃ©pÃ©tÃ©e
de performance, et les calculs solaires sont hors de la fenÃªtre de navigation.

## Position dans le plan initial

| Ã‰tape du plan                             | Preuves et Ã©tat                                                                                                                                                                 | Ce qui reste ouvert                                                                                                                                                             |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 â€” RÃ©fÃ©rence et attribution           | RÃ©fÃ©rence conservÃ©e, diagnostics CPU/ressources, traces et PSS attribuÃ©es aux processus sur les pÃ©rimÃ¨tres mesurÃ©s                                                        | Attribution exhaustive des ressources uniques, uploads et pics ; sÃ©paration prÃ©sentation GPU/CPU ; aucune comptabilitÃ© globale dÃ©finitive                                   |
| 1 bis â€” Affichage progressif prioritaire | CamÃ©ra et zoom 2D adoptÃ©s ; I/J non retenus ; prototype de continuitÃ© 2Dâ†’3D clos aprÃ¨s deux gardes visuelles Ã©chouÃ©es sur trois                                          | Objectif global non qualifiÃ© ; ne pas relancer ce prototype inchangÃ©                                                                                                          |
| 2 â€” DÃ©dupliquer le parent               | F rÃ©duit les appels de lecture ; E rÃ©duit les intervalles de calcul du relief dans 15 paires natives sur trois scÃ¨nes                                                         | Aucun gain global rÃ©gulier de fluiditÃ©/RAM ; pas de promotion. Les essais F historiques Ã  horloge figÃ©e ne qualifient pas la navigation normale                             |
| 3 â€” Buffer CPU et upload communs         | K supprime une reprÃ©sentation bitmap DEM Ã©ligible ; preuves locales, tests natifs prolongÃ©s et variante minimale corrigÃ©e                                                    | Les observations mÃ©moire positives du premier prototype ne se transfÃ¨rent pas au lot minimal : deux paires corrigÃ©es montrent fluiditÃ©/PSS variables. K reste expÃ©rimental |
| 4 â€” Partager les donnÃ©es rÃ©sidentes    | Audit et prototype CPU exacts ; 24 tests avec cache bornÃ©, source commune et propriÃ©taires contrÃ´lÃ©s                                                                         | Variante CPU avec cache 64/256/1024 Kio close : lectures locales encore 2,36 Ã  6,63Ã— plus lentes. Pas dâ€™intÃ©gration, de gain PSS ou de qualification GPU/native            |
| 5 â€” Samplers prÃ©parÃ©s                  | L accÃ©lÃ¨re certains usages sur relief connu en desktop ; M accÃ©lÃ¨re la sonde solaire sur A53                                                                                 | L non promu ; M non intÃ©grÃ© au principal. Qualification gÃ©nÃ©rale, usages asynchrones et invalidations supplÃ©mentaires restent distincts                                    |
| 6 â€” Pool GPU bornÃ©                      | Piste conditionnelle du plan                                                                                                                                                     | Pas de prototype qualifiÃ© retrouvÃ©. Ã€ envisager seulement aprÃ¨s preuve dâ€™allocations coÃ»teuses et budget de rÃ©tention explicite                                         |
| 7 â€” Formats et durÃ©e de vie             | Admission fonctionnelle A53 passÃ©e : normales RG liÃ©es aux shaders visibles, gestes et restauration ; zÃ©ro erreur de suppression observÃ©e contre au moins 128 en rÃ©fÃ©rence | Candidat isolÃ© admissible aux mesures contrÃ´lÃ©es ; couverture, PSS, fluiditÃ© prÃ©sentÃ©e et rÃ©tention natives restent Ã  qualifier ; aucune intÃ©gration                   |
| 8 â€” Envois GPU                           | Les mÃ©canismes de cache existants sont pris en compte dans lâ€™audit                                                                                                            | Pas de duplication dâ€™uploads qualifiÃ©e justifiant une rÃ©Ã©criture du renderer ; prioritÃ© basse et conditionnelle                                                           |

Ce tableau dÃ©crit lâ€™avancement des expÃ©riences, pas un pourcentage de livraison.
Une piste Ã©valuÃ©e et Ã©cartÃ©e nâ€™est pas une optimisation livrÃ©e. Les Ã©tapes
conditionnelles nâ€™imposent pas de construire tous les candidats pour conserver
les deux corrections dÃ©jÃ  validÃ©es.

Les rÃ©sultats A/E emploient Grindelwald, Zurich et **Zermatt** : ils ne ferment
pas le cas Matterhorn original, dont le pack ne contient que 31/34 tuiles
complÃ¨tes. Les proxies XYZ, callbacks RAF, soumissions CPU, PSS ponctuelles
et simples comptes de ressources ne remplacent pas la couverture des pixels,
les frames prÃ©sentÃ©es, les pics mÃ©moire ou les mesures dâ€™Ã©nergie.

## Pourquoi les derniers tests prÃ©coces sont clos

Le dernier contrÃ´le sur la rÃ©fÃ©rence a pris 9 ms, dont 6,5 ms dans la lecture
compacte des phases, contre un plafond de 5 ms. Les arrÃªts prÃ©cÃ©dents ne
dÃ©signent pas tous la mÃªme Ã©tape : contrÃ´le initial 65,8 ms, contrÃ´le allÃ©gÃ©
5,6 ms, puis rÃ©fÃ©rence compacte admise Ã  4,3 ms mais candidat arrÃªtÃ© avant
lecture Ã  19,1 ms. Aucun rÃ©sultat invalide ne devient un passage comparable.

Ces durÃ©es murales ne sÃ©parent pas CPU, suspension, ordonnancement et coÃ»t
de mesure. La sÃ©rie est close ; il nâ€™est pas justifiÃ© dâ€™augmenter le budget,
de reconstruire les APK inchangÃ©s ou de rÃ©essayer jusquâ€™Ã  obtenir deux passages.
La comparaison ABBA Ã  partir dâ€™une 2D complÃ¨tement chargÃ©e est valide pour
ce scÃ©nario, mais elle ne reproduit pas le dÃ©faut de chargement prÃ©coce.

## Ã‰tapes locales terminÃ©es depuis ce bilan initial

Le banc de continuitÃ© visuelle locale a Ã©tÃ© exÃ©cutÃ© et clos : 75 contrÃ´les
fonctionnels passent, mais deux des trois gardes de couverture Ã©chouent.
Le cas partiellement chargÃ© et les contre-exemples de hauteur sont conservÃ©s ;
aucune promotion. Voir `CONTINUITE_2D_3D_PRECOCE_VISUELLE_LOCALE_2026-10-11.md`,
commit `5b068a5a`. SwiftShader, textures synthÃ©tiques et attente simulÃ©e ne
qualifient pas les performances Android.

Lâ€™audit parent `a4e31eca` rejette une lecture parent directe qui changerait les
altitudes. Le prototype CPU `b888e66c` reproduit les consommateurs physiques et
les propriÃ©taires, avec une Ã©conomie de tableaux potentielle mais un surcoÃ»t
de lecture. Lâ€™essai suivant de cache bornÃ© conserve les valeurs exactes et
teste trois budgets et quatre profils : aucune mÃ©diane nâ€™Ã©gale la rÃ©fÃ©rence
actuelle. Cette variante CPU est close, sans campagne appareil ni intÃ©gration.
Voir `PARTAGE_DEM_PARENT_AUDIT_LOCAL_2026-10-11.md`,
`PARTAGE_DEM_PARENT_PROTOTYPE_CPU_2026-10-11.md` et
`PARTAGE_DEM_PARENT_CACHE_BORNE_2026-10-11.md`.

Lâ€™audit local des normales (Ã©tapes 1/7) confirme un stockage RGBA8 Ã  quatre
octets par texel malgrÃ© lâ€™encodage compact RG. Les initialisations rÃ©pÃ©tÃ©es
et les propriÃ©taires partageant la mÃªme texture ne dupliquent pas lâ€™allocation
dans ce banc. Les cinq cycles ordinaires reviennent au compteur initial.
Cependant, 57 contrÃ´les sur 58 passent : la libÃ©ration aprÃ¨s perte/restauration
du contexte produit lâ€™erreur GL 1282. Un contrÃ´le indÃ©pendant sans interception
GL reproduit lâ€™erreur et le double Ã©couteur de libÃ©ration. Voir
`NORMALES_TEXTURES_FORMAT_PROPRIETAIRES_2026-10-11.md`. Aucune preuve de gain
PSS, de fluiditÃ© native ou dâ€™Ã©conomie RG8 rÃ©alisÃ©e.

Le contre-test local de libÃ©ration/restauration est maintenant terminÃ© : vingt
cas, 636 assertions, dix rÃ©fÃ©rences avec erreur 1282 et dix candidats avec
erreur 0. Une protection de suppression des handles invalides conserve les
pixels et les propriÃ©taires. Elle reste isolÃ©e dans le banc, sans modification
de SunTrail ou des dÃ©pendances ; les anciens Ã©couteurs d'une texture encore
vivante ne sont pas purgÃ©s immÃ©diatement. Voir
`NORMALES_RESTAURATION_LIBERATION_LOCALE_2026-10-11.md`.

Le prototype physique RG8 des normales compactes est maintenant validÃ©
localement : 36 comparaisons, 820 assertions, octets R/G et rendus filtrÃ©s
vertex/fragment exacts, rangÃ©es impaires et halo parent conservÃ©s. Les normales
512Â² demandent 512 Kio de texels au lieu de 1 Mio, avec un buffer CPU RG de
512 Kio retenu ; le tableau RGBA transitoire avant packing existe encore.
Aucun gain PSS ou de fluiditÃ© native acquis. Le repli non compact garde RGBA8.
La libÃ©ration aprÃ¨s restauration reste l'axe distinct de protection : erreur
1282 sans elle pour les deux formats, erreur 0 avec elle. Voir
`NORMALES_RG8_PROTOTYPE_LOCAL_2026-10-11.md`. Aucun code produit intÃ©grÃ©.

Le raccordement isolÃ© au vrai TileWorker/gestionnaire/Tile est maintenant
validÃ© : 75 tests, programme TypeScript complet et 21 paires/181 assertions
navigateur, rÃ©ponses mixtes, replis, annulation et rÃ©ponse partagÃ©e conservÃ©s.
Deux chauffes puis cinq paires alternÃ©es par taille mesurent la reprÃ©sentation
et le temps total ; aucune accÃ©lÃ©ration globale dÃ©montrÃ©e. Ã€ 512Â², le buffer
RG retenu vaut 512 Kio, mais 1 Mio de RGBA transitoire subsiste avant packing.
Un bitmap Ã©cartÃ© dans une fusion mixte n'est pas fermÃ© sans preuve de dernier
propriÃ©taire. Voir `NORMALES_RG8_RACCORDEMENT_LOCAL_2026-10-11.md`.

La vraie chaÃ®ne jusqu'aux shaders de terrain est contrÃ´lÃ©e : vingt cycles,
928 assertions, dix paires de rendus identiques. Les deux normales GPU 512Â²
demandent 2 Mio RGBA contre 1 Mio RG ; le cache de six textures estime 6 contre
5 Mio. Mais aprÃ¨s restauration, d'anciens uniformes gardent 512 Kio RG par cycle,
soit 2,5 Mio aprÃ¨s cinq, malgrÃ© le GPU libÃ©rÃ©. Le contre-test de nettoyage
historique ramÃ¨ne cette rÃ©tention Ã  zÃ©ro sans teardown, avec 464 assertions et
cinq images identiques. Ce nettoyage reste un adaptateur expÃ©rimental ; voir
`NORMALES_RG8_CHAINE_RENDU_LOCALE_2026-10-11.md`. Aucun gain mÃ©moire natif acquis.

La prochaine action justifiÃ©e est son raccordement isolÃ© au vrai pool de
matÃ©riaux, avec gÃ©nÃ©rations bornÃ©es, rÃ©utilisation, profondeur et contrÃ´le
TypeScript. Le RG seul n'est pas promu ; dÃ©cider d'un APK Diagnostic aprÃ¨s
qualification de cette correction. Le pool GPU de lâ€™Ã©tape 6 et les regroupements
de lâ€™Ã©tape 8 restent conditionnels : pas de duplication ordinaire qualifiÃ©e.
Ne pas reconstruire les APK, relancer les campagnes fermÃ©es ou combiner M pour
contourner les rÃ©sultats. Aucun A53 nÃ©cessaire pour cette suite locale.

Le conducteur local de rÃ©fÃ©rence est assemblÃ© : 12 tests ciblÃ©s et cinq replays
synthÃ©tiques vÃ©rifient les parcours fluiditÃ©/PSS sÃ©parÃ©s, les arrÃªts et la
restauration conditionnelle. Le cas Ã  5,6 ms reste refusÃ© avant toute mesure.
Aucune entrÃ©e native ni conclusion tÃ©lÃ©phone ; raccordement rÃ©el, coÃ»t et
horloges restent ouverts. Voir
[conducteur local](NORMALES_CONDUCTEUR_LOCAL_2026-10-16.md).

Le transport cache aplati est Ã©cartÃ© aprÃ¨s qualification locale du 17 octobre :
neuf tests passent et les sorties restent exactes, mais les 120 contextes
Chromium montrent des rÃ©gressions sur les six cas principaux malgrÃ© un JSON
plus petit. Aucun raccordement, APK ou essai A53 justifiÃ© par cette variante.
Voir [rÃ©sultat nÃ©gatif](NORMALES_CACHE_APLATI_LOCAL_2026-10-17.md).

Le lecteur effectivement compilÃ© est maintenant identifiÃ© et les compteurs
dâ€™Ã©chec sont raccordÃ©s aux deux assemblages Web, sans changer le manifeste
par dÃ©faut ni accÃ©lÃ©rer sa capture. Trois tests Node, neuf tests de modules
par variante, typage complet et deux Web minifiÃ©s passent. Les coÃ»ts natifs
restent ouverts. Voir [rÃ©fÃ©rence raccordÃ©e](NORMALES_REFERENCE_CAPTURE_RACCORDEE_2026-10-17.md).

La prÃ©paration CPU/temps Ã©coulÃ© distingue dÃ©sormais les intersections sur les
donnÃ©es fournies dâ€™une attribution rÃ©elle au processeur. Neuf tests Python
passent ; la trace historique vÃ©rifiÃ©e ne contient pas de donnÃ©es scheduler.
Elle ne permet donc pas dâ€™expliquer le refus Ã  5,6 ms. Aucun nouvel essai A53 ;
voir [limites et prÃ©paration](NORMALES_CPU_TEMPS_ECOULE_LOCAL_2026-10-17.md).

Un appel rÃ©el de la rÃ©fÃ©rence Web minifiÃ©e est dÃ©sormais repÃ©rÃ© dans une trace
navigateur locale, avec PID/TID et deux horloges concordant avec Perfetto.
Seize tests passent ; le bracket inclut les marques et ne donne pas le CPU
exact du snapshot. DisponibilitÃ© WebView/coÃ»t natif ouverts ; aucun A53 ni APK.
Voir [faisabilitÃ© du repÃ©rage](NORMALES_APPEL_TRACE_NAVIGATEUR_LOCAL_2026-10-17.md).

Le contrÃ´le de compatibilitÃ© A53 a rÃ©vÃ©lÃ© un crash natif pendant la demande du schÃ©ma
DevTools. La cause exacte reste ouverte ; cette route est exclue du nouveau contrÃ´le.
Deux lectures minimales rÃ©ussissent sur la WebView 155 du Diagnostic existant, avec
identitÃ© exacte, connexion retirÃ©e et mÃªme processus aprÃ¨s trente secondes. Aucun snapshot
ni trace : les horloges CPU et les gains restent inconnus. Les entrÃ©es natives sont closes
aprÃ¨s leur passage ; voir [compatibilitÃ© WebView](NORMALES_COMPATIBILITE_WEBVIEW_A53_2026-10-17.md).

Le cycle de trace est maintenant vÃ©rifiÃ© sur un navigateur local possÃ©dÃ© : appel unique,
flux bornÃ©, trace d'un autre client prÃ©servÃ©e et rÃ©cupÃ©ration aprÃ¨s accusÃ© de dÃ©marrage
masquÃ©. Vingt et un tests passent. Le bridge du banc est synthÃ©tique ; le raccordement
Android et les coÃ»ts CPU rÃ©els restent ouverts. Voir [cycle de trace local](NORMALES_CYCLE_TRACE_LOCAL_2026-10-17.md).

Le raccordement Ã  identitÃ© exacte est validÃ© localement avec dix-sept tests et un
navigateur rÃ©el synthÃ©tique. Sur A53, l'essai unique s'arrÃªte Ã  la garde de 64
messages pendant l'activation du canal, avant lecture du bridge ou des rÃ©glages.
Le processus reste actif et la connexion temporaire est retirÃ©e. Le refus est
conservÃ© ; aucun coÃ»t natif ni gain nouveau. Voir [identitÃ© Diagnostic](NORMALES_IDENTITE_DIAGNOSTIC_2026-10-17.md).

Un raccordement distinct sans abonnement aux notifications rÃ©ussit ensuite sur
l'A53 : dix messages, deux empreintes de rÃ©glages stables, objet libÃ©rÃ© et connexion
retirÃ©e. Quinze tests locaux et un banc Ã  128 messages valident les gardes sans
augmenter le plafond de 64. La page n'expose pas le bridge ; l'APK installÃ© est
identifiÃ© comme l'entrant restaurÃ© et ne contient pas les marqueurs de la rÃ©fÃ©rence
instrumentÃ©e actuelle dans ses JavaScript publics. PrÃ©parer cette vraie rÃ©fÃ©rence
avant mesure ; aucun gain natif acquis. Voir [raccordement sans notifications](NORMALES_RACCORDEMENT_SANS_NOTIFICATIONS_2026-10-17.md).

Un unique APK de rÃ©fÃ©rence instrumentÃ©e est ensuite prÃ©parÃ© localement : 546
charges natives conservÃ©es, 68 fichiers Web et pack v6 exacts, signature/alignement
et lecture indÃ©pendante vÃ©rifiÃ©s. Le smoke confirme le bridge uniquement en mode
test et le refus simulÃ© Ã  7 ms face Ã  5 ms. L'APK de retour et le certificat commun
sont vÃ©rifiÃ©s ; le conducteur natif avec sauvegarde/profil/restauration reste Ã 
raccorder avant installation et mesure. Aucun accÃ¨s tÃ©lÃ©phone ni gain de performance.
Voir [APK de rÃ©fÃ©rence prÃ©parÃ©](NORMALES_REFERENCE_APK_PREPAREE_2026-10-17.md).

Le retour d'Ã©tat est ensuite raccordÃ© sur fixtures locales : sauvegarde scellÃ©e,
copie vÃ©rifiÃ©e et refus d'Ã©crasement en cas de conflit ou travail encore actif.
Vingt-sept tests et dix sous-processus couvrent notamment une interruption entre
mouvements puis une reprise. Le Web du nouvel APK vÃ©rifie trente rÃ©glages dans
trois contextes et retrouve les chaÃ®nes d'origine. Les installations sont simulÃ©es ;
permissions, auteurs et transfert de donnÃ©es Android restent Ã  raccorder avant
installation native. Aucun A53 ni gain mesurÃ©. Voir [retour d'Ã©tat local](NORMALES_RETOUR_ETAT_LOCAL_2026-10-17.md).

Le catalogue Android et le transfert d'archives sont ensuite prÃ©parÃ©s localement :
trois racines complÃ¨tes, rÃ©ception privÃ©e bornÃ©e et deux inventaires identiques
requis. Vingt-quatre tests passent avec des sous-processus locaux et des donnÃ©es
synthÃ©tiques, notamment contre modifications, omissions, liens et dÃ©passements.
Aucun exÃ©cuteur Android, installation ou restauration native n'est activÃ©. L'accÃ¨s
rÃ©el aux racines, le format tar, les permissions/SELinux et les auteurs restent
Ã  vÃ©rifier sur l'A53 avant le retour Android et la mesure. Aucun gain acquis.
Voir [adaptateur Android local](NORMALES_ADAPTATEUR_ETAT_ANDROID_LOCAL_2026-10-17.md).

Le contrÃ´le A53 en lecture seule confirme ensuite les trois racines, mais rÃ©vÃ¨le
le format Toybox/PAX SELinux rÃ©ellement utilisÃ© et le groupe/mode distincts du
stockage externe. Un lecteur local distinct conserve ces mÃ©tadonnÃ©es ; dix-huit
tests passent, dont les trois vrais en-tÃªtes de dossiers sans fichier utilisateur.
Trois processus isolÃ©s restent non attribuÃ©s ; aucun arrÃªt, backup complet,
installation ou retour Android n'est effectuÃ©. Attribution des auteurs et essai
de retour sur fichiers synthÃ©tiques prÃ©cÃ¨dent toujours la mesure.
Voir [compatibilitÃ© rÃ©elle A53](NORMALES_COMPATIBILITE_DONNEES_A53_2026-10-18.md).

Le rattachement des trois processus isolÃ©s dÃ©signe ensuite des applications
Ã©trangÃ¨res au Diagnostic. Une erreur d'enchaÃ®nement est conservÃ©e : la lecture
native a Ã©tÃ© lancÃ©e malgrÃ© un test local de doublons Ã©chouÃ© ; aucune mutation
n'en rÃ©sulte. Le parseur est corrigÃ© et les mÃ©tadonnÃ©es rejouÃ©es localement, sans
nouvelle tentative native. Dix-huit tests passent. Le test concret de retour
de petits fichiers synthÃ©tiques dans les trois espaces est prÃªt, avec crÃ©ation
exclusive et quarantaines conservÃ©es ; son Ã©criture sur A53 attend l'accord du
propriÃ©taire. Aucun retour de donnÃ©es utilisateur ou gain de performance acquis.
Voir [auteurs et test de retour prÃ©parÃ©](NORMALES_AUTEURS_ANDROID_ET_TEST_RETOUR_PREPARE_2026-10-18.md).

Le test synthÃ©tique est ensuite explicitement autorisÃ© et rÃ©ussit pour l'espace
privÃ© CE : original, stage restaurÃ© et Ã©tat final A sont identiques octet pour
octet, avec quatre fichiers et leurs mÃ©tadonnÃ©es exactes. Il s'arrÃªte avant toute
Ã©criture DE/externe sur une entrÃ©e de processus disparue. L'Ã©chec global reste
conservÃ© ; aucun rejeu natif n'est effectuÃ©. Six tests locaux vÃ©rifient l'analyse
sÃ©parÃ©e de ce succÃ¨s partiel. La reprise des deux autres espaces et le retour
utilisateur complet restent ouverts ; aucun gain de performance acquis.
Voir [retour synthÃ©tique A53 partiel](NORMALES_RETOUR_SYNTHETIQUE_A53_PARTIEL_2026-10-18.md).

Une prÃ©paration locale distincte cible ensuite uniquement DE/externe, avec un
nouveau jeton et sans rejeu CE. Treize tests passent : refus dÃ©taillÃ© mais toujours
strict sur processus disparu, reÃ§us durables par espace et arrÃªt Ã  toute erreur.
Aucun accÃ¨s tÃ©lÃ©phone dans ce lot. Le nouvel essai de deux minutes attend son
accord propre ; aucun retour de donnÃ©es rÃ©elles ni gain de performance acquis.
Voir [reprise DE/externe prÃ©parÃ©e](NORMALES_REPRISE_DE_EXTERNE_PREPAREE_2026-10-18.md).

L'essai DE/externe est ensuite explicitement autorisÃ© et lancÃ© une seule fois.
Le retour synthÃ©tique DE rÃ©ussit : archives original/stage/final identiques et
reÃ§u durable conservÃ© dans le rÃ©sultat global Ã©chouÃ©. Le contrÃ´le suivant refuse
une appartenance des processus modifiÃ©e, avant toute Ã©criture externe. Six tests
locaux vÃ©rifient les preuves ; CE n'est pas rejouÃ©. CE et DE sont donc vÃ©rifiÃ©s
pour les versions testÃ©es, l'espace externe reste ouvert. Aucun gain de fluiditÃ©
ou retour de donnÃ©es utilisateur acquis ; pas de rÃ©essai automatique.
Voir [retour DE A53 partiel](NORMALES_RETOUR_DE_A53_PARTIEL_2026-10-18.md).

L'audit local prÃ©cise ensuite que le prÃ©contrÃ´le externe contenait un candidat
`[tar]` sous l'UID Diagnostic. Son origine et son Ã©tat restent inconnus ; le PID
qui a changÃ© ne peut pas Ãªtre identifiÃ© dans les preuves retenues. Le refus reste
justifiÃ©, sans assouplissement ni nouveau test A53. Le diagnostic gÃ©nÃ©rique peut
Ãªtre prÃ©cisÃ© ultÃ©rieurement sans changer l'admission. Aucun gain de performance.
Voir [audit du blocage des processus](NORMALES_AUDIT_BLOCAGE_PROCESSUS_LOCAL_2026-10-18.md).

Le diagnostic dÃ©taillÃ© est ensuite raccordÃ© dans un conducteur distinct limitÃ©
Ã  l'externe : refus direct de l'identitÃ© Diagnostic, synthÃ¨ses avant/aprÃ¨s Ã  noms
hachÃ©s, PID modifiÃ©s explicitÃ©s et erreurs de journalisation conservÃ©es. Aucun
critÃ¨re n'est assoupli ni lecture native ajoutÃ©e. Dix-huit tests locaux passent ;
le nouvel essai externe est prÃ©parÃ© et attend son accord distinct. CE/DE ne seront
pas rejouÃ©s. Aucun accÃ¨s tÃ©lÃ©phone ou gain de performance dans ce lot.
Voir [garde dÃ©taillÃ©e et essai externe prÃ©parÃ©](NORMALES_GARDE_PROCESSUS_DETAILLEE_PREPAREE_2026-10-18.md).

L'essai externe est explicitement autorisÃ© puis lancÃ© une seule fois. La garde
des processus passe et ses nouvelles synthÃ¨ses sont conservÃ©es. AprÃ¨s trois
mutations, l'archive initiale est refusÃ©e au contrÃ´le SELinux ; aucune restauration
ou reÃ§u externe. Le flux brut refusÃ© manque, donc l'entrÃ©e/Ã©tiquette exacte reste
inconnue. Cinq tests locaux vÃ©rifient l'arrÃªt et ses limites. Pas de rÃ©essai ni
d'assouplissement : CE/DE synthÃ©tiques acquis, externe toujours non qualifiÃ©.
Voir [essai externe refusÃ© au contrÃ´le SELinux](NORMALES_ESSAI_EXTERNE_SELINUX_REFUSE_2026-10-18.md).

Une collecte bornÃ©e avant validation permet ensuite une inspection en lecture
seule du dossier conservÃ©, sans nouveau test de retour. L'archive rÃ©cupÃ©rÃ©e est
identique Ã  celle refusÃ©e : quatre contenus synthÃ©tiques exacts ; les Ã©tiquettes
portent des catÃ©gories absentes du profil attendu. Les groupes et modes des
entrÃ©es diffÃ¨rent aussi du profil uniforme supposÃ© Ã  partir de la racine.
Quatorze tests passent ; le parseur strict n'est pas assoupli. Le refus est donc
expliquÃ©, mais le retour externe reste Ã  qualifier avec un profil prÃ©cisÃ©ment
justifiÃ©. Aucun gain de performance ni restauration rÃ©elle acquis.
Voir [collecte et refus externe expliquÃ©s](NORMALES_ARCHIVE_EXTERNE_REFUS_EXPLIQUE_2026-10-18.md).

Un profil exact est ensuite prÃ©parÃ© uniquement pour les onze entrÃ©es synthÃ©tiques
externes observÃ©es, avec capture de chaque flux avant inventaire. Le parseur
gÃ©nÃ©ral reste inchangÃ© ; toute diffÃ©rence de mÃ©tadonnÃ©es ou de contenu est
refusÃ©e. Trente tests locaux passent, dont 17 contrÃ´les de processus rÃ©utilisÃ©s.
Le nouvel essai externe Ã  dossier neuf attend son accord ; CE/DE sont exclus,
aucun accÃ¨s tÃ©lÃ©phone dans ce lot. Le retour externe et les performances restent
non qualifiÃ©s. Voir [profil externe synthÃ©tique prÃ©parÃ©](NORMALES_PROFIL_EXTERNE_SYNTHETIQUE_PREPARE_2026-10-18.md).

L'essai corrigÃ© est ensuite autorisÃ© et exÃ©cutÃ© une fois : le retour synthÃ©tique
externe rÃ©ussit, cinq captures sont conservÃ©es et les archives A initiale/stage/
finale sont identiques. Le reÃ§u de retour reste dans le rÃ©sultat Ã©chouÃ© : la garde
finale refuse un candidat `[tar]` sous l'UID Diagnostic, d'origine et d'Ã©tat inconnus.
Cinq tests locaux vÃ©rifient les preuves, sans rÃ©essai. CE/DE/externe sont ainsi
acquis sur leurs petits fichiers synthÃ©tiques et versions testÃ©es ; l'essai global,
le verrouillage des auteurs, le retour des donnÃ©es rÃ©elles et les performances
restent non qualifiÃ©s. Voir [retour externe et garde finale](NORMALES_RETOUR_EXTERNE_VERIFIE_GARDE_FINALE_REFUSEE_2026-10-18.md).

Le lecteur descriptif de l'Ã©tat des processus est ensuite validÃ© par 16 tests
locaux, sans modifier les gardes ni relancer l'essai. L'unique lecture A53
s'arrÃªte sur tÃ©lÃ©phone verrouillÃ© aprÃ¨s modÃ¨le et politique de verrouillage :
aucune liste de processus ni Ã©tat lu, nombre de candidats indisponible.
Le dÃ©verrouillage est demandÃ© pour une observation distincte en lecture seule.
L'Ã©tat historique du PID 15443 reste inconnu ; aucune admission ou qualification
de performance nouvelle. Voir [lecteur et arrÃªt sur verrouillage](NORMALES_ETAT_PROCESSUS_LECTURE_SEULE_2026-10-18.md).

AprÃ¨s confirmation du dÃ©verrouillage, une observation distincte avec les six
sources identiques rÃ©ussit : dix lectures, deux listes, aucun candidat direct
Diagnostic observÃ©. Aucun `stat`/`status` nÃ©cessaire, aucun changement tÃ©lÃ©phone.
La lecture courante est close ; l'origine et l'Ã©tat historiques de `[tar]`
restent inconnus. Les propriÃ©taires isolÃ©s ne sont pas qualifiÃ©s par ce lecteur,
la garde reste inchangÃ©e et l'ancien essai reste refusÃ©. Voir
[observation A53 dÃ©verrouillÃ©](NORMALES_ETAT_PROCESSUS_A53_DEVERROUILLE_2026-10-18.md).

L'analyse suivante identifie que le code zÃ©ro du client `exec-in`/`exec-out`
ne suffit pas Ã  qualifier le retour de la commande Android. Un prototype pur
prÃ©pare une supervision `shell_v2` avec accusÃ© de fin, sÃ©paration des sorties,
ordre et journal avant suite ; les seize commandes internes restent identiques.
Seize tests passent en local, dont quatre dans un shell rÃ©el avec commandes
Android simulÃ©es. Aucun transport natif livrÃ© ni garde changÃ©e ; ancien `[tar]`
toujours inexpliquÃ©. L'audit des preuves de capture ne fournit pas de cause du
5,6 ms ; plafond 5 ms, campagne close et variante aplatie rejetÃ©e conservÃ©s.
Voir [supervision locale et limites](NORMALES_SUPERVISION_COMMANDES_LOCALE_2026-10-18.md).

Le raccordement local au transport bornÃ© est ensuite validÃ© par 31 tests,
avec ADB interdit par le harnais. Flux, dÃ©lais, interruptions, concurrence
jusqu'au reÃ§u et journal tardif sont contrÃ´lÃ©s. Six scÃ©narios rÃ©utilisent le
contrÃ´leur, le parseur synthÃ©tique et la garde inchangÃ©s : retour A virtuel,
captures avant analyse et refus final conservant le reÃ§u sans succÃ¨s global.
Aucun lanceur natif ni accÃ¨s tÃ©lÃ©phone ; shell Android, annulation distante,
verrouillage global et retour rÃ©el restent ouverts. Suite : prÃ©parer un contrÃ´le
Android en lecture seule avant tout nouvel essai de fichiers. Voir
[transport supervisÃ© local](NORMALES_TRANSPORT_SUPERVISE_LOCAL_2026-10-18.md).

Un pilote Android distinct en lecture seule est dÃ©sormais prÃ©parÃ© et validÃ©
par 45 tests locaux, avec ADB rÃ©el interdit par le harnais. Neuf sources et le
SDK sont Ã©pinglÃ©s ; une unique lecture supervisÃ©e `id -u`, encadrÃ©e par onze
lectures de mÃ©tadonnÃ©es au maximum, est prÃ©vue sous 45 secondes. Transport et
gardes conservÃ©s, aucune commande de fichier ou d'installation. Le pilote n'est
pas encore exÃ©cutÃ© sur l'A53 ; aucun nouveau rÃ©sultat Android ou de performance.
Voir [pilote supervisÃ© en lecture seule](NORMALES_PILOTE_SUPERVISE_LECTURE_SEULE_PREPARE_2026-10-18.md).

Le pilote prÃ©parÃ© est ensuite lancÃ© une fois depuis `c882dffd`, mais s'arrÃªte
dÃ¨s la lecture du modÃ¨le : ADB ne trouve pas l'A53. Un Ã©vÃ©nement, aucun rÃ©sultat
de lecture tÃ©lÃ©phone, aucun UID supervisÃ© ou processus lu, aucun rÃ©essai.
L'absence du tÃ©lÃ©phone est identifiÃ©e par taille et SHA exacts du message ADB.
Les candidats restent inconnus ; la rÃ©servation est consommÃ©e et conservÃ©e.
Reprise seulement aprÃ¨s confirmation du branchement, dans une nouvelle rÃ©servation
Ã  sources identiques et nonce neuf. Voir [arrÃªt A53 absent](NORMALES_PILOTE_SUPERVISE_A53_ABSENT_2026-10-18.md).

AprÃ¨s confirmation du branchement, une rÃ©servation distincte Ã  neuf sources
identiques rÃ©alise neuf lectures de mÃ©tadonnÃ©es et la commande UID supervisÃ©e.
Les sorties se terminent/code hÃ´te zÃ©ro, mais UID et accusÃ© ont des fins CRLF,
confirmÃ©es par tailles et SHA, face au contrat LF strict. Le pilote reste refusÃ©,
aucune liste aprÃ¨s ni normalisation/rÃ©essai. Suite locale : contrat de texte
limitÃ© et preuve distincte de conservation binaire avant tout transport d'archives.
Aucun gain moteur ou restauration rÃ©elle acquis. Voir
[retour CRLF sur l'A53](NORMALES_PILOTE_SUPERVISE_RETOUR_CRLF_2026-10-18.md).

La correction locale du contrat texte passe 55 tests : l'UID fixe et son accusÃ©
doivent Ãªtre tous deux LF ou tous deux CRLF, sans rÃ©Ã©criture des octets. Les
archives gardent leur contrat strict ; les sources et l'Ã©chec A53 antÃ©rieurs
restent intacts. Aucun accÃ¨s tÃ©lÃ©phone. Le contrÃ´le en lecture seule corrigÃ©
est prÃ©parÃ© dans un lot neuf ; transport binaire natif, restauration rÃ©elle et
performances restent non qualifiÃ©s. Voir
[contrÃ´le texte local](NORMALES_CONTROLE_TEXTE_LF_CRLF_LOCAL_2026-10-18.md).

Le contrÃ´le corrigÃ© passe ensuite sur l'A53 : onze lectures de mÃ©tadonnÃ©es et
une lecture UID supervisÃ©e en environ 1,8 s, UID et accusÃ© CRLF exacts, code zÃ©ro
et fins de transport observÃ©es. Aucun candidat Diagnostic direct ; quatre
candidats isolÃ©s identiques avant/aprÃ¨s, sans attribution de propriÃ©taire.
Dix-sept fichiers natifs conservÃ©s, sans Ã©criture tÃ©lÃ©phone ni rÃ©essai.
Suite locale : qualification distincte du transport binaire ; restauration
rÃ©elle et performances toujours non qualifiÃ©es. Voir
[contrÃ´le texte A53](NORMALES_CONTROLE_TEXTE_A53_2026-10-18.md).

Un chemin binaire direct est ensuite prÃ©parÃ© en local : 80 tests passent, ADB
et connexions rÃ©seau interdits. Le pilote n'autorise qu'un UID et 1 035 octets
littÃ©raux Ã©mis en mÃ©moire ; aucune archive ni donnÃ©e utilisateur. Les neuf
sources antÃ©rieures sont identiques, les plafonds et gardes restent stricts.
Un contrÃ´le A53 distinct est prÃªt, sans rÃ©servation native ni exÃ©cution dans
ce lot. Archives, restauration rÃ©elle et performances restent non qualifiÃ©es.
Voir [transport binaire local](NORMALES_TRANSPORT_BINAIRE_LOCAL_2026-10-18.md).

Le contrÃ´le binaire distinct passe ensuite sur l'A53 : 1 041 octets exacts
(UID et 1 035 octets synthÃ©tiques), accusÃ© LF de 110 octets, quatre paquets,
sortie distante zÃ©ro et EOF observÃ©. Onze lectures de mÃ©tadonnÃ©es, environ
2,0 s au total ; aucun candidat Diagnostic direct, trois isolÃ©s stables et
non attribuÃ©s. Dix-sept fichiers natifs conservÃ©s, sans fichier utilisateur
lu/modifiÃ© ni rÃ©essai. Suite locale : entrÃ©e binaire et contrats d'archives ;
sauvegarde/restauration rÃ©elle et performances restent non qualifiÃ©es. Voir
[sÃ©quence binaire A53](NORMALES_TRANSPORT_BINAIRE_A53_2026-10-18.md).

La suite locale valide l'entrÃ©e binaire et un contrat d'archive : 101 tests
passent, rÃ©seau/ADB/extraction interdits. Envoi/rÃ©ception simultanÃ©s malgrÃ© des
tampons limitÃ©s, 21 515 octets exacts dont un TAR synthÃ©tique de 20 Ko ; onze
entrÃ©es et leurs contenus/mÃ©tadonnÃ©es sont vÃ©rifiÃ©s sans extraction. Onze
sources antÃ©rieures intactes, trois ajoutÃ©es, parseur conservÃ©. Un aller-retour
A53 par `cat` est prÃªt, non exÃ©cutÃ©. CrÃ©ation/extraction Android, restauration
rÃ©elle et performances restent non qualifiÃ©es. Voir
[entrÃ©e et archives locales](NORMALES_ENTREE_BINAIRE_ARCHIVES_LOCAL_2026-10-18.md).

L'aller-retour connu passe ensuite sur l'A53 : 21 515 octets envoyÃ©s,
21 521 reÃ§us avec UID, TAR 20 Ko et onze entrÃ©es exactes ; six paquets d'entrÃ©e,
envoi terminÃ©, accusÃ© LF et sortie distante zÃ©ro, aucun travail en attente.
Onze mÃ©tadonnÃ©es et un Ã©change en environ 1,8 s, aucun candidat Diagnostic
direct, trois isolÃ©s stables et non attribuÃ©s. Dix-sept preuves natives
conservÃ©es ; aucun fichier utilisateur lu/modifiÃ© ni extraction. Suite locale :
raccordement au contrÃ´leur d'archives et qualification distincte de crÃ©ation/
extraction ; restauration rÃ©elle et performances restent ouvertes. Voir
[aller-retour A53](NORMALES_ALLER_RETOUR_ARCHIVE_A53_2026-10-18.md).

Le transfert est ensuite raccordÃ© localement au contrÃ´leur synthÃ©tique inchangÃ© :
122 tests passent, dont le cycle de seize Ã©changes et cinq captures durables.
Capture brute et admission prÃ©cÃ¨dent l'Ã©tape suivante ; le retour rÃ©utilise les
octets capturÃ©s, mÃªme avec une sÃ©rialisation diffÃ©rente. Erreurs et gardes
finales refusent la suite tout en conservant les reÃ§us valides. Dix-neuf
scÃ©narios simulÃ©s, aucun rÃ©seau/tÃ©lÃ©phone/extraction. Suite locale : prÃ©parer
le pilote Android distinct ; crÃ©ation/extraction native, restauration rÃ©elle
et performances restent ouvertes. Voir
[contrÃ´leur raccordÃ©](NORMALES_CONTROLEUR_ARCHIVES_WIRE_LOCAL_2026-10-18.md).

Le pilote Android distinct de crÃ©ation/extraction est maintenant prÃ©parÃ© :
146 tests locaux passent, dix-huit sources et trois dÃ©pendances Ã©pinglÃ©es,
seize opÃ©rations/cinq archives, contrÃ´les avant et aprÃ¨s bornÃ©s Ã  24 lectures.
Les archives brutes prÃ©cÃ¨dent lâ€™analyse ; erreurs et refus finaux interdisent
la rÃ©ussite globale, mÃªme si le retour synthÃ©tique est constatÃ©. Aucun accÃ¨s
au tÃ©lÃ©phone dans cette prÃ©paration. Le nouvel essai dâ€™Ã©criture synthÃ©tique
nÃ©cessite son accord distinct ; aucune rÃ©servation Android crÃ©Ã©e ou ancienne
campagne rejouÃ©e. CrÃ©ation/extraction native et restauration rÃ©elle restent
Ã  qualifier. Voir [pilote prÃ©parÃ©](NORMALES_PILOTE_ARCHIVES_WIRE_PREPARE_2026-10-18.md).

Lâ€™essai synthÃ©tique autorisÃ© de ce pilote a ensuite Ã©tÃ© exÃ©cutÃ© une seule fois
sur lâ€™A53 : onze opÃ©rations et trois archives natives exactes rÃ©ussissent,
puis lâ€™extraction A dans `stage` Ã©choue Ã  lâ€™Ã©tape 12 aprÃ¨s 4,185 s. ArrÃªt sans
rÃ©essai, Ã©tapes suivantes ou contrÃ´le final ; aucun retour initial rÃ©alisÃ©.
Les dossiers synthÃ©tiques et 53 preuves natives sont conservÃ©s. Le code prÃ©cis
et stderr dâ€™Ã©chec manquent : la cause exacte nâ€™est pas attribuÃ©e. Suite locale :
conserver ces diagnostics avant toute nouvelle question native. Restauration
rÃ©elle, garde globale et performances restent non qualifiÃ©es. Voir
[essai A53 arrÃªtÃ©](NORMALES_PILOTE_ARCHIVES_WIRE_A53_2026-10-18.md).

Le journal dâ€™erreur est ensuite enrichi dans un codec distinct, en local :
187 tests passent, dont le refus simulÃ© Ã  lâ€™Ã©tape 12 aprÃ¨s trois captures.
Code distant observÃ©, stderr exact bornÃ© et prÃ©fixes tronquÃ©s sont conservÃ©s
sans modifier lâ€™admission des commandes. Les gardes, Ã©chÃ©ances et erreurs
concurrentes restent bloquantes. Aucun accÃ¨s tÃ©lÃ©phone ou nouvel essai natif ;
la cause de lâ€™ancien refus demeure inconnue. Le diagnostic natif ciblÃ© reste
Ã  prÃ©parer. Voir [journal dâ€™erreur local](NORMALES_JOURNAL_ERREURS_WIRE_LOCAL_2026-10-18.md).

Le diagnostic natif ciblÃ© est dÃ©sormais prÃ©parÃ© en lecture seule : aide tar,
puis liste du seul TAR synthÃ©tique capturÃ©, sans extraction, chemin de sortie
ou crÃ©ation de dossier Android. 206 tests locaux passent ; vingt-trois sources,
trois dÃ©pendances et lâ€™entrÃ©e exacte sont Ã©pinglÃ©es. Les sorties sont conservÃ©es
avant analyse et les erreurs gardent code/stderr. Enveloppe dâ€™une minute,
contrÃ´les complets avant/aprÃ¨s, aucun accÃ¨s A53 dans cette prÃ©paration.
Ce contrÃ´le distinguera options/lecture de la restitution des mÃ©tadonnÃ©es,
qui restera non qualifiÃ©e mÃªme si la lecture rÃ©ussit. Voir
[diagnostic de lecture prÃ©parÃ©](NORMALES_DIAGNOSTIC_TAR_LECTURE_PREPARE_2026-10-18.md).

Le 19 octobre, ce contrÃ´le de lecture a rÃ©ussi une seule fois sur lâ€™A53 en
4,047 s : aide Toybox 0.8.12-android, options annoncÃ©es, liste exacte des onze
entrÃ©es du TAR avec la combinaison prÃ©vue, contrÃ´les complets avant/aprÃ¨s.
22 lectures de mÃ©tadonnÃ©es et quatre connexions ; 41 preuves conservÃ©es.
Aucune crÃ©ation/extraction de fichier tÃ©lÃ©phone ou reprise de lâ€™ancien essai.
Les options et la lecture de ce TAR sont observÃ©es compatibles en mode liste ;
le chemin dâ€™extraction et ses mÃ©tadonnÃ©es restent Ã  isoler. Voir
[lecture A53 rÃ©ussie](NORMALES_DIAGNOSTIC_TAR_LECTURE_A53_2026-10-19.md).

Lâ€™analyse locale suivante confirme lâ€™Ã©galitÃ© de contenu et mÃ©tadonnÃ©es entre
le TAR initial et la capture native ; la cause de lâ€™extraction nâ€™est pas prouvÃ©e.
Une question distincte est prÃ©parÃ©e : un petit fichier tÃ©moin puis le mÃªme
fichier avec un label PAX ajoutÃ©, mÃªmes options --selinux/restrict/numeric-owner,
dans deux destinations neuves. TÃ©moin capturÃ© et admis avant second cas,
arrÃªt au premier refus avec code/message. 225 tests locaux passent ; sept
opÃ©rations dans une minute sont prÃ©parÃ©es, aucune nâ€™est exÃ©cutÃ©e sur A53.
Cet essai dâ€™Ã©criture requiert son accord distinct. Voir
[isolation du label prÃ©parÃ©e](NORMALES_ISOLATION_LABELS_PREPAREE_2026-10-19.md).

Lâ€™essai ciblÃ© ensuite autorisÃ© est consommÃ© en 3,448 s : le tÃ©moin sans label
PAX est extrait puis admis, toutes mÃ©tadonnÃ©es de rÃ©fÃ©rence comprises. Le cas
avec label de fichier Ã©choue Ã  lâ€™Ã©tape 6, code 1 : `setfscreatecon â€¦ Permission denied`.
ArrÃªt immÃ©diat, aucun rÃ©essai ni contrÃ´le final, fichiers conservÃ©s ; Ã©tat du
second dossier/processus aprÃ¨s erreur non observÃ©. Cette mÃ©thode stricte
dâ€™application des labels est refusÃ©e dans ce contexte externe Diagnostic.
La cause historique Ã  onze entrÃ©es reste non prouvÃ©e. Revoir localement le
contrat et la mÃ©thode avant toute restauration rÃ©elle ou comparaison qui en
dÃ©pend. Voir [refus natif isolÃ©](NORMALES_ISOLATION_LABELS_A53_2026-10-19.md).

La revue du contrat conserve ces critÃ¨res et nâ€™admet pas lâ€™hÃ©ritage des labels
comme retour gÃ©nÃ©ral. Une piste de conservation des arbres originaux est cadrÃ©e
pour un modÃ¨le local : identitÃ©/montage, primitive sans copie ni Ã©crasement,
auteurs exclus, Ã©tats intermÃ©diaires et reprise. Elle ne constitue pas encore
un retour Android ; retenir les originaux ne remplace pas une sauvegarde
indÃ©pendante restorable. Aucun nouveau test tÃ©lÃ©phone, APK ou gain acquis.
Voir [contrat de retour revu](NORMALES_CONTRAT_RETOUR_REVU_2026-10-19.md).

Le modÃ¨le abstrait des originaux passe ensuite 19 tests et 36 coupures : 24
reprises exactes sans mouvement dupliquÃ©, 12 intentions ambiguÃ«s retenues sans
rÃ©essai. Copies dÃ©guisÃ©es et dÃ©rives sont refusÃ©es. Une perte dâ€™original confirme
que les dÃ©placements seuls ne fournissent pas un retour indÃ©pendant : piste
non admise comme solution autonome, aucun pilote A53 Ã  prÃ©parer sur cette base.
Suite locale : cadrer un environnement dâ€™essai distinct sans donnÃ©es existantes
Ã  restaurer, avec identitÃ©/jeu reproductible/coÃ»t disque Ã  vÃ©rifier. Aucun APK,
effacement ou installation dÃ©cidÃ©. Voir [modÃ¨le et dÃ©cision](NORMALES_ORIGINAUX_MODELE_LOCAL_2026-10-19.md).

Le 20 octobre, le banc distinct est cadrÃ© localement : nom proposÃ© SunTrail Banc,
identifiant `com.suntrail.threejs.benchmark`, une seule application supplÃ©mentaire
au plus, deux variantes avec donnÃ©es neuves reproductibles. Une nouvelle identitÃ©
native et des exclusions OAuth/imports/cloud/transfert restent Ã  prÃ©parer et
vÃ©rifier ; les APK Diagnostic existants ne conviennent pas. Pack v6 et critÃ¨res
de comparaison restent inchangÃ©s, plafond 5 ms compris. Audit ZIP/disque sans
build, copie ou tÃ©lÃ©phone ; les pics Gradle et la place A53 restent inconnus.
Voir [cadrage du banc sÃ©parÃ©](NORMALES_BANC_ISOLE_CADRAGE_2026-10-20.md).

Les configurations du petit projet de banc sont ensuite gÃ©nÃ©rÃ©es : identitÃ©
distincte, activitÃ© de rendu et quatre plugins, manifeste launcher seul,
retraits de permissions et exclusions de transfert, sorties sÃ©parÃ©es/verrouillÃ©es.
15 tests statiques et parsing non exÃ©cutant de trois scripts Gradle passent.
La construction reste fermÃ©e ; aucun Gradle/APK/tÃ©lÃ©phone. Fusion native,
navigation/effets externes, compatibilitÃ© Web et donnÃ©es reproductibles restent
Ã  qualifier. Inventorier caches et sources natives avant la premiÃ¨re Ã©valuation.
Voir [configurations locales](NORMALES_BANC_CONFIG_LOCAL_2026-10-20.md).

Le 20 octobre, la fusion rÃ©elle hors ligne du manifeste du banc rÃ©ussit dÃ¨s le
premier essai en 22,309 secondes. Le rÃ©sultat conserve l'identitÃ© distincte,
l'unique activitÃ© de lancement et deux permissions seulement ; le fournisseur
AndroidX non exportÃ© et le rÃ©cepteur ProfileInstaller protÃ©gÃ© par DUMP sont
explicitement recensÃ©s. Les 154 empreintes de sources/ressources et les 13
configurations sont vÃ©rifiÃ©es, avec sorties et cache de projet dÃ©diÃ©s. Aucun
APK, compilation Java ou accÃ¨s au tÃ©lÃ©phone ; aucune conclusion supplÃ©mentaire
sur la performance. Restent la compilation de la coque, les politiques Web et
les Ã©tats synthÃ©tiques reproductibles avant un essai A53. Rapport :
`NORMALES_BANC_MANIFESTE_LOCAL_2026-10-20.md` ; archive
`experiments/isolated-bench-manifest-local-2026-10-20/manifest.json`.

Le 20 octobre, la coque native du banc compile hors ligne : activitÃ© et modules
Java/Kotlin en 25,062 secondes, puis liaison des ressources sÃ©parÃ©e en 19,799
secondes. La classe rÃ©elle et l'archive de ressources sont inspectÃ©es et
Ã©pinglÃ©es ; le manifeste XML reste identique au lot prÃ©cÃ©dent. Deux omissions
des gardes prÃ©alables de tÃ¢ches de navigation sont corrigÃ©es avec refus
conservÃ©s. Aucun APK, accÃ¨s tÃ©lÃ©phone ou nouveau rÃ©sultat de performance.
Restent les politiques WebView/Intent, les voies de sauvegarde/transfert et les
initialisations/donnÃ©es Web reproductibles avant un futur banc installable.
Rapport : `NORMALES_BANC_COMPILATION_LOCAL_2026-10-20.md` ; archive
`experiments/isolated-bench-compile-local-2026-10-20/manifest.json`.

Le 20 octobre, un verrou natif propre au banc est prÃ©parÃ© et compilÃ© : 137
contrÃ´les Java sur API simulÃ©es passent, puis vraie compilation Android et
liaison des ressources hors ligne en 21,808 secondes. Navigations locales,
racine de fichiers fixe, Intent launcher seulement et refus des fenÃªtres/
sÃ©lecteurs sont couverts ; DisableDeploy=true est vÃ©rifiÃ© dans le XML compilÃ©.
Le manifeste reste identique et aucun APK/tÃ©lÃ©phone n'est utilisÃ©. L'audit du
dÃ©marrage produit recense 22 sites conditionnels Ã  exclure ou remplacer :
mode=test ne suffit pas Ã  un banc isolÃ©. Une entrÃ©e Web dÃ©diÃ©e avec Ã©tat
synthÃ©tique dÃ©terministe et chargement local rÃ©el reste la prochaine Ã©tape.
Les API natives, callbacks Android et mesures de performance restent non
qualifiÃ©s Ã  l'exÃ©cution. Rapport : `NORMALES_BANC_NAVIGATION_LOCAL_2026-10-20.md` ;
archive `experiments/isolated-bench-navigation-local-2026-10-20/manifest.json`.

Le 20 octobre, une entrÃ©e Web dÃ©diÃ©e rend quatre vraies tuiles synthÃ©tiques
sans importer les comptes, achats ou gestionnaire de packs. Tile, worker et
shaders restent rÃ©els ; seule la lecture des donnÃ©es est remplacÃ©e. Les sept
cas Chromium locaux passent et deux dÃ©marrages finaux sÃ©quentiels donnent des
pixels/captures strictement identiques. Le nÃ©gatif initial en parallÃ¨le reste
conservÃ©, sans tolÃ©rance ajoutÃ©e. TypeScript et contrÃ´les du banc passent.
Ce lot ne qualifie ni le pack Suisse, ni la paire A/candidat, ni la WebView
Android, ni les performances. La suite est de prÃ©parer les extraits rÃ©els v6
avec Ã©lÃ©vations parentes et la paire Ã©quivalente, toujours en local. Aucun APK
ou accÃ¨s tÃ©lÃ©phone. Rapport : NORMALES_BANC_WEB_LOCAL_2026-10-20.md ; archive
experiments/isolated-bench-web-local-2026-10-20/manifest.json.

Le 20 octobre, la paire Web rÃ©fÃ©rence RGBA/candidat RG8 connu passe 14 cas
sur des extraits exacts du pack Suisse v6, sans copie du pack. Quatre couleurs
256 et leur parent d'Ã©lÃ©vation 512 au z12 totalisent 184350 octets ; le vrai
worker rÃ©Ã©chantillonne vers z14. Hauteurs, composantes RG des normales et
pixels rendus sont strictement Ã©gaux sur quatre dÃ©marrages neufs. Neuf overlays
(huit diffÃ©rences d'exÃ©cution) sont bornÃ©s et le typage canonique passe.
Ce scÃ©nario local fixe/sÃ©quentiel n'est pas une mesure de performance native :
hashes/readbacks lourds, cycles de vie, ombres, froid/chaud, lecture native du
pack et WebView restent Ã  qualifier. La suite sÃ©pare admission et mesure puis
vÃ©rifie crÃ©ation/libÃ©ration/reprise ; aucun APK ou tÃ©lÃ©phone. Rapport :
NORMALES_BANC_PAIRE_REELLE_LOCAL_2026-10-20.md ; archive
experiments/isolated-bench-pair-local-2026-10-20/manifest.json.

Le 20 octobre, les cycles du banc local sÃ©parent prÃ©paration, capture et fenÃªtre
de rendu : six cycles et vingt refus attendus sont contrÃ´lÃ©s. Les quatre scÃ¨nes
neuves/aprÃ¨s Ã©viction sont identiques Ã  la rÃ©fÃ©rence ; les deux reprises cache
diffÃ¨rent chacune de 37 pixels, de faÃ§on identique dans les deux variantes, et
sont refusÃ©es avant toute fenÃªtre. Les textures du cache et les gÃ©omÃ©tries se
libÃ¨rent ; une table DFG interne d'Ã©clairage 16x16 reste stable. La suite locale
vise la cause de cet Ã©cart de reprise ; aucune performance Android n'est admise.
Les 2015 tests passent, mais le contrÃ´le de format global signale sept fichiers
produit prÃ©existants inchangÃ©s. Voir [cycles et fenÃªtres](NORMALES_BANC_CYCLES_LOCAL_2026-10-20.md).

Le 20 octobre, la cause locale des 37 pixels est Ã©tablie : le tri des meshes
opaques par matÃ©riau inverse leur ordre aprÃ¨s rÃ©emploi LIFO du pool. Soixante
rendus contrÃ´lÃ©s Ã©changent puis restaurent exactement les deux images sans
changer les ressources. Un pilote sÃ©parÃ© impose le mÃªme ordre de tuiles aux
deux variantes : six cycles et vingt refus passent, avec Ã©galitÃ© stricte des
images Ã  neuf, en cache et aprÃ¨s Ã©viction. Le produit reste inchangÃ© et aucune
performance Android n'est dÃ©duite. La suite est la prÃ©paration locale des assets
dans la coque distincte. Voir [ordre de rendu du banc](NORMALES_ORDRE_RENDU_BANC_LOCAL_2026-10-20.md).

Le 20 octobre, les assets du pilote corrigÃ© sont prÃ©parÃ©s sans modification dans
deux projets locaux de mÃªme identitÃ© benchmark. Quatorze cas nÃ©gatifs et 154
vÃ©rifications du vrai filtre Java passent. Douze cycles Chromium, dont un modÃ¨le
du cÅ“ur de pont Android, gardent des images strictement identiques ; aucun message
plugin n'y est observÃ©. Aucune fusion Gradle ni WebView rÃ©elle n'est exÃ©cutÃ©e :
isolation native et performance restent ouvertes. La suite locale est la fusion
revue des assets/ressources, sans APK. Voir [assets du banc](NORMALES_ASSETS_BANC_LOCAL_2026-10-20.md).

Le 20 octobre, la fusion Android rÃ©elle des assets et ressources rÃ©ussit dans
deux nouvelles capsules hors ligne : 88 tÃ¢ches chacune, sans tÃ¢che ou sortie
hors pÃ©rimÃ¨tre. Les 22 assets attendus sont exacts, et les 406 entrÃ©es compilÃ©es
ainsi que le manifeste correspondent Ã  la coque prÃ©cÃ©dente ; DisableDeploy et
l'origine locale sont vÃ©rifiÃ©s. Aucun APK/AAB/DEX ni tÃ©lÃ©phone. Les preuves Web
prÃ©cÃ©dentes restent valides, puisque leurs octets sont inchangÃ©s. La suite locale
prÃ©pare la construction debug du banc ; runtime Android et performance restent
ouverts. Voir [fusion Android](NORMALES_ASSETS_FUSION_ANDROID_LOCAL_2026-10-20.md).

Le 20 octobre, les deux APK debug du banc sont construits et vÃ©rifiÃ©s : environ
8,1 Mo chacun, mÃªme identitÃ© distincte et clÃ© locale dÃ©diÃ©e, signatures et
alignements valides. Les 22 assets et 406 ressources restent exacts ; leurs dix
DEX sont identiques et ne contiennent pas les services produit REC/guidage/GPX.
Aucun tÃ©lÃ©phone ou installation. La suite utile est un premier contrÃ´le Android
avec la rÃ©fÃ©rence seulement, aprÃ¨s lecture de l'A53 et accord distinct pour cette
nouvelle application. Fonctionnement WebView et performances restent ouverts.
Voir [APK du banc](NORMALES_APK_BANC_LOCAL_2026-10-20.md).

### 20 octobre â€” premier Banc natif sur A53 : installation rÃ©ussie, contrÃ´le refusÃ©

La rÃ©fÃ©rence SunTrail Banc a Ã©tÃ© installÃ©e et lancÃ©e une fois avec accord explicite.
Android/WebGL2 sont confirmÃ©s, mais la prÃ©paration s'arrÃªte avant tout terrain :
la sonde d'Ã©clairage dÃ©clare zÃ©ro texture contre une attendue localement. Aucun
Ã©chantillon de performance, candidat ou rÃ©initialisation. Les identitÃ©s des quatre
autres installations sont inchangÃ©es ; leurs donnÃ©es n'ont pas Ã©tÃ© ciblÃ©es et
n'ont pas fait l'objet d'une preuve d'intÃ©gritÃ© octet par octet. Les redirections
de lecture ont Ã©tÃ© retirÃ©es. Prochaine Ã©tape locale : rÃ©parer cette hypothÃ¨se
d'allocation sans assouplir les contrÃ´les d'image ou le budget de capture.
L'Ã©valuation Android complÃ¨te reste ouverte. Voir le
[premier essai Banc A53](NORMALES_PREMIER_BANC_A53_2026-10-20.md).

### 20 octobre â€” correction locale du contrÃ´le d'Ã©clairage

Une copie du pilote Ã©claire explicitement sa sonde et vÃ©rifie le sampler DFG,
son allocation GPU et sa rÃ©utilisation par les quatre tuiles. Le compte strict
reste une texture aprÃ¨s libÃ©ration de la sonde. Six cycles rÃ©fÃ©rence/candidat
gardent exactement les images admises, vingt gardes de phase et six gardes de
ressources refusent les cas invalides, sans travail lourd dans les fenÃªtres.
Les 2015 tests produit, TypeScript et lint passent ; le contrÃ´le global conserve
ses sept Ã©checs de formatage prÃ©existants. Aucun APK ou accÃ¨s A53 dans ce lot.
La cause prÃ©cise de l'Ã©cart natif reste hypothÃ©tique et le nouveau contrÃ´le
n'est pas encore qualifiÃ© sur A53. Suite locale : prÃ©parer et vÃ©rifier les APK
actualisÃ©s. Voir le [contrÃ´le d'Ã©clairage](NORMALES_CONTROLE_ECLAIRAGE_BANC_LOCAL_2026-10-20.md).

### 20 octobre â€” deux APK du banc Ã©clairÃ© prÃªts

RÃ©fÃ©rence et candidat recompilÃ©s hors ligne avec les assets validÃ©s, sans accÃ¨s
au tÃ©lÃ©phone. Signature dÃ©diÃ©e rÃ©utilisÃ©e, DEX identiques aux anciens APK,
21 assets et 406 ressources exacts, alignement et configuration vÃ©rifiÃ©s. Le lot
ajoute environ82Mio, sans copie du pack dans Git. L'ancien lecteur de contenu a
Ã©tÃ© corrigÃ© pour inclure le fichier Capacitor dÃ©jÃ  Ã©pinglÃ©, sans changer les APK.
Les six cycles Web et 2015 tests produit restent valides ; la qualification A53
du contrÃ´le corrigÃ© reste ouverte. Suite : accord de mise Ã  jour de la rÃ©fÃ©rence
Banc seule, puis contrÃ´le initial du rendu sans rÃ©initialisation. Voir les
[APK du banc Ã©clairÃ©](NORMALES_APK_ECLAIRAGE_BANC_LOCAL_2026-10-20.md).

### 20 octobre â€” rÃ©fÃ©rence Ã©clairÃ©e : terrain confirmÃ© sur A53

Une mise Ã  jour du seul Banc, autorisÃ©e explicitement, charge les quatre tuiles.
La sonde d'Ã©clairage est active et allouÃ©e ; le framebuffer et une capture Android
inspectÃ©e confirment le terrain. Une capture WebView initialement uniforme est
conservÃ©e comme preuve insuffisante. Aucun candidat, reset, suppression de cache
ou Ã©chantillon de performance. IdentitÃ©s des quatre autres SunTrail inchangÃ©es.
Deux caches propres au Banc sont apparus, dont quatre images couleur de fixtures ;
le pilote exigeant une origine vide, la reprise doit Ãªtre traitÃ©e en local sans
effacement avant comparaison. Aucun nouveau dÃ©marrage provoquÃ©. La vitesse et
la qualification complÃ¨te restent ouvertes. Voir le [rendu A53](NORMALES_BANC_ECLAIRE_A53_2026-10-20.md).

### 21 octobre â€” reprises du Banc validÃ©es en local, APK prÃªts

L'admission reconnaÃ®t dÃ©sormais uniquement les quatre couleurs de fixtures et
leurs mÃ©tadonnÃ©es exactes, sans suppression de cache. Une origine vide permet
le rendu mais interdit les fenÃªtres comparatives. Quatre reprises sur la mÃªme
origine, rÃ©fÃ©rence/rÃ©fÃ©rence/candidat/rÃ©fÃ©rence, gardent empreinte et images
identiques ;19 origines invalides sont refusÃ©es sans altÃ©ration. Six cycles,
46 gardes et2015 tests passent, avec les sept Ã©checs de formatage prÃ©existants.
Deux APK signÃ©s et vÃ©rifiÃ©s sont prÃªts, code natif identique, sans tÃ©lÃ©phone
utilisÃ©. Suite : lecture des caches A53 avant mutation, puis contrÃ´le fonctionnel
rÃ©fÃ©rence/candidat/rÃ©fÃ©rence aprÃ¨s accord distinct. Reprise native et vitesse
restent non qualifiÃ©es. Voir la [reprise du banc](NORMALES_REPRISE_BANC_LOCAL_2026-10-21.md).

### 21 octobre â€” reprise rÃ©fÃ©rence/candidat/rÃ©fÃ©rence validÃ©e sur A53

AprÃ¨s lecture des caches connus, les trois mises Ã  jour/lancements autorisÃ©s
passent sans reset ni suppression. L'empreinte des caches et les images GPU
restent exactement identiques ; les captures Android montrent le terrain.
Le candidat RG affiche une estimation applicative de textures de tuiles de7Mio
contre9Mio pour la rÃ©fÃ©rence, sans preuve de PSS rÃ©el ou de gain de vitesse.
La rÃ©fÃ©rence corrigÃ©e est remise, autres identitÃ©s SunTrail prÃ©servÃ©es. Suite
locale : protocole du coÃ»t de contrÃ´le image puis mesure bornÃ©e, limiteâ‰¤5ms
maintenue. Aucun Ã©chantillon de performance ouvert dans ce lot. Voir la
[reprise sur A53](NORMALES_REPRISE_BANC_A53_2026-10-21.md).

## 21 octobre â€” mÃ©thode de mesure et contrÃ´le d'image diffÃ©rÃ©

PrÃ©paration locale uniquement, aprÃ¨s la reprise native fonctionnelle validÃ©e.
L'observateur mesure la soumission des appels de rendu et leur cadence JavaScript,
sans prÃ©tendre mesurer les prÃ©sentations Ã©cran ou le temps GPU. La copie d'image
synchrone a dÃ©passÃ© 5 ms ; ses refus sont conservÃ©s. La lecture WebGL2 diffÃ©rÃ©e
finale conserve exactement les pixels et passe un budget actif cumulÃ© de 5 ms,
allocation et libÃ©ration comprises, dans les neuf contrÃ´les locaux finaux.

Les 22 contrÃ´les propres aux observateurs et trois passages locaux rÃ©fÃ©rence â†’
candidat â†’ rÃ©fÃ©rence passent. Les coÃ»ts Chromium logiciel ne classent pas les
variantes sur A53. Aucun tÃ©lÃ©phone, nouvel APK ou changement produit ; Three.js
reste retenu. Prochaine Ã©tape locale : raccorder le transport et le dÃ©lai global
Android, puis proposer un pilote de mÃ©thode sur la rÃ©fÃ©rence dÃ©jÃ  installÃ©e,
avant toute comparaison de performance. Voir la
[prÃ©paration de mesure](NORMALES_PREPARATION_MESURE_FLUIDITE_2026-10-21.md).

## 21 octobre â€” collecteur Android raccordÃ© et vÃ©rifiÃ© en local

Le raccordement hÃ´te partage un dÃ©lai de 60 secondes entre identitÃ© appareil/APK,
connexion, pilote, transfert et fermeture de sa seule redirection. Il rÃ©utilise
le contrÃ´le exact des caches et la capture diffÃ©rÃ©e, sans nouvel APK. Vingt tests
et cinq scÃ©narios avec vrai CDP/WebGL passent en local ; les opÃ©rations ADB sont
simulÃ©es. Les refus arrÃªtent avant toute nouvelle fenÃªtre et conservent l'Ã©tat
Ã©tranger testÃ©. Aucun accÃ¨s au tÃ©lÃ©phone ou changement produit dans ce lot.

La suite est un pilote de mÃ©thode sur la seule rÃ©fÃ©rence dÃ©jÃ  installÃ©e, sans
installation, avant la comparaison alternÃ©e du candidat. CoÃ»t natif de capture,
coÃ»t de l'observateur sur le rendu Android, fluiditÃ© et mÃ©moire totale restent
ouverts. Voir le [collecteur prÃ©parÃ©](NORMALES_COLLECTEUR_ANDROID_LOCAL_2026-10-21.md).

## 21 octobre â€” pilote A53 arrÃªtÃ© avant les mesures

Le pilote de mÃ©thode autorisÃ© sur la rÃ©fÃ©rence existante s'est arrÃªtÃ© en
environ 1,81 seconde : SunTrail Banc n'a pas Ã©tÃ© confirmÃ© au premier plan.
Aucune redirection, connexion de mesure, lecture de cache, capture de pixels
ou fenÃªtre de dessin ouverte ; aucun rÃ©essai ou lecture aprÃ¨s refus.
APK, rÃ©glages et sources inchangÃ©s. Ce refus de disponibilitÃ© ne renseigne
pas la vitesse du candidat. Reprise aprÃ¨s affichage de SunTrail Banc sur
Â« Terrain de test prÃªt Â» et confirmation d'un nouvel essai court. Voir le
[compte rendu A53](NORMALES_PILOTE_METHODE_A53_2026-10-21.md).

## 21 octobre â€” Banc prÃªt, capture diffÃ©rÃ©e A53 refusÃ©e

AprÃ¨s confirmation du propriÃ©taire, une lecture d'activitÃ©s reconnaÃ®t Banc
au premier plan. Reprise du mÃªme pilote autorisÃ©, avec nouvel identifiant,
sans modifier le collecteur ni rejouer la tentative close. Quatre tuiles et
quatre maillages natifs sont confirmÃ©s ; le cache initial connu est admis.

Le premier contrÃ´le d'image dÃ©passe le budget : 29,8 ms de travail actif pour
5 ms admises. ArrÃªt avant sondage de clÃ´ture, copie/hachage final ou fenÃªtre de
rendu ; redirection dÃ©tenue supprimÃ©e, aucun rÃ©essai ou lecture aprÃ¨s refus.
Ce rÃ©sultat concerne le contrÃ´le de mesure et ne classe pas les moteurs.
Suite locale : revoir le contrÃ´le d'image avant un nouvel essai natif. Voir le
[refus de capture A53](NORMALES_CAPTURE_DIFFEREE_A53_REFUS_2026-10-21.md).

## 21 octobre â€” attente GPU avant capture, prÃ©paration locale

Une variante ajoute une attente diffÃ©rÃ©e de fin des commandes graphiques
avant les requÃªtes d'Ã©tat et le transfert de pixels, puis conserve l'attente
avant copie. MÃªme image complÃ¨te, pixels exacts et budget actif cumulÃ© de
5 ms, sans dessin supplÃ©mentaire. C'est une hypothÃ¨se d'allÃ¨gement du contrÃ´le,
pas une cause prouvÃ©e du refus A53 Ã  29,8 ms.

17 tests et cinq scÃ©narios Chromium/CDP passent ; les trois captures du succÃ¨s
restent sous le plafond local. ADB simulÃ©, aucun nouveau tÃ©lÃ©phone/APK ou
changement produit. Seul l'observateur de capture diffÃ¨re. La mÃ©thode native,
la fluiditÃ© du candidat et la mÃ©moire totale restent ouvertes. Voir la
[prÃ©paration avec attente prÃ©alable](NORMALES_ATTENTE_AVANT_CAPTURE_LOCAL_2026-10-21.md).

## 21 octobre â€” attente prÃ©alable native refusÃ©e, revue du protocole

Le pilote Ã  deux attentes GPU est clos : capture active 12,8 ms pour 5 ms,
instantanÃ© d'Ã©tat Ã  1,4 ms. ArrÃªt avant tout sondage de la seconde clÃ´ture et
toute fenÃªtre de dessin,
connexion fermÃ©e/redirection supprimÃ©e, aucun rÃ©essai ou lecture aprÃ¨s refus.
MÃªme PID que prÃ©cÃ©demment ; pas de comparaison froide ni gain 29,8 â†’ 12,8 dÃ©duit.

La revue distingue le plafond historique de 5 ms des mÃ©tadonnÃ©es de celui ajoutÃ©
Ã  la copie complÃ¨te de l'image dans le banc. Les deux refus d'image restent
nÃ©gatifs et ne classent pas les moteurs. Suite locale : prÃ©parer un contrat
distinct sÃ©parant validation visuelle et fenÃªtre de mesure, avec coÃ»ts publiÃ©s,
stabilisation/calibration et garde de mÃ©tadonnÃ©es Ã  5 ms conservÃ©e. Aucun nouveau contrat
ou essai Android admis ici. Voir le
[rÃ©sultat et la revue des limites](NORMALES_ATTENTE_AVANT_CAPTURE_A53_2026-10-21.md).

## 21 octobre â€” prototype de contrat visuel sÃ©parÃ©

Nouveau contrat prÃ©parÃ© en local : image complÃ¨te hors chronomÃ©trage, coÃ»ts
publiÃ©s et dÃ©lai propre de 10 s ; le plafond actif de 5 ms de l'image ne s'y
applique pas. Les anciens refus restent intacts et le budget d'instantanÃ©
d'Ã©tat Ã  5 ms est conservÃ©. Trois lectures sur au moins une seconde vÃ©rifient
les mÃªmes ressources entre contrÃ´le visuel et fenÃªtre de dessins.

16 tests et six scÃ©narios Chromium/CDP passent, dont une image volontairement
ralentie ; ADB simulÃ©, aucun nouveau tÃ©lÃ©phone/APK ou changement produit.
Le plateau observÃ© ne qualifie ni la neutralitÃ© de la prÃ©paration, ni le PSS,
les horloges ou la calibration indÃ©pendante. Le pilote technique Ã©ventuel exige
un nouvel accord acceptant ce changement explicite, et ne qualifierait pas les
Ã©tapes globales A/B/C. Voir la
[proposition et ses limites](NORMALES_PROTOCOLE_VISUEL_SEPARE_LOCAL_2026-10-21.md).

## 21 octobre â€” pilote visuel sÃ©parÃ© validÃ© sur A53

AprÃ¨s acceptation explicite du nouveau contrat, la rÃ©fÃ©rence seule passe en
5,47 s : trois images exactes hors dessins, coÃ»ts complets 18,4 / 12,3 / 12,4 ms,
instantanÃ©s d'Ã©tat au maximum Ã  2,8 ms pour 5 ms admises. Trois lectures sur
1 105,1 ms conservent les mÃªmes signatures ; les fenÃªtres de 60 puis 120 dessins
n'ajoutent aucune opÃ©ration lourde ni chargement. Caches admis identiques avant
et aprÃ¨s, mÃ©thodes restaurÃ©es, identitÃ© APK/PID inchangÃ©e et redirection retirÃ©e.

Une tentative, aucun nouvel APK, rÃ©glage ou changement produit. Les listes
partagÃ©es sÃ©rialisÃ©es dans les instantanÃ©s ne sont pas des copies historiques ;
les signatures figÃ©es et les gardes d'entrÃ©e sont vÃ©rifiÃ©es sÃ©parÃ©ment.
Les anciens refus restent intacts. Ce succÃ¨s technique ne qualifie ni la
neutralitÃ© de la prÃ©paration, ni les prÃ©sentations Ã©cran, le PSS, la calibration
ou le gain candidat. Suite locale : prÃ©parer indicateurs indÃ©pendants et bornes
d'horloge avant la calibration alternÃ©e ; aucun autre essai tÃ©lÃ©phone lancÃ©.
Voir le [pilote A53 et ses limites](NORMALES_PROTOCOLE_VISUEL_SEPARE_A53_2026-10-21.md).

## 21 octobre â€” alignement 60 secondes et comptage Banc prÃ©parÃ©s localement

Deux incompatibilitÃ©s identifiÃ©es : l'alignement antÃ©rieur est limitÃ© Ã  35 s,
et le comptage de prÃ©sentations Ã  Diagnostic/MainActivity. De nouveaux helpers
sÃ©parÃ©s acceptent au plus 60 s nominales et uniquement Benchmark/BenchActivity ;
anciens fichiers, budgets d'ancres et plafond d'incertitude conservÃ©s. Aucun
ancien refus n'est rÃ©analysÃ©. 28 tests passent, dont un oracle de 105 horloges
synthÃ©tiques et neuf fenÃªtres pour les bornes de comptage/dÃ©bit. Un exemple
entiÃ¨rement synthÃ©tique raccorde huit ancres et 3 600 frames.

Aucun accÃ¨s tÃ©lÃ©phone, APK ou changement produit. Les bornes physiques restent
des hypothÃ¨ses : aucun indicateur natif, calibration, PSS ou gain candidat admis.
La suite locale est un adaptateur de trace hors ligne Banc/60 s, puis la
qualification indÃ©pendante de chaque instrumentation ; les anciens analyseurs
ne deviennent pas compatibles automatiquement. Voir la
[prÃ©paration 60 secondes](NORMALES_HORLOGES_60S_BANC_LOCAL_2026-10-21.md).

## 21 octobre â€” analyse hors ligne des traces Banc/60 s raccordÃ©e

Le nouvel analyseur exige le contrat bench-trace60-v1, l'identitÃ© Banc et les
helpers 60 s fixÃ©s par empreinte. Il vÃ©rifie ancres, pertes, couverture de trace,
horloges appariÃ©es, instance de processus et liens compositor avant comptage.
21 tests passent, avec oracle indÃ©pendant sur 81 fenÃªtres, adaptateur fichiers,
refus exclusifs, entrÃ©es modifiÃ©es et arrÃªt au premier dÃ©lai dÃ©passÃ©.

Cinq requÃªtes passent dans le vrai lecteur sur une ancienne trace Diagnostic :
zÃ©ro processus/frame Banc, sans renommage ni mesure historique recalculÃ©e.
L'exemple entiÃ¨rement synthÃ©tique conserve deux Ã  trois prÃ©sentations admissibles,
distinctes des soumissions. Aucun accÃ¨s tÃ©lÃ©phone, APK ou changement produit.
Horloges physiques, attribution native, calibration, PSS et gain candidat restent
inconnus. Suite locale : conducteur de collecte Banc avec ancres et durÃ©e de trace
compatibles 60 s, avant admission et calibration indÃ©pendante. Voir
[l'analyseur et ses limites](NORMALES_ANALYSE_TRACE_60S_BANC_LOCAL_2026-10-21.md).

## 21 octobre â€” conducteur Banc/60 s vÃ©rifiÃ© en simulation

Le conducteur injectÃ© relie identitÃ©, huit ancres sur une horloge hÃ´te, fenÃªtre
de 60 s, fin de trace et analyse hors ligne. Budget partagÃ© de 100 s dont 3 s
rÃ©servÃ©es au seul nettoyage dÃ©tenu ; lecture d'ancre complÃ¨te limitÃ©e Ã  250 ms.
21 tests passent, incluant vrai adaptateur fichiers Python sur donnÃ©es/CSV
synthÃ©tiques, perte d'accusÃ©, dÃ©lais, dÃ©rives, disque plein et double erreur.
Un passage complet et quatre refus sont conservÃ©s. Anciennes sources intactes.

Aucun transport natif ni accÃ¨s tÃ©lÃ©phone ; seules les simulations sont acceptÃ©es.
Le brouillon FrameTimeline/process stats de 70 s n'est pas exÃ©cutÃ©. Les adaptateurs
Banc rÃ©els (contexte, horloge, rendu 60 s et propriÃ©tÃ©/transfert de trace) restent
Ã  raccorder puis tester en navigateur appartenant au banc. Attribution et bornes
physiques, calibration, PSS et bÃ©nÃ©fice candidat restent inconnus. Voir
[le conducteur et ses limites](NORMALES_CONDUCTEUR_BANC_60S_LOCAL_2026-10-21.md).

## 21 octobre â€” adaptateurs navigateur et vraie fenÃªtre de 60 s

13 tests dÃ©terministes et un passage rÃ©el dans Chromium passent sur les quatre
tuiles du banc existant, sans reconstruction : 3 601 dessins soumis pendant
60 000 ms prescrites, callback de fin observÃ© 2,3 ms aprÃ¨s, deux images exactes
hors fenÃªtre. Ressources/camÃ©ra et compteur renderer cohÃ©rents. Rechargement :
lecteur refusÃ© sans nouvelle requÃªte ou rebinding ; texte exact non capturÃ©.
Aucun appel extÃ©rieur ou erreur de page/fermeture observÃ©.

Aucun accÃ¨s A53, APK ou code produit. Les adaptateurs appartiennent au navigateur
de test et ne sont pas encore intÃ©grÃ©s au conducteur, qui reste en simulation.
Aucune trace FrameTimeline/BOOT ou qualification de prÃ©sentation native ; SwiftShader
ne classe pas le candidat. Suite locale : mode navigateur explicite du conducteur,
puis trace dÃ©tenue et contrÃ´les. Horloges physiques, calibration et PSS restent
ouverts. Voir les [adaptateurs vÃ©rifiÃ©s](NORMALES_ADAPTATEURS_NAVIGATEUR_60S_LOCAL_2026-10-21.md).

## 21 octobre â€” conducteur Web raccordÃ© et vÃ©rifiÃ© rÃ©ellement

Le nouveau contrat owned-browser-session60-v1 relie les adaptateurs sans identitÃ©
Android inventÃ©e : ouverture, deux images hors fenÃªtre, quatre ancres navigateur,
une fenÃªtre de 60 s, lecture finale du contexte et fermeture dÃ©tenue. 14 tests
passent et un essai rÃ©el Chromium/SwiftShader confirme 3 601 soumissions, callback
final +2,8 ms, deux images exactes et zÃ©ro erreur de page/fermeture ou appel extÃ©rieur.
Budget commun 90 s dont rÃ©serve 2 s ; horloge hÃ´te unique, relevÃ©s complets 1,4â€“2,8 ms.

Aucun A53, APK ou code produit. L'ancien conducteur simulÃ© reste intact. Aucune
trace, ancre BOOTTIME, prÃ©sentation indÃ©pendante, PSS ou calibration native acquis.
Suite utile : trace dÃ©tenue dans le navigateur, avec origine et transfert bornÃ©s,
sans la confondre avec FrameTimeline Android. Aucun gain candidat dÃ©duit. Voir
[le conducteur Web intÃ©grÃ©](NORMALES_CONDUCTEUR_NAVIGATEUR_INTEGRE_LOCAL_2026-10-21.md).

## Trace Web attribuÃ©e, 22 octobre 2026

Un seul passage de rÃ©fÃ©rence de 60 s : 3 601 dessins soumis, images avant/aprÃ¨s
conformes, trace lÃ©gÃ¨re de 60 426 octets sans perte dÃ©clarÃ©e. Deux repÃ¨res uniques
du mÃªme contexte et mÃªme thread encadrent la fenÃªtre : enveloppe 60 028,5 ms,
marges 2,3/26,2 ms. Les 24 tests passent. L'attribution de cette enveloppe est
validÃ©e ; ni tranche exacte, calibration d'horloges, profil CPU, frames prÃ©sentÃ©es,
PSS, comparaison du candidat ou gain A53 n'en dÃ©coulent. Aucun tÃ©lÃ©phone, APK
ou code produit modifiÃ©. Three.js reste retenu. Voir
[NORMALES_TRACE_NAVIGATEUR_60S_LOCAL_2026-10-22.md](NORMALES_TRACE_NAVIGATEUR_60S_LOCAL_2026-10-22.md).
La suite utile est la preuve indÃ©pendante de prÃ©sentation et le raccordement natif,
avant comparaison A/B ; aucun intÃ©rÃªt Ã  rÃ©pÃ©ter ce mÃªme passage Web.

## Lecteur de prÃ©sentation Android prÃ©parÃ©, 22 octobre 2026

Le lecteur hors ligne d'historiques SurfaceFlinger est testÃ© (six tests et trois
refus synthÃ©tiques). Aucun nouveau passage Web, accÃ¨s A53 ou APK. Deux rÃ©ponses
construites donnent trois instants distincts ; ce n'est pas une mesure tÃ©lÃ©phone.
Le profil strict 127 lignes/16Kio, deux lectures de 250ms maximum, refuse les
rÃ©ponses vides, erreurs et changements d'identitÃ©. Aucun FPS ni continuitÃ©60s,
horloge, lien WebGL ou indÃ©pendance physique qualifiÃ©s. La prochaine Ã©tape utile
nÃ©cessite l'A53 : compatibilitÃ© de deux lectures ciblÃ©es sans reset ni installation,
arrÃªt au premier refus. A/B toujours non admis. Voir
[NORMALES_LECTEUR_PRESENTATION_ANDROID_LOCAL_2026-10-22.md](NORMALES_LECTEUR_PRESENTATION_ANDROID_LOCAL_2026-10-22.md).

## RÃ©ponse de prÃ©sentation A53 et refus v1, 22 octobre 2026

Banc ouvert par l'utilisateur, processus et couche visible recoupÃ©s. Une commande
--latency rÃ©ussie en118,5997ms fournit127lignes/1516octets ; le parseur v1 refuse
une ligne Ã  temps souhaitÃ© nul. ArrÃªt : seconde lecture non lancÃ©e, aucun rÃ©essai,
installation, reset ou rÃ©glage. Le v1 reste refusÃ©. Un lecteur v2 distinct vÃ©rifiÃ©
hors ligne (huit tests) retrouve15instants effectifs dans ce mÃªme historique ;
il n'a pas Ã©tÃ© testÃ© sur tÃ©lÃ©phone. Aucun FPS, continuitÃ©60s, horloge, indÃ©pendance,
calibration ou gain A53 qualifiÃ©. Suite : contrÃ´le court v2 avant calibration/A-B.
Voir [NORMALES_PRESENTATION_ANDROID_A53_2026-10-22.md](NORMALES_PRESENTATION_ANDROID_A53_2026-10-22.md).

## Deux lectures v2 A53 rÃ©ussies, 22 octobre 2026

Le contrÃ´le de format passe :110,5073/117,2963ms, Ã©cart711,0119ms, sous budgets.
Deux rÃ©ponses identiques,15instants terminÃ©s communs, zÃ©ro nouvel instant. Aucun
dessin ou geste provoquÃ©, donc aucun gain de fluiditÃ© ni progression qualifiÃ©s.
Lecteur et ses huit tests inchangÃ©s, refus v1 prÃ©servÃ© ; aucune installation,
reset ou modification de rÃ©glage. Suite utile : petit pilote de progression
pendant des dessins connus, avec identitÃ© de document et image, avant calibration
et A/B. Lire [NORMALES_PRESENTATION_ANDROID_V2_A53_2026-10-22.md](NORMALES_PRESENTATION_ANDROID_V2_A53_2026-10-22.md).

## Pilote30dessins arrÃªtÃ© avant rendu, 22 octobre 2026

AprÃ¨s un refus Awake, l'utilisateur rÃ©veille le tÃ©lÃ©phone. La tentative neuve
rÃ©fÃ©rence s'arrÃªte Ã  image-before sur la garde mÃ©tadonnÃ©es5ms/horloge : zÃ©ro dessin
ou lecturelatency ; connexion fermÃ©e et redirection supprimÃ©e. DurÃ©e exacte perdue
par la sÃ©rialisation d'erreur, donc cause prÃ©cise inconnue. Diagnostic corrigÃ©
localement (5tests), runtime30dessins testÃ©7cas simulÃ©s ; aucun rÃ©essai natif ou
plafond changÃ©. Prochaine tentative : recueillir valeur/Ã©tape exactes du prÃ©alable,
sans admission rÃ©troactive ni prÃ©chauffage favorable. Progression/calibration/A-B
non admis ; succÃ¨s des deux lectures statiques prÃ©cÃ©dent conservÃ©. Voir
[NORMALES_PRESENTATION_30_DESSINS_A53_2026-10-22.md](NORMALES_PRESENTATION_30_DESSINS_A53_2026-10-22.md).

## MÃ©tadonnÃ©es12ms et proposition sÃ©parÃ©e, 22 octobre 2026

Le diagnostic natif mesure snapshot12ms >5ms, refus avant copie/dessins/latency.
Connexion et redirection propres fermÃ©es ; cause interne du coÃ»t inconnue.
Une proposition locale change explicitement le contrat : relevÃ© complet avant/aprÃ¨s
hors dessins, plafond1000ms/coÃ»t publiÃ©, garde lÃ©gÃ¨re toujours5ms. IdentitÃ©s
complÃ¨tes, images10s/30dessins5s/session60s conservÃ©es. Onze tests passent ; aucun
essai natif de cette proposition et acceptation explicite encore requise.
Anciens refus intacts, progression/calibration/A-B non admis. Voir
[NORMALES_DIAGNOSTIC_METADONNEES_A53_2026-10-22.md](NORMALES_DIAGNOSTIC_METADONNEES_A53_2026-10-22.md).

## Pilote30dessins acceptÃ© rÃ©ussi, 22 octobre 2026

AprÃ¨s acceptation explicite du contrat sÃ©parÃ© :30dessins/compteur+30, images exactes
avant/aprÃ¨s, historique Android8â†’32soit24nouveaux instants sur la couche ciblÃ©e.
Session5801,9313ms, ressources/camÃ©ra/fenÃªtres inchangÃ©es, APK identique avant/aprÃ¨s,
nettoyage sans erreur. Le signal de prÃ©sentation progresse ; cela ne signifie
ni24dessins prÃ©sentÃ©s sur30ni6images perdues, aucun FPS/gain admis. Anciens refus
prÃ©servÃ©s, aucun APK/reset/rÃ©glage. Horloges, coÃ»t/indÃ©pendance/continuitÃ©60s et
calibration restent Ã  qualifier avant A/B. Voir
[NORMALES_PRESENTATION_30_DESSINS_REUSSIE_A53_2026-10-22.md](NORMALES_PRESENTATION_30_DESSINS_REUSSIE_A53_2026-10-22.md).

## Domaines des horloges de prÃ©sentation, prÃ©paration locale du 22 octobre 2026

Le raccordement envisagÃ© nÃ©cessite un pont explicite : l'alignement existant
utilise BOOTTIME via `/proc/uptime`, tandis que les fences de prÃ©sentation AOSP
utilisent MONOTONIC. Un helper sÃ©parÃ© compose les intervalles sans modifier les
anciens outils ; 11 tests, un oracle de 1 089 cas et l'exemple synthÃ©tique 60 s
passent. Ce calcul reste conditionnel : aucune acquisition native du pont ni
preuve physique Samsung n'est fournie. Le pilote 30 dessins reste rÃ©ussi ;
aucun FPS, perte ou gain candidat n'est ajoutÃ©. Suite : prÃ©parer l'acquisition
bornÃ©e des deux horloges, puis qualifier ce pont avant calibration. Aucun accÃ¨s
tÃ©lÃ©phone dans ce lot. Voir
[NORMALES_DOMAINES_HORLOGES_PRESENTATION_LOCAL_2026-10-22.md](NORMALES_DOMAINES_HORLOGES_PRESENTATION_LOCAL_2026-10-22.md).

## Lecteur natif des deux horloges prÃªt localement, 22 octobre 2026

Un lecteur DEX sÃ©parÃ© de 4 772 octets est compilÃ© hors ligne avec les outils
existants, sans reconstruire SunTrail. Huit cas JVM, sept tests de dÃ©codage et
deux tests d'autorisation passent. Il prÃ©pare deux triplets BOOT/MONO/BOOT ;
aucune exÃ©cution Android, acquisition physique ou calibration n'est admise.
Le pilote proposÃ© exige un accord spÃ©cifique pour copier ce seul fichier dans
un dossier neuf temporaire sur l'A53, puis l'exÃ©cuter une fois et le conserver.
Aucun APK, rÃ©glage, lancement/arrÃªt ou dessin SunTrail n'est prÃ©vu. Le plan reste
non autorisÃ©, le conducteur n'a pas Ã©tÃ© exÃ©cutÃ©. Suite : accord puis essai unique
de disponibilitÃ©/coÃ»t, sans le confondre avec un pont complet ou un gain moteur.
Voir [NORMALES_LECTEUR_NATIF_HORLOGES_PREPARE_2026-10-22.md](NORMALES_LECTEUR_NATIF_HORLOGES_PREPARE_2026-10-22.md).

## Lecteur natif d'horloges rÃ©ussi sur A53, 22 octobre 2026

AprÃ¨s accord explicite, l'essai unique acquiert les deux triplets attendus,
vÃ©rifie nonce/boot/UID et empreinte DEX avant/aprÃ¨s. Les fichiers temporaires
sont conservÃ©s ; aucun APK, rÃ©glage ou lancement/arrÃªt/dessin SunTrail. Le passage
dure 2,593 s, dont 1,745 s pour l'appel lecteur complet. Ce coÃ»t refuse son usage
tel quel sous le plafond de 250 ms des ancres ; la disponibilitÃ© seule est acquise.
Les deux compteurs diffÃ¨rent d'environ 8,9 jours. Les enveloppes internes de
9,346/1,384 Âµs ne qualifient pas une prÃ©cision physique ni le domaine Samsung.
Suite locale : prÃ©parer un lecteur dÃ©marrÃ© une seule fois hors fenÃªtre, puis
qualifier les Ã©changes, domaines et prÃ©cisions avant calibration. Aucun FPS ou
gain candidat ajoutÃ©. Voir
[NORMALES_LECTEUR_NATIF_HORLOGES_A53_2026-10-22.md](NORMALES_LECTEUR_NATIF_HORLOGES_A53_2026-10-22.md).

## Lecteur persistant prÃ©parÃ© localement, 22 octobre 2026

Un nouveau DEX de 8 132 octets conserve un processus ouvert et rÃ©pond Ã  des
demandes numÃ©rotÃ©es, puis acquitte son arrÃªt. Le client sÃ©pare dÃ©marrage 10 s et
relevÃ©s complets 250 ms. Vingt cas Java et seize tests Python passent localement,
dont deux scÃ©narios de vrais tuyaux JVM Ã  horloges synthÃ©tiques et sept refus
conservÃ©s. Une premiÃ¨re suite bloquÃ©e en bac Ã  sable est interrompue ; sa cause
reste inconnue, la suite passe dans l'environnement Windows normal. Aucun ADB,
nouveau coÃ»t A53, qualification physique ou gain candidat. Suite locale :
assembler et vÃ©rifier le futur pilote natif avant un accord pour ce nouveau DEX.
Voir [NORMALES_LECTEUR_PERSISTANT_HORLOGES_LOCAL_2026-10-22.md](NORMALES_LECTEUR_PERSISTANT_HORLOGES_LOCAL_2026-10-22.md).

## Pilote A53 du lecteur persistant prÃ©parÃ©, 22 octobre 2026

Le conducteur est assemblÃ© sans modifier le lecteur : un dÃ©marrage hors demandes,
deux demandes complÃ¨tes limitÃ©es Ã  250 ms, arrÃªt acquittÃ© puis boot/empreinte finaux,
budget partagÃ© 60 s et aucun rÃ©essai. Quatorze nouveaux tests locaux passent ;
les 36 cas prÃ©cÃ©dents sont rÃ©utilisÃ©s aprÃ¨s empreintes identiques. Aucun ADB rÃ©el
ou tÃ©lÃ©phone contactÃ©. Le plan reste non autorisÃ© ; suite : accord spÃ©cifique
pour le nouveau DEX de 8 132 octets et ce pilote unique. Aucun coÃ»t natif, prÃ©cision
physique, FPS ou gain candidat ajoutÃ©. Voir
[NORMALES_PILOTE_LECTEUR_PERSISTANT_PREPARE_2026-10-22.md](NORMALES_PILOTE_LECTEUR_PERSISTANT_PREPARE_2026-10-22.md).

## Pilote du lecteur persistant rÃ©ussi sur A53, 22 octobre 2026

L'essai unique autorisÃ© rÃ©ussit : dÃ©marrage 630,0363 ms hors demandes, deux
demandes complÃ¨tes de 3,1074 et 2,3119 ms sous 250 ms, arrÃªt acquittÃ© et enfant
ADB sorti Ã  0 sans erreur ni sortie supplÃ©mentaire. Global 2 406,3136 ms,
boot/nonce/PID dÃ©clarÃ© et empreinte DEX finaux vÃ©rifiÃ©s. Fichier temporaire
conservÃ©, aucun APK/rÃ©glage/lancement/arrÃªt/dessin SunTrail. Le budget de demande
passe dans ce pilote ; ni prÃ©cision physique, ni stabilitÃ© longue ou neutralitÃ©
ne sont admises. Suite locale : raccorder le flux au collecteur d'ancres avec
identitÃ©s et domaines explicites avant pont/60 s/calibration. Aucun FPS/PSS/gain
candidat ajoutÃ©. Voir
[NORMALES_PILOTE_LECTEUR_PERSISTANT_A53_2026-10-22.md](NORMALES_PILOTE_LECTEUR_PERSISTANT_A53_2026-10-22.md).

## Collecteur de flux raccordÃ© localement, 22 octobre 2026

Le nouveau collecteur construit huit ancres sur une seule horloge Python, sans
mÃ©langer les bornes Node et sans fabriquer un ancien texte d'uptime. Domaine
MONOTONIC/BOOTTIME et prÃ©cision native sont explicites dans un contrat distinct ;
les anciens outils restent intacts. Vingt-trois tests passent, dont un flux JVM
rÃ©el avec navigateur simulÃ©. Le calcul reste conditionnel et l'admission native
refusÃ©e faute de preuves physiques. Aucun ADB/CDP ou tÃ©lÃ©phone contactÃ©. Suite
locale : transport persistant vers l'adaptateur navigateur CDP, avec reÃ§us Node
conservÃ©s sÃ©parÃ©ment et enveloppe Python, avant qualification native/calibration.
Voir [NORMALES_COLLECTEUR_FLUX_HORLOGES_LOCAL_2026-10-22.md](NORMALES_COLLECTEUR_FLUX_HORLOGES_LOCAL_2026-10-22.md).

## Transport navigateur raccordÃ© localement, 22 octobre 2026

Le collecteur Python pilote maintenant un vrai Chromium local via un processus
Node persistant. Quinze tests passent et un essai de 60 secondes fournit huit
ancres, 3 601 soumissions, des images identiques et des fermetures confirmÃ©es.
Les reÃ§us Node complets sont conservÃ©s sÃ©parÃ©ment ; toutes les enveloppes restent
sur l'horloge Python. Le lecteur JVM est rÃ©el mais ses horloges natives sont
simulÃ©es : aucune performance A53, prÃ©cision physique ou calibration n'est admise.
Suite locale : prÃ©parer l'adaptateur du document Android de Banc, dont l'URL HTTPS
est volontairement interdite par l'adaptateur local actuel. Aucun tÃ©lÃ©phone ni
code produit modifiÃ©. Voir
[NORMALES_TRANSPORT_NAVIGATEUR_HORLOGES_LOCAL_2026-10-22.md](NORMALES_TRANSPORT_NAVIGATEUR_HORLOGES_LOCAL_2026-10-22.md).

## Lecteur du document Android prÃ©parÃ© localement, 23 octobre 2026

Un lecteur distinct contrÃ´le l'URL HTTPS native, la cible CDP, le loader, le
contexte et l'origine temporelle autour de lectures fixes sans dessin ni
injection. Dix-sept tests et deux scÃ©narios Chromium/CDP finaux passent ;
Capacitor et les dÃ©clarations Android y restent simulÃ©s. Aucun tÃ©lÃ©phone,
code produit, APK ou nouveau rÃ©sultat de performance. Il reste Ã  raccorder
le transport natif : son ancienne interface `call/close` ignore les Ã©vÃ©nements
CDP nÃ©cessaires au nouveau lecteur. Aucun pilote A53 prÃªt ni qualification
native n'est revendiquÃ©. Voir
[NORMALES_LECTEUR_DOCUMENT_ANDROID_LOCAL_2026-10-23.md](NORMALES_LECTEUR_DOCUMENT_ANDROID_LOCAL_2026-10-23.md).

## Canal CDP avec Ã©vÃ©nements raccordÃ©, 23 octobre 2026

Le nouveau transport relaie les notifications de contexte et se raccorde au
lecteur Android sans modifier l'ancien pilote. Quinze tests et deux scÃ©narios
sur de vrais WebSocket/Chromium locaux passent : quatre lectures, contexte reÃ§u
avant rÃ©ponse, reload refusÃ© sans requÃªte supplÃ©mentaire et fermeture confirmÃ©e.
Les indicateurs Android et les dÃ©clarations natives restent simulÃ©s ; aucun
tÃ©lÃ©phone, code produit ou nouveau rÃ©sultat de performance. Suite locale :
assembler le lanceur avec prÃ©contrÃ´les Android et redirection possÃ©dÃ©e avant
de proposer un court essai A53. Voir
[NORMALES_CANAL_CDP_EVENEMENTS_LOCAL_2026-10-23.md](NORMALES_CANAL_CDP_EVENEMENTS_LOCAL_2026-10-23.md).

## Pilote de lecture Android assemblÃ© localement, 24 octobre 2026

Le prÃ©contrÃ´le Android existant, le boot, le forwarding possÃ©dÃ©, le lecteur et
le transport sont assemblÃ©s avec quatre lectures, postcontrÃ´le et nettoyage.
Quatorze tests et deux scÃ©narios Chromium/CDP complets passent, avec les commandes
Android simulÃ©es. Le plan natif est scellÃ© pour un seul pilote de 60 secondes
maximum, sans installation, dessin, Ã©criture tÃ©lÃ©phone ou rÃ©essai. Aucun ADB/A53
utilisÃ© et aucun nouveau rÃ©sultat de performance. Suite : accord et essai A53
de ce plan prÃ©cis, avant fenÃªtre native/calibration/A-B. Voir
[NORMALES_PILOTE_HORLOGE_ANDROID_PREPARE_2026-10-24.md](NORMALES_PILOTE_HORLOGE_ANDROID_PREPARE_2026-10-24.md).

## CritÃ¨res globaux restant Ã  qualifier

Pour un candidat effectivement retenu : scÃ¨nes pertinentes du plan, manque
Matterhorn distinct, froid/chaud distinguÃ©s, cinq rÃ©pÃ©titions alternÃ©es par
scÃ©nario, aperÃ§u et dÃ©tail final Ã  95 % de couverture visible mesurÃ©s sÃ©parÃ©ment,
gestes rÃ©els, convergence, longues tÃ¢ches et frames prÃ©sentÃ©es attribuÃ©es,
PSS de pointe/rÃ©tention aprÃ¨s cinq cycles, retours chauds, hors ligne et
perte/restauration du contexte. S23 nÃ©cessite sa validation propre. Autonomie
seulement par sessions comparables sans recharge ; aucun gain dÃ©duit du CPU/RAM.

Ces contrÃ´les se dimensionnent au changement retenu. Il nâ€™est pas utile de
relancer toutes les campagnes des candidats abandonnÃ©s. Le plan complet reste
ouvert ; les lots camÃ©ra/zoom 2D sont clos et les preuves antÃ©rieures conservÃ©es.

## Conservation et sources

Le candidat suivant raccorde le nettoyage Ã  `materialPool.ts`, avec quatre slots
de samplers partagÃ©s par matÃ©riau et aucune liste de gÃ©nÃ©rations. Dix cycles et
652 assertions passent ; les buffers RG retenus aprÃ¨s cinq restaurations passent
de 2,5 Mio Ã  zÃ©ro dans le banc, sans destruction complÃ¨te du renderer. Cinq paires
de terrain, cinq de profondeur directe et deux de 2D sont exactes. Les samplers
des matÃ©riaux rÃ©utilisÃ©s et les clÃ©s de programmes sont conservÃ©s ; aucun code
produit ni dÃ©pendance n'est modifiÃ©. La prochaine Ã©tape est l'assemblage Diagnostic
local et sa vÃ©rification avant un test A53 autorisÃ©. Voir
`NORMALES_POOL_SAMPLERS_BORNE_LOCAL_2026-10-11.md`. Les ombres complÃ¨tes et les
mesures de mÃ©moire/fluiditÃ© natives restent ouvertes.

Base du bilan : `3fedf3c8f6129dedb5d2cee446413138fededd0e`. La revue vÃ©rifie
que `src/` est inchangÃ© depuis le commit du zoom adoptÃ©, les empreintes des
sources camÃ©ra, les qualifications citÃ©es et les cinq espaces Git. Les suites
produit inchangÃ©es sont rÃ©utilisÃ©es, sans nouvelle dÃ©claration de check global
vert : sept dÃ©fauts de formatage historiques persistent. Pas dâ€™accÃ¨s ADB,
modification produit, installation, push ou publication dans ce lot documentaire.

Sources datÃ©es et empreintes :
[revue du bilan](experiments/plan-status-2026-10-11/review.json).
Les rapports des premiers prototypes sont conservÃ©s dans leurs worktrees,
ceux des corrections rÃ©centes dans le principal. La revue nâ€™archive aucun
rÃ©glage privÃ©, APK ou pack ; elle distingue leurs observations historiques
des vÃ©rifications locales de conservation effectuÃ©es aujourdâ€™hui.
