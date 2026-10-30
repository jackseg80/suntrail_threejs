# Bilan du plan mémoire et rendu SunTrail — 11 octobre 2026

**Three.js reste le moteur. Deux corrections sont intégrées dans le dépôt
principal : convergence de la caméra et maintien de la carte au zoom avant 2D.
Le plan complet n’est pas terminé ; aucun gain général de fluidité, de mémoire
ou d’autonomie n’est qualifié.** Ce bilan rapproche les preuves existantes du
[plan du 1er octobre](../plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md).
Il ne modifie ni ce plan non suivi, ni ROADMAP.md, ni les variantes expérimentales.

État du 30 octobre : **M est intégré au principal en opt-in, désactivé par défaut**.
Les cinq fichiers runtime/configuration reprennent exactement M qualifié, avec
deux tests de cycle de vie ajoutés. Les deux modes passent chacun 2 033 tests,
TypeScript et lint ; les builds JS A/M et budgets passent sans recopier les packs.
Aucune activation générale ou nouvelle mesure appareil. La suite locale consiste
à rapprocher les qualifications M restantes des preuves déjà disponibles avant
un nouveau contrôle A/M. Voir [intégration solaire opt-in](SONDE_SOLAIRE_M_INTEGRATION_OPTIN_2026-10-30.md).

Dernière décision du 29 octobre : la comparaison RG direct est terminée,
cinq paires et 40 PSS validés. Médiane candidat–référence : -10,04 Mio chargé,
-10,11 Mio après retours chauds, puis +39,12 Mio après évictions et +45,26 Mio
après retrait. Surcoût après cycles dans les cinq paires : **ne pas intégrer ce
candidat pour la mémoire, conserver les textures de normales actuelles**. Cette
piste est close pour l’intégration, sans répéter le même pilote. APK entrant,
caches, identités et connexions restaurés. Le plan complet reste ouvert ;
voir [décision A53 RG direct](NORMALES_RG_DIRECT_MEMOIRE_A53_DECISION_2026-10-29.md).

Premier essai comparatif du 29 octobre : après correction du lanceur et nouvel accord,
trois paires mémoire sur cinq sont complètes avant un délai de lecture dépassé.
Le candidat consomme moins au chargement, mais jusqu'à 44,61 Mio de plus après
les cycles/retrait. Campagne incomplète, aucune adoption ou promesse générale ;
la suite revient en local pour examiner cette rétention. L'audit des reçus
confirme APK entrant, caches et connexions restaurés malgré le drapeau prudent
de l'automate. Voir [résultat partiel A53](NORMALES_MEMOIRE_CINQ_PAIRES_A53_PARTIEL_2026-10-29.md)
et [premier arrêt/correction](NORMALES_MEMOIRE_CINQ_PAIRES_LANCEUR_REFUSE_2026-10-29.md).

La vérification locale suivante suit 24 buffers de normales par candidat :
zéro référence persistante après collecte, avec témoin positif de 524 288 octets
correctement détecté puis libéré. Cela écarte une rétention JavaScript systématique
dans ce scénario PC, sans expliquer le PSS A53. La prochaine expérience locale
vise le raster RGBA temporaire précédant la conversion RG, avec identité d'octets
obligatoire ; aucun changement produit ni nouvel APK dans ce lot. Voir
[durée de vie des buffers](NORMALES_DUREE_VIE_BUFFERS_LOCALE_2026-10-29.md).

L'essai local RG direct est maintenant validé : 1 Mio d'allocation temporaire
évité par tuile de 512 × 512, 24 réponses worker identiques octet par octet et
22 images exactes. Six tests ciblés et les 2 015 tests produit passent ; les
sept défauts de format historiques bloquent toujours le check global. Aucun
gain PSS Android déduit et aucun nouvel APK installé. La suite est la préparation
locale d'un APK candidat et d'un protocole lié à ses empreintes. Voir
[génération RG directe](NORMALES_RG_DIRECT_LOCAL_2026-10-29.md).

La préparation suivante est terminée : un seul nouvel APK RG direct signé,
référence mémoire réutilisée, payload Android identique et plan distinct lié
aux nouvelles empreintes. Les 39 tests du conducteur passent, sans accès A53
ni gain PSS supplémentaire. La prochaine étape est la comparaison native après
accord distinct ; aucun nouveau pilote du lecteur. Voir
[APK et comparaison prêts](NORMALES_RG_DIRECT_APK_ET_COMPARAISON_PREPARES_2026-10-29.md).

Mise à jour du 12 octobre : après autorisation distincte, le nouveau Diagnostic
RG/gardes passe l'admission fonctionnelle A53. Les shaders visibles utilisent les
normales compactes, gestes et restauration passent ; zéro erreur de suppression
observée contre au moins 128 pour la référence. L'entrant et toutes ses petites
données sont restaurés exactement. Les poses 3D diffèrent : aucune performance
globale n'est déduite de cette paire. Voir
[admission A53](NORMALES_RG_GARDES_ADMISSION_A53_2026-10-12.md).

La préparation locale suivante valide le cadrage imposé, le masque de couverture
du viewport et le comptage des présentations. Le masque rejette une vue à 11,3 %
malgré un nombre identique de tuiles ; la paire fonctionnelle précédente est
refusée pour la performance. Cette préparation locale a été validée avant le
pilote appareil décrit ci-dessous. Voir [préparation des mesures](NORMALES_PREPARATION_MESURES_2026-10-12.md).

Le pilote suivant est désormais passé sur A53 : les deux versions soumettent le
même cadrage, les mêmes 60 rasters physiques finaux, avec 100 % de couverture
avant/après. Un écart de préchargement inactif (cache 105 contre 84→104) empêche
encore une comparaison de RAM. Présentation Android, horloges, PSS et répétitions
restent ouverts. Voir [admission de la méthode](NORMALES_METHODE_MESURE_A53_2026-10-12.md).

Le contrôle local suivant décrit désormais les identités/LRU du cache et les
files privées de terrain/workers : 32 tests passent par assemblage et TypeScript
est valide. Il refuse les anciennes données pour une comparaison de RAM ;
empreintes des ressources inactives et admission A53 restent à faire. Voir
[préparation du contrôle résident](NORMALES_RESIDENCE_PREPARATION_2026-10-12.md).

Les empreintes des rasters résidents et des hauteurs CPU sont maintenant validées
en local : 18 cas du helper et 11 contrôles navigateur par variante, sans changement
de cache/LRU ni réhydratation inactive. Pixels et partage des ressources sont
comparés, mais coût A53, fenêtres/horloges et PSS restent ouverts. Voir
[préparation du contenu résident](NORMALES_CONTENU_RESIDENT_PREPARATION_2026-10-12.md).

Les fenêtres et conversions d'horloge sont préparées : 13 tests Node et 20 tests
Python passent, avec une fourchette de présentations qui conserve les marges.
La relecture de trace utilise des ancres synthétiques ; alignement et coût A53
restent à qualifier. Voir
[fenêtres et horloges](NORMALES_FENETRES_HORLOGES_PREPARATION_2026-10-12.md).

Les deux APK portant ces contrôles sont construits et signés : 546 contenus
natifs et 67 fichiers web par variante vérifiés, workers/Three inchangés, démarrage
minifié et bridges locaux validés. Aucun APK installé ; automate du prochain
pilote, coûts/horloges A53 et PSS restent ouverts. Voir
[APK préparés](NORMALES_APK_CONTROLES_PREPARES_2026-10-12.md).

L'automate de ce pilote est maintenant préparé : 33 tests Node et 5 tests Python
vérifient les arrêts, sauvegardes, hooks, traces et restauration après erreur.
Il compare les caches/contenus avant la fenêtre du candidat et conserve les
échecs sans relance automatique. Aucun nouvel accès A53 ni gain de performance ;
installation distinctement autorisée et admission native restent à faire. Voir
[pilote préparé](NORMALES_PILOTE_CONTROLES_PREPARATION_2026-10-12.md).

Le pilote autorisé est ensuite arrêté sur A53 : résidence 2D admise (65 entrées,
45 actives, snapshot maximal 3,2ms), mais garde de coût résident échoué pendant
la préparation 3D de la référence. Aucun candidat installé ni fenêtre mesurée.
APK entrant et fichiers sauvegardés restaurés exactement, production/Progressive
préservés. La suite revient à l'observateur local, sans relance de cette paire ni
gain natif revendiqué. Voir [résultat du pilote](NORMALES_PILOTE_CONTROLES_A53_2026-10-12.md).

La suite locale prépare une lecture légère des travaux privés avant les
manifestes complets : 25 tests Node, quatre contrôles des vrais modules par
variante et TypeScript passent. Le plafond 5ms et le délai global 60s restent
fixes ; les erreurs conservent désormais leur durée/phase mesurée. Aucun nouvel
APK ni essai A53. Raccordement au nouveau pilote et APK restent à préparer. Voir
[attente locale](NORMALES_ATTENTE_QUIESCENCE_LOCAL_2026-10-12.md).

Le nouveau pilote est raccordé et les deux APK d'attente sont signés/vérifiés :
35 tests Node et cinq Python, démarrage minifié des deux apps, 546 contenus natifs
et 67 fichiers web exacts, worker/Three inchangés. Aucun accès A53 supplémentaire,
installation ou gain natif. Le prochain pilote nécessite son autorisation
distincte ; le précédent reste consommé. Voir
[APK et pilote prêts](NORMALES_APK_ATTENTE_PREPARES_2026-10-12.md).

Le pilote d'attente est ensuite exécuté et arrêté sur A53 en2D : lecture légère
sous budget (maximum1,8ms), premier manifeste complet5,9ms >5ms, dont cache3,5ms
et actives1ms. Aucun candidat installé ni fenêtre mesurée. Entrant et fichiers
sauvegardés restaurés, production/Progressive et Git exacts. Méthode non admise,
paire consommée ; prochaine analyse locale du manifeste, sans gain natif. Voir
[pilote d'attente A53](NORMALES_ATTENTE_PILOTE_A53_2026-10-12.md).

Le prototype local suivant réduit les temporaires du manifeste : sorties exactes
sur 500 populations, 13 tests Node et cinq contrôles des vrais modules par
variante, TypeScript vert. Les chronométrages Node/Chromium sont mixtes ou à la
résolution de mesure : pas de gain régulier établi, prototype non retenu pour
nouveaux APK. Suite locale : définir une capture complète avec canonisation sur
PC, sans relancer les paires closes. Voir
[prototype du manifeste](NORMALES_MANIFESTE_ALLOCATIONS_LOCAL_2026-10-12.md).

Le 13 octobre, la capture brute complète puis le tri sur PC sont validés en
local : 16 tests Node, 23 tests par variante, trois contrôles de pixels Chromium
et TypeScript passent. Le premier contrôle complet coûte environ 17–22 % de moins
dans ces bancs ; les appels répétés Chromium sont souvent équivalents. Le coût
du tri sur PC est séparé et inclus dans le délai partagé de 60s ; le plafond
5ms concerne désormais la capture brute. Aucun gain produit/A53 ni coût natif
de transfert qualifié. Suite : raccorder le nouveau lanceur, puis préparer ses
APK ; aucune relance des paires closes. Voir
[capture et tri sur PC](NORMALES_CAPTURE_PC_LOCAL_2026-10-13.md).

Le lanceur est ensuite raccordé et les deux nouveaux APK Diagnostic de capture
brute sont signés/vérifiés : 41 tests Node, cinq Python, démarrage minifié,
conversion hôte et 546 contenus natifs/67 fichiers web exacts par variante.
Capture, transfert observé et tri restent séparés ; le coût natif du transfert
et l'admission A53 restent ouverts. Aucun accès téléphone ou installation ;
prochaine étape après autorisation distincte : le nouveau pilote, sans relancer
les anciennes paires. Voir
[APK de capture préparés](NORMALES_APK_CAPTURE_PC_PREPARES_2026-10-13.md).

Le pilote autorisé franchit ensuite la garde de capture complète sur A53 :
référence 2D stable (65 entrées/45 actives, maximum 4ms), puis trois captures 3D
stables (120/57, maximum 1,8ms). Il s'arrête à l'empreinte sur un type d'image
non supporté. Aucun candidat installé ni fenêtre mesurée ; entrant et fichiers
sauvegardés restaurés, six contrôles exacts. Méthode globale non admise,
sans gain produit revendiqué. Suite locale : étendre le lecteur d'images et
conserver les contrôles 3D avant l'empreinte. Voir
[résultat A53 de la capture brute](NORMALES_CAPTURE_PILOTE_A53_2026-10-13.md).

Le lecteur est ensuite corrigé en local pour ImageBitmap, canvas HTML et
OffscreenCanvas : témoins mutables bornés à 4Mio et relecture finale synchrone,
classes de propriétaires comparées entre variantes. Résidence/couverture 3D
sont conservées avant l'empreinte. 44 tests Node, 23 module/contenu et 35 contrôles
Chromium par variante passent, sans téléphone ni nouvel APK. Le type exact du
dernier arrêt A53 reste inconnu ; nouveaux APK et pilote restent à préparer.
Voir [lecteur canvas validé](NORMALES_CANVAS_CONTENU_LOCAL_2026-10-13.md).

Les deux APK avec ce lecteur et le nouveau lanceur complet sont ensuite signés
et vérifiés : 44 tests Node, cinq Python, démarrage minifié et 546 contenus natifs/
67 fichiers web exacts par variante. Types et garde des témoins sont conservés,
preuves 3D enregistrées avant empreinte. Aucun téléphone ni installation ; nouvel
essai distinct après autorisation, sans relancer la paire précédente. Voir
[APK avec lecteur canvas](NORMALES_APK_CANVAS_PREPARES_2026-10-13.md).

Le pilote canvas autorisé passe ensuite les captures complètes A53 : référence
2D 65/45, maximum 4,1ms ; 3D 120/55, maximum 2,2ms ; couverture réelle 100 %.
Il s'arrête sur la limite de 4Mio de témoins de pixels mutables. Preuves 3D
conservées, aucun candidat installé ni fenêtre mesurée ; entrant restauré,
six contrôles exacts. Méthode globale non admise, seuil conservé. Suite locale :
vérification des images sans retenir tous leurs pixels simultanément. Voir
[résultat du pilote canvas](NORMALES_CANVAS_PILOTE_A53_2026-10-13.md).

Le prototype local suivant conserve un SHA-256 de 32 octets par canvas et
effectue une relecture finale synchrone, avec les mêmes critères et limites.
120 canvas synthétiques terminent en 470,5ms sur PC, témoins 3 840 octets ; le
petit cas complet est plus lent (59 contre 49,9ms), sans gain d'affichage déduit.
Trois cas SHA, 23 module/contenu et 39 Chromium par variante passent, corpus et
sources épinglés. Aucun téléphone/APK ; coût A53 et lanceur complet restent à
préparer. Voir [témoins compacts](NORMALES_TEMOINS_COMPACTS_LOCAL_2026-10-13.md).

Les deux APK et le nouveau pilote à témoins compacts sont maintenant préparés
localement : signatures, 546 contenus natifs/68 fichiers web par APK, licence,
démarrage minifié, 46 tests Node et cinq Python contrôlés. L'admission côté PC
refuse les anciennes empreintes ; sources de hachage épinglées. Capture 5 ms,
collecte 60 s et contenu 30 s restent bornés, sans plafond relevé. Aucun accès
A53 ni gain natif ; prochain pilote soumis à une autorisation distincte pour
ces APK. Voir [préparation compacte](NORMALES_APK_TEMOINS_COMPACTS_PREPARES_2026-10-13.md).

Le pilote compact autorisé est clos : première capture complète 2D rejetée à
6,2 ms contre 5 ms, dont 5,2 ms dans le manifeste cache. Aucun contenu compact,
3D, candidat ou fenêtre atteint ; aucune évaluation native des témoins compacts.
L'entrant et les fichiers sauvegardés sont restaurés, six contrôles vrais.
La suite revient au coût interne de la capture cache en local, sans hausse du
seuil ni relance de cette campagne. Voir [arrêt A53](NORMALES_TEMOINS_COMPACTS_PILOTE_A53_2026-10-13.md).

L'analyse locale du contrôle cache écarte une réduction des recherches Map pour
un nouvel APK : 100 cas minifiés conservent les métadonnées, mais aucun gain
régulier sur la première capture. Un complément de message d'arrêt fournit
les tailles du cache/actives/fading en O(1), uniquement après refus. 19 tests
Node, six vrais modules par variante et TypeScript passent ; seuil 5 ms,
collecte 60 s et contenu compact inchangés. Cause A53 encore inconnue,
aucun téléphone/APK dans ce lot. Voir [analyse du cache](NORMALES_CACHE_CAPTURE_DIAGNOSTIC_LOCAL_2026-10-13.md).

Le lanceur ciblé de la référence seule en 2D est préparé : 48 tests passent,
nouvelle erreur du snapshot conservée par le vrai adaptateur avec I/O simulées,
ancien A53 non reclassé, arrêts et six vérifications de restauration exigés.
Collecte 60 s/capture 5 ms inchangées ; aucun candidat/3D/trace/fenêtre, APK ou
téléphone dans ce lot. Le lancement reste désactivé jusqu'à qualification d'un
APK de référence propre à ce contrôle, puis autorisation distincte. Voir
[diagnostic préparé](NORMALES_CACHE_DIAGNOSTIC_PILOTE_LOCAL_2026-10-13.md).

L'APK unique de référence est maintenant signé/vérifié et lié au lanceur :
546 contenus natifs/68 web exacts, workers/Three inchangés, erreur à compteurs
vérifiée dans l'application minifiée avec horloge synthétique restaurée. Les
48 tests du lanceur inchangé sont réutilisés après SHA ; aucun téléphone ou
gain natif. Un seul APK, D libre 9,00 Gio, installation non autorisée dans ce
lot ; suite : diagnostic 2D ciblé après accord distinct. Voir
[APK de référence prêt](NORMALES_CACHE_APK_REFERENCE_PREPARE_2026-10-13.md).

Le diagnostic autorisé de la référence 2D est maintenant terminé/restauré :
cache stable 65/45 actives, trois captures 5,0/1,5/1,0 ms, collecte 11757 ms,
six contrôles de restauration vrais. Première capture exactement au plafond,
aucun gain natif ou cause du précédent dépassement déduit ; nouveaux compteurs
d'erreur non sollicités ici. Aucun candidat/3D/contenu/trace/PSS. Suite locale :
contrôle de référence 3D et contenu compact avec APK actuel réutilisé. Voir
[diagnostic A53](NORMALES_CACHE_DIAGNOSTIC_REFERENCE_A53_2026-10-13.md).

Le parcours référence 2D→3D/contenu compact est maintenant préparé en local :
52 tests, couverture/cadrage/résidence/contenu entier et compteurs exigés,
preuves 3D conservées avant empreinte, restauration à six contrôles. Adaptateur
natif inchangé, APK existant relu/raccordé, aucune construction ou téléphone.
Budgets inchangés, pas de candidat/trace/fenêtre ; essai appareil non autorisé
dans ce lot. Voir [référence 3D prête](NORMALES_REFERENCE_3D_CONTENU_PREPARATION_2026-10-13.md).

Le contrôle de référence 3D est ensuite exécuté : couverture 100 %, résidence
120/57 actives sous 5 ms, empreinte complète en 4,35 s et 43 canvas relus avec
1 376 octets de témoins. Le validateur final compare deux formes de caméra
incompatibles : résultat original non admis, malgré position/cible/origine et
dernière soumission concordantes. Restauration à six contrôles réussie à
19:22:37 Suisse. Suite locale : corriger ce validateur et sa fixture puis relire
les données sauvegardées, sans relance native. Aucun candidat/FPS/PSS ni gain
produit démontré. Voir [contrôle 3D A53](NORMALES_REFERENCE_3D_CONTENU_A53_2026-10-13.md).

Le validateur caméra est corrigé en local : champs correspondants demandés/
observés et dernière soumission entière comparés, fixture avec vraie caméra
Three.js. 62 tests passent ; les données réelles A53 sauvegardées passent la
relecture corrigée, sans changer l'échec natif original. Aucun nouvel accès
téléphone/APK ou gain mémoire/fluidité. Suite locale : raccordement de cette
correction au parcours référence/candidat et vérification des liaisons APK,
avant un essai distinctement autorisé. Voir
[correction caméra locale](NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md).

La comparaison avec le validateur corrigé est maintenant préparée : 64 tests
Node, cinq Python réutilisés après SHA, deux APK compacts existants exacts,
contrôle de caméra avant/après chaque fenêtre de 30 s et six vérifications de
restauration exigées. Aucun accès téléphone ou nouveau binaire ; liaison native
techniquement prête, installation non autorisée. Deux mêmes observateurs
embarqués, sans mélanger le complément de compteurs du diagnostic référence.
Ce pilote reste une admission de méthode, sans conclusion FPS/PSS ou promotion.
Voir [comparaison préparée](NORMALES_COMPARAISON_CAMERA_PREPARATION_2026-10-13.md).

Le pilote de paire caméra est exécuté puis arrêté au premier manifeste complet
2D de la référence : 5,6 ms >5 ms, dont cache3,1 ms. Seize lectures légères
passent, mais aucune capture complète n'est admise ; cachecomplet inconnu.
Aucun candidat/3D/contrôlecaméra/trace/fenêtre/FPS/PSS. Restauration à six
contrôles réussie à19:47:29 Suisse. Campagne consommée, pas de nouveau test
appareil : prochaine action locale sur la stratégie et le coût du contrôle
complet, sans seuil relevé ou passage favorable recherché. Three.js conservé,
RG/gardes isolé. Voir [arrêt du pilote](NORMALES_COMPARAISON_CAMERA_PILOTE_A53_2026-10-13.md).

L'étude locale suivante teste une capture spécialisée et une visite protégée
du vrai BoundedCache : 11 tests Node, sept vrais modules par variante et
TypeScript passent, sorties complètes conservées. Le banc final donne un
premier appel médian plus court dans les six modèles A53 reconstruits, mais
les appels répétés régressent jusqu'à9,4 % et la borne512HTML de11,5 % à froid.
Aucune piste sélectionnéeAPK, aucune marge native5ms ou gain produit acquis.
Les arrêts6,2/cache5,2ms et5,6/cache3,1ms sont relus, sans accèsphone/retry.
Suite locale : contrat de transport brut compact/versionné conservant toutes
les métadonnées et la reconstruction canonique exacte. Voir
[étude du contrôle complet](NORMALES_CAPTURE_SPECIALISEE_LOCAL_2026-10-13.md).

Le transport dense est étudié : 13 tests, 1 000 populations et neuf captures
natives sauvegardées reconstruits exactement, messages−29 %2D/−41 %3D.
Mais le banc final est plus lent dans les six modèles observés : premierappel
+10…19 %, répétés+12…66 %. Piste non sélectionnéeAPK, pas raccordement aux vrais
modules ou au lecteur d'empreinte v2 inchangé ; aucun A53 ou gain produit.
Suite locale : auditer le contrat de mesure et la position des contrôles par
rapport aux fenêtres, sans relever les budgets ni reclasser les échecs passés.
Voir [étude du transport dense](NORMALES_TRANSPORT_DENSE_LOCAL_2026-10-13.md).

L'audit du 15 octobre confirme que la méthode native reste non admise au-delà
du seul plafond 5 ms : l'empreinte complète implique de nombreuses relectures
(440 déduites pour la préparation sauvegardée), aucun contrôle de retour mémoire
n'est raccordé, et les gardes caméra/horloge restent actifs pendant la fenêtre.
Six cas comptés et 100 callbacks composés sont vérifiés en local, sans mesure
de coût A53. Le pilote d'admission n'intègre encore ni collecte PSS attribuée
ni comptage des présentations dans son analyse. Budgets et échecs conservés,
aucun nouvel APK ou accès appareil ; prochaine action : banc local ciblé des
hooks, pas une nouvelle variante de capture. Voir
[audit de la méthode](NORMALES_AUDIT_METHODE_MESURE_2026-10-15.md).

Le 16 octobre, le banc ciblé des gardes est clos : 29 tests et 60 contextes
Chromium, poses et pixels exacts. La réutilisation des seuls tableaux privés
de vérification réduit le coût médian composé caméra/horloge d'environ11 %
en callbacks et15 % en soumission WebGL synthétique SwiftShader ; une paire
de callbacks régresse de48 % et reste conservée. Candidat retenu pour un
raccordement expérimental local seulement, sans APK ni gain produit/A53.
Le plafond5ms, la préparation/neutralité mémoire, PSS et présentation natives
restent ouverts. Voir [coût local des gardes](NORMALES_COUT_HOOKS_RENDU_LOCAL_2026-10-16.md).

Le garde allégé est ensuite raccordé aux vrais assemblages : TypeScript complet
à zéro diagnostic, trois tests d'intégration par variante, démarrage minifié et
passages UI2D→3D→2D passent. Trois cycles par variante restaurent caméra/matrices,
demande et hooks, sans erreur GL observée. Aucun pack ou terrain final qualifié,
APK, A53 ou nouveau gain mesuré. Le banc révèle aussi que le profil se prépare
dans l'objet JSON `suntrail_settings`, et non par clés individuelles : l'ancien
conducteur devra être réaudité avant réemploi. Campagnes et preuves anciennes
inchangées ; prochaine action locale : préparation/vérification des réglages.
Voir [raccordement du garde](NORMALES_RACCORDEMENT_GARDE_LOCAL_2026-10-16.md).

La préparation des réglages est ensuite qualifiée localement : format/version et
preset extraits des sources, 30 champs effectifs contrôlés, 16 tests Node et deux
tests du vrai chargeur passent. Six contextes des Web compilés existants restaurent
la chaîne d'origine, y compris après refus volontaire ; pas de script persistant
ou modification du statut Pro. Le preset Équilibré réapplique ses couches standard,
ce qui interdit de supposer qu'un JSON contradictoire les désactive. Les anciens
lanceurs et campagnes restent inchangés ; aucune qualification Android/PSS/FPS.
Cette correction de profil est close ; reste à décider d'un protocole cohérent
d'admission des mesures, sans nouvelle capture/APK à l'aveugle. Voir
[préparation des réglages](NORMALES_PREPARATION_REGLAGES_LOCALE_2026-10-16.md).

Le protocole d'admission v1 est ensuite fixé : référence technique, calibration
de la méthode, puis seulement comparaison d'un candidat. Le plafond de 5 ms et tous
les refus passés restent intacts. Des critères distincts encadrent les effets
des gardes/trace/préparation et la stabilité PSS ; ils ne sont pas déjà qualifiés.
Aucun nouvel APK ou essai A53 justifié à ce stade. Prochaine action locale :
raccorder les présentations attribuées dans un nouvel analyseur hors ligne,
sans relancer l'analyseur natif consommé. Voir
[protocole d'admission](NORMALES_PROTOCOLE_ADMISSION_MESURES_2026-10-16.md).

Le comptage est ensuite raccordé dans un nouvel analyseur hors ligne : enveloppes
d'horloge, attribution Diagnostic, liens SurfaceFlinger, déduplication et refus
explicites. Seize tests locaux passent ; cinq requêtes sont compatibles avec le
lecteur réel sur une trace archivée, sans fenêtre native réanalysée. Ce résultat
ne qualifie pas les horloges physiques, la perturbation du montage ou le PSS ;
aucune comparaison A53 ni promotion n'en découle. Voir
[analyse des présentations](NORMALES_ANALYSE_PRESENTATIONS_LOCALE_2026-10-16.md).

La préparation des lecteurs d'horloges et PSS est ensuite validée localement :
huit ancres raccordables à l'alignement, parsing PSS strict et plateau borné à
60 secondes avec identités stables, contrôle de chaque processus et de la somme.
Seize tests passent ; quatre textes archivés sont relus sans modifier leurs
résultats historiques. Les lecteurs réels, leur coût et l'attribution indépendante
restent à qualifier ; aucun nouveau résultat A53. Voir
[préparation horloges/PSS](NORMALES_PREPARATION_HORLOGES_PSS_2026-10-16.md).

L'adaptateur Android en lecture seule et sa conservation sont ensuite préparés :
commandes fixes, délais/sorties plafonnés, preuves brutes et arrêt du client,
vérifications PID/UID/début de vie/liaisons WebView et série PSS raccordée.
Seize tests locaux passent, sans exécution du SDK ADB ni accès au téléphone.
Les délais de persistance et l'arrêt des descendants ne sont pas qualifiés ;
attribution indépendante et coût natif restent ouverts. Voir
[adaptateur en lecture seule](NORMALES_ADAPTATEUR_LECTURE_SEULE_LOCAL_2026-10-16.md).

Le lecteur navigateur est ensuite préparé : cible/contexte/epoch vérifiés,
lecture à budget de 250 ms, protocole limité, messages et erreurs conservés.
Douze tests passent ; un vrai Chromium local valide la fonction d'horloge originale,
huit ancres sur une seule horloge hôte et le refus après rechargement avec même
epoch. BOOTTIME synthétique, aucune mesure A53 ou borne physique acquise.
Reste l'assemblage du futur conducteur et sa calibration. Voir
[lecteur d'horloge navigateur](NORMALES_LECTEUR_HORLOGE_NAVIGATEUR_LOCAL_2026-10-16.md).

## Résultats utilisables et limites

| Changement                    | Résultat acquis                                                                                                                                                                              | Décision actuelle                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Caméra                        | Convergence automatique, arrêt des demandes résiduelles au repos ; essai A53 et retour humain sans saut gênant ; qualification locale complète                                               | Intégré localement, commit `f909fb00` ; pas publié dans ce travail                                              |
| Zoom avant 2D                 | La carte chargée reste visible pendant l’attente des détails ; preuve visuelle locale et A53, demandes inchangées et fonds libérés à convergence                                             | Intégré localement, commit `17ecefcb` ; bénéfice de continuité, sans accélération ni économie mémoire démontrée |
| M, enveloppe de sonde solaire | Cinq paires A53 comparables : environ 90 % de durée en moins pour un lot de trois sondes, sorties exactes ; une paire ultérieure de navigation chaude de 60 s est fonctionnellement appariée | Intégré au principal en opt-in le 30 octobre, désactivé par défaut ; aucune activation générale                                        |
| Continuité 2D→3D              | Conservation et libération des images existantes démontrées ; essai chaud ABBA sans avantage visuel régulier ; essais précoces arrêtés par le coût du contrôle                               | Prototype isolé ; aucune adoption ; série d’admission précoce close                                             |

La sonde solaire calcule l’exposition/les ombres d’un point pendant la journée.
M accélère ce calcul synchrone spécifique. Il ne remplace pas le moteur de rendu,
ne calcule pas tout le relief plus vite et n’est pas appliqué automatiquement
à l’analyse solaire d’un parcours. Le contrôle A/M de 60 s est fonctionnel,
avec préparation commune et rasters exacts ; ce n’est pas une campagne répétée
de performance, et les calculs solaires sont hors de la fenêtre de navigation.

## Position dans le plan initial

| Étape du plan                            | Preuves et état                                                                                                                                                            | Ce qui reste ouvert                                                                                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Référence et attribution             | Référence conservée, diagnostics CPU/ressources, traces et PSS attribuées aux processus sur les périmètres mesurés                                                         | Attribution exhaustive des ressources uniques, uploads et pics ; séparation présentation GPU/CPU ; aucune comptabilité globale définitive                                  |
| 1 bis — Affichage progressif prioritaire | Caméra et zoom 2D adoptés ; I/J non retenus ; prototype de continuité 2D→3D clos après deux gardes visuelles échouées sur trois                                            | Objectif global non qualifié ; ne pas relancer ce prototype inchangé                                                                                                       |
| 2 — Dédupliquer le parent                | F réduit les appels de lecture ; E réduit les intervalles de calcul du relief dans 15 paires natives sur trois scènes                                                      | Aucun gain global régulier de fluidité/RAM ; pas de promotion. Les essais F historiques à horloge figée ne qualifient pas la navigation normale                            |
| 3 — Buffer CPU et upload communs         | K supprime une représentation bitmap DEM éligible ; preuves locales, tests natifs prolongés et variante minimale corrigée                                                  | Les observations mémoire positives du premier prototype ne se transfèrent pas au lot minimal : deux paires corrigées montrent fluidité/PSS variables. K reste expérimental |
| 4 — Partager les données résidentes      | Audit et prototype CPU exacts ; 24 tests avec cache borné, source commune et propriétaires contrôlés                                                                       | Variante CPU avec cache 64/256/1024 Kio close : lectures locales encore 2,36 à 6,63× plus lentes. Pas d’intégration, de gain PSS ou de qualification GPU/native            |
| 5 — Samplers préparés                    | L accélère certains usages sur relief connu en desktop ; M accélère la sonde solaire sur A53                                                                               | L non promu ; M intégré opt-in, désactivé par défaut. Qualification générale et usages asynchrones restent distincts                                    |
| 6 — Pool GPU borné                       | Piste conditionnelle du plan                                                                                                                                               | Pas de prototype qualifié retrouvé. À envisager seulement après preuve d’allocations coûteuses et budget de rétention explicite                                            |
| 7 — Formats et durée de vie | RG et gardes admis fonctionnellement ; RG direct comparé sur A53 : cinq paires complètes, gain initial mais surcoût PSS après évictions dans les cinq paires | RG direct non retenu pour intégration mémoire ; conserver les textures actuelles. Pas de répétition identique. Gardes de durée de vie, FPS et autres formats restent des sujets distincts |
| 8 — Envois GPU                           | Les mécanismes de cache existants sont pris en compte dans l’audit                                                                                                         | Pas de duplication d’uploads qualifiée justifiant une réécriture du renderer ; priorité basse et conditionnelle                                                            |

Ce tableau décrit l’avancement des expériences, pas un pourcentage de livraison.
Une piste évaluée et écartée n’est pas une optimisation livrée. Les étapes
conditionnelles n’imposent pas de construire tous les candidats pour conserver
les deux corrections déjà validées.

Les résultats A/E emploient Grindelwald, Zurich et **Zermatt** : ils ne ferment
pas le cas Matterhorn original, dont le pack ne contient que 31/34 tuiles
complètes. Les proxies XYZ, callbacks RAF, soumissions CPU, PSS ponctuelles
et simples comptes de ressources ne remplacent pas la couverture des pixels,
les frames présentées, les pics mémoire ou les mesures d’énergie.

## Pourquoi les derniers tests précoces sont clos

Le dernier contrôle sur la référence a pris 9 ms, dont 6,5 ms dans la lecture
compacte des phases, contre un plafond de 5 ms. Les arrêts précédents ne
désignent pas tous la même étape : contrôle initial 65,8 ms, contrôle allégé
5,6 ms, puis référence compacte admise à 4,3 ms mais candidat arrêté avant
lecture à 19,1 ms. Aucun résultat invalide ne devient un passage comparable.

Ces durées murales ne séparent pas CPU, suspension, ordonnancement et coût
de mesure. La série est close ; il n’est pas justifié d’augmenter le budget,
de reconstruire les APK inchangés ou de réessayer jusqu’à obtenir deux passages.
La comparaison ABBA à partir d’une 2D complètement chargée est valide pour
ce scénario, mais elle ne reproduit pas le défaut de chargement précoce.

## Étapes locales terminées depuis ce bilan initial

Le banc de continuité visuelle locale a été exécuté et clos : 75 contrôles
fonctionnels passent, mais deux des trois gardes de couverture échouent.
Le cas partiellement chargé et les contre-exemples de hauteur sont conservés ;
aucune promotion. Voir `CONTINUITE_2D_3D_PRECOCE_VISUELLE_LOCALE_2026-10-11.md`,
commit `5b068a5a`. SwiftShader, textures synthétiques et attente simulée ne
qualifient pas les performances Android.

L’audit parent `a4e31eca` rejette une lecture parent directe qui changerait les
altitudes. Le prototype CPU `b888e66c` reproduit les consommateurs physiques et
les propriétaires, avec une économie de tableaux potentielle mais un surcoût
de lecture. L’essai suivant de cache borné conserve les valeurs exactes et
teste trois budgets et quatre profils : aucune médiane n’égale la référence
actuelle. Cette variante CPU est close, sans campagne appareil ni intégration.
Voir `PARTAGE_DEM_PARENT_AUDIT_LOCAL_2026-10-11.md`,
`PARTAGE_DEM_PARENT_PROTOTYPE_CPU_2026-10-11.md` et
`PARTAGE_DEM_PARENT_CACHE_BORNE_2026-10-11.md`.

L’audit local des normales (étapes 1/7) confirme un stockage RGBA8 à quatre
octets par texel malgré l’encodage compact RG. Les initialisations répétées
et les propriétaires partageant la même texture ne dupliquent pas l’allocation
dans ce banc. Les cinq cycles ordinaires reviennent au compteur initial.
Cependant, 57 contrôles sur 58 passent : la libération après perte/restauration
du contexte produit l’erreur GL 1282. Un contrôle indépendant sans interception
GL reproduit l’erreur et le double écouteur de libération. Voir
`NORMALES_TEXTURES_FORMAT_PROPRIETAIRES_2026-10-11.md`. Aucune preuve de gain
PSS, de fluidité native ou d’économie RG8 réalisée.

Le contre-test local de libération/restauration est maintenant terminé : vingt
cas, 636 assertions, dix références avec erreur 1282 et dix candidats avec
erreur 0. Une protection de suppression des handles invalides conserve les
pixels et les propriétaires. Elle reste isolée dans le banc, sans modification
de SunTrail ou des dépendances ; les anciens écouteurs d'une texture encore
vivante ne sont pas purgés immédiatement. Voir
`NORMALES_RESTAURATION_LIBERATION_LOCALE_2026-10-11.md`.

Le prototype physique RG8 des normales compactes est maintenant validé
localement : 36 comparaisons, 820 assertions, octets R/G et rendus filtrés
vertex/fragment exacts, rangées impaires et halo parent conservés. Les normales
512² demandent 512 Kio de texels au lieu de 1 Mio, avec un buffer CPU RG de
512 Kio retenu ; le tableau RGBA transitoire avant packing existe encore.
Aucun gain PSS ou de fluidité native acquis. Le repli non compact garde RGBA8.
La libération après restauration reste l'axe distinct de protection : erreur
1282 sans elle pour les deux formats, erreur 0 avec elle. Voir
`NORMALES_RG8_PROTOTYPE_LOCAL_2026-10-11.md`. Aucun code produit intégré.

Le raccordement isolé au vrai TileWorker/gestionnaire/Tile est maintenant
validé : 75 tests, programme TypeScript complet et 21 paires/181 assertions
navigateur, réponses mixtes, replis, annulation et réponse partagée conservés.
Deux chauffes puis cinq paires alternées par taille mesurent la représentation
et le temps total ; aucune accélération globale démontrée. À 512², le buffer
RG retenu vaut 512 Kio, mais 1 Mio de RGBA transitoire subsiste avant packing.
Un bitmap écarté dans une fusion mixte n'est pas fermé sans preuve de dernier
propriétaire. Voir `NORMALES_RG8_RACCORDEMENT_LOCAL_2026-10-11.md`.

La vraie chaîne jusqu'aux shaders de terrain est contrôlée : vingt cycles,
928 assertions, dix paires de rendus identiques. Les deux normales GPU 512²
demandent 2 Mio RGBA contre 1 Mio RG ; le cache de six textures estime 6 contre
5 Mio. Mais après restauration, d'anciens uniformes gardent 512 Kio RG par cycle,
soit 2,5 Mio après cinq, malgré le GPU libéré. Le contre-test de nettoyage
historique ramène cette rétention à zéro sans teardown, avec 464 assertions et
cinq images identiques. Ce nettoyage reste un adaptateur expérimental ; voir
`NORMALES_RG8_CHAINE_RENDU_LOCALE_2026-10-11.md`. Aucun gain mémoire natif acquis.

La prochaine action justifiée est son raccordement isolé au vrai pool de
matériaux, avec générations bornées, réutilisation, profondeur et contrôle
TypeScript. Le RG seul n'est pas promu ; décider d'un APK Diagnostic après
qualification de cette correction. Le pool GPU de l’étape 6 et les regroupements
de l’étape 8 restent conditionnels : pas de duplication ordinaire qualifiée.
Ne pas reconstruire les APK, relancer les campagnes fermées ou combiner M pour
contourner les résultats. Aucun A53 nécessaire pour cette suite locale.

Le conducteur local de référence est assemblé : 12 tests ciblés et cinq replays
synthétiques vérifient les parcours fluidité/PSS séparés, les arrêts et la
restauration conditionnelle. Le cas à 5,6 ms reste refusé avant toute mesure.
Aucune entrée native ni conclusion téléphone ; raccordement réel, coût et
horloges restent ouverts. Voir
[conducteur local](NORMALES_CONDUCTEUR_LOCAL_2026-10-16.md).

Le transport cache aplati est écarté après qualification locale du 17 octobre :
neuf tests passent et les sorties restent exactes, mais les 120 contextes
Chromium montrent des régressions sur les six cas principaux malgré un JSON
plus petit. Aucun raccordement, APK ou essai A53 justifié par cette variante.
Voir [résultat négatif](NORMALES_CACHE_APLATI_LOCAL_2026-10-17.md).

Le lecteur effectivement compilé est maintenant identifié et les compteurs
d’échec sont raccordés aux deux assemblages Web, sans changer le manifeste
par défaut ni accélérer sa capture. Trois tests Node, neuf tests de modules
par variante, typage complet et deux Web minifiés passent. Les coûts natifs
restent ouverts. Voir [référence raccordée](NORMALES_REFERENCE_CAPTURE_RACCORDEE_2026-10-17.md).

La préparation CPU/temps écoulé distingue désormais les intersections sur les
données fournies d’une attribution réelle au processeur. Neuf tests Python
passent ; la trace historique vérifiée ne contient pas de données scheduler.
Elle ne permet donc pas d’expliquer le refus à 5,6 ms. Aucun nouvel essai A53 ;
voir [limites et préparation](NORMALES_CPU_TEMPS_ECOULE_LOCAL_2026-10-17.md).

Un appel réel de la référence Web minifiée est désormais repéré dans une trace
navigateur locale, avec PID/TID et deux horloges concordant avec Perfetto.
Seize tests passent ; le bracket inclut les marques et ne donne pas le CPU
exact du snapshot. Disponibilité WebView/coût natif ouverts ; aucun A53 ni APK.
Voir [faisabilité du repérage](NORMALES_APPEL_TRACE_NAVIGATEUR_LOCAL_2026-10-17.md).

Le contrôle de compatibilité A53 a révélé un crash natif pendant la demande du schéma
DevTools. La cause exacte reste ouverte ; cette route est exclue du nouveau contrôle.
Deux lectures minimales réussissent sur la WebView 155 du Diagnostic existant, avec
identité exacte, connexion retirée et même processus après trente secondes. Aucun snapshot
ni trace : les horloges CPU et les gains restent inconnus. Les entrées natives sont closes
après leur passage ; voir [compatibilité WebView](NORMALES_COMPATIBILITE_WEBVIEW_A53_2026-10-17.md).

Le cycle de trace est maintenant vérifié sur un navigateur local possédé : appel unique,
flux borné, trace d'un autre client préservée et récupération après accusé de démarrage
masqué. Vingt et un tests passent. Le bridge du banc est synthétique ; le raccordement
Android et les coûts CPU réels restent ouverts. Voir [cycle de trace local](NORMALES_CYCLE_TRACE_LOCAL_2026-10-17.md).

Le raccordement à identité exacte est validé localement avec dix-sept tests et un
navigateur réel synthétique. Sur A53, l'essai unique s'arrête à la garde de 64
messages pendant l'activation du canal, avant lecture du bridge ou des réglages.
Le processus reste actif et la connexion temporaire est retirée. Le refus est
conservé ; aucun coût natif ni gain nouveau. Voir [identité Diagnostic](NORMALES_IDENTITE_DIAGNOSTIC_2026-10-17.md).

Un raccordement distinct sans abonnement aux notifications réussit ensuite sur
l'A53 : dix messages, deux empreintes de réglages stables, objet libéré et connexion
retirée. Quinze tests locaux et un banc à 128 messages valident les gardes sans
augmenter le plafond de 64. La page n'expose pas le bridge ; l'APK installé est
identifié comme l'entrant restauré et ne contient pas les marqueurs de la référence
instrumentée actuelle dans ses JavaScript publics. Préparer cette vraie référence
avant mesure ; aucun gain natif acquis. Voir [raccordement sans notifications](NORMALES_RACCORDEMENT_SANS_NOTIFICATIONS_2026-10-17.md).

Un unique APK de référence instrumentée est ensuite préparé localement : 546
charges natives conservées, 68 fichiers Web et pack v6 exacts, signature/alignement
et lecture indépendante vérifiés. Le smoke confirme le bridge uniquement en mode
test et le refus simulé à 7 ms face à 5 ms. L'APK de retour et le certificat commun
sont vérifiés ; le conducteur natif avec sauvegarde/profil/restauration reste à
raccorder avant installation et mesure. Aucun accès téléphone ni gain de performance.
Voir [APK de référence préparé](NORMALES_REFERENCE_APK_PREPAREE_2026-10-17.md).

Le retour d'état est ensuite raccordé sur fixtures locales : sauvegarde scellée,
copie vérifiée et refus d'écrasement en cas de conflit ou travail encore actif.
Vingt-sept tests et dix sous-processus couvrent notamment une interruption entre
mouvements puis une reprise. Le Web du nouvel APK vérifie trente réglages dans
trois contextes et retrouve les chaînes d'origine. Les installations sont simulées ;
permissions, auteurs et transfert de données Android restent à raccorder avant
installation native. Aucun A53 ni gain mesuré. Voir [retour d'état local](NORMALES_RETOUR_ETAT_LOCAL_2026-10-17.md).

Le catalogue Android et le transfert d'archives sont ensuite préparés localement :
trois racines complètes, réception privée bornée et deux inventaires identiques
requis. Vingt-quatre tests passent avec des sous-processus locaux et des données
synthétiques, notamment contre modifications, omissions, liens et dépassements.
Aucun exécuteur Android, installation ou restauration native n'est activé. L'accès
réel aux racines, le format tar, les permissions/SELinux et les auteurs restent
à vérifier sur l'A53 avant le retour Android et la mesure. Aucun gain acquis.
Voir [adaptateur Android local](NORMALES_ADAPTATEUR_ETAT_ANDROID_LOCAL_2026-10-17.md).

Le contrôle A53 en lecture seule confirme ensuite les trois racines, mais révèle
le format Toybox/PAX SELinux réellement utilisé et le groupe/mode distincts du
stockage externe. Un lecteur local distinct conserve ces métadonnées ; dix-huit
tests passent, dont les trois vrais en-têtes de dossiers sans fichier utilisateur.
Trois processus isolés restent non attribués ; aucun arrêt, backup complet,
installation ou retour Android n'est effectué. Attribution des auteurs et essai
de retour sur fichiers synthétiques précèdent toujours la mesure.
Voir [compatibilité réelle A53](NORMALES_COMPATIBILITE_DONNEES_A53_2026-10-18.md).

Le rattachement des trois processus isolés désigne ensuite des applications
étrangères au Diagnostic. Une erreur d'enchaînement est conservée : la lecture
native a été lancée malgré un test local de doublons échoué ; aucune mutation
n'en résulte. Le parseur est corrigé et les métadonnées rejouées localement, sans
nouvelle tentative native. Dix-huit tests passent. Le test concret de retour
de petits fichiers synthétiques dans les trois espaces est prêt, avec création
exclusive et quarantaines conservées ; son écriture sur A53 attend l'accord du
propriétaire. Aucun retour de données utilisateur ou gain de performance acquis.
Voir [auteurs et test de retour préparé](NORMALES_AUTEURS_ANDROID_ET_TEST_RETOUR_PREPARE_2026-10-18.md).

Le test synthétique est ensuite explicitement autorisé et réussit pour l'espace
privé CE : original, stage restauré et état final A sont identiques octet pour
octet, avec quatre fichiers et leurs métadonnées exactes. Il s'arrête avant toute
écriture DE/externe sur une entrée de processus disparue. L'échec global reste
conservé ; aucun rejeu natif n'est effectué. Six tests locaux vérifient l'analyse
séparée de ce succès partiel. La reprise des deux autres espaces et le retour
utilisateur complet restent ouverts ; aucun gain de performance acquis.
Voir [retour synthétique A53 partiel](NORMALES_RETOUR_SYNTHETIQUE_A53_PARTIEL_2026-10-18.md).

Une préparation locale distincte cible ensuite uniquement DE/externe, avec un
nouveau jeton et sans rejeu CE. Treize tests passent : refus détaillé mais toujours
strict sur processus disparu, reçus durables par espace et arrêt à toute erreur.
Aucun accès téléphone dans ce lot. Le nouvel essai de deux minutes attend son
accord propre ; aucun retour de données réelles ni gain de performance acquis.
Voir [reprise DE/externe préparée](NORMALES_REPRISE_DE_EXTERNE_PREPAREE_2026-10-18.md).

L'essai DE/externe est ensuite explicitement autorisé et lancé une seule fois.
Le retour synthétique DE réussit : archives original/stage/final identiques et
reçu durable conservé dans le résultat global échoué. Le contrôle suivant refuse
une appartenance des processus modifiée, avant toute écriture externe. Six tests
locaux vérifient les preuves ; CE n'est pas rejoué. CE et DE sont donc vérifiés
pour les versions testées, l'espace externe reste ouvert. Aucun gain de fluidité
ou retour de données utilisateur acquis ; pas de réessai automatique.
Voir [retour DE A53 partiel](NORMALES_RETOUR_DE_A53_PARTIEL_2026-10-18.md).

L'audit local précise ensuite que le précontrôle externe contenait un candidat
`[tar]` sous l'UID Diagnostic. Son origine et son état restent inconnus ; le PID
qui a changé ne peut pas être identifié dans les preuves retenues. Le refus reste
justifié, sans assouplissement ni nouveau test A53. Le diagnostic générique peut
être précisé ultérieurement sans changer l'admission. Aucun gain de performance.
Voir [audit du blocage des processus](NORMALES_AUDIT_BLOCAGE_PROCESSUS_LOCAL_2026-10-18.md).

Le diagnostic détaillé est ensuite raccordé dans un conducteur distinct limité
à l'externe : refus direct de l'identité Diagnostic, synthèses avant/après à noms
hachés, PID modifiés explicités et erreurs de journalisation conservées. Aucun
critère n'est assoupli ni lecture native ajoutée. Dix-huit tests locaux passent ;
le nouvel essai externe est préparé et attend son accord distinct. CE/DE ne seront
pas rejoués. Aucun accès téléphone ou gain de performance dans ce lot.
Voir [garde détaillée et essai externe préparé](NORMALES_GARDE_PROCESSUS_DETAILLEE_PREPAREE_2026-10-18.md).

L'essai externe est explicitement autorisé puis lancé une seule fois. La garde
des processus passe et ses nouvelles synthèses sont conservées. Après trois
mutations, l'archive initiale est refusée au contrôle SELinux ; aucune restauration
ou reçu externe. Le flux brut refusé manque, donc l'entrée/étiquette exacte reste
inconnue. Cinq tests locaux vérifient l'arrêt et ses limites. Pas de réessai ni
d'assouplissement : CE/DE synthétiques acquis, externe toujours non qualifié.
Voir [essai externe refusé au contrôle SELinux](NORMALES_ESSAI_EXTERNE_SELINUX_REFUSE_2026-10-18.md).

Une collecte bornée avant validation permet ensuite une inspection en lecture
seule du dossier conservé, sans nouveau test de retour. L'archive récupérée est
identique à celle refusée : quatre contenus synthétiques exacts ; les étiquettes
portent des catégories absentes du profil attendu. Les groupes et modes des
entrées diffèrent aussi du profil uniforme supposé à partir de la racine.
Quatorze tests passent ; le parseur strict n'est pas assoupli. Le refus est donc
expliqué, mais le retour externe reste à qualifier avec un profil précisément
justifié. Aucun gain de performance ni restauration réelle acquis.
Voir [collecte et refus externe expliqués](NORMALES_ARCHIVE_EXTERNE_REFUS_EXPLIQUE_2026-10-18.md).

Un profil exact est ensuite préparé uniquement pour les onze entrées synthétiques
externes observées, avec capture de chaque flux avant inventaire. Le parseur
général reste inchangé ; toute différence de métadonnées ou de contenu est
refusée. Trente tests locaux passent, dont 17 contrôles de processus réutilisés.
Le nouvel essai externe à dossier neuf attend son accord ; CE/DE sont exclus,
aucun accès téléphone dans ce lot. Le retour externe et les performances restent
non qualifiés. Voir [profil externe synthétique préparé](NORMALES_PROFIL_EXTERNE_SYNTHETIQUE_PREPARE_2026-10-18.md).

L'essai corrigé est ensuite autorisé et exécuté une fois : le retour synthétique
externe réussit, cinq captures sont conservées et les archives A initiale/stage/
finale sont identiques. Le reçu de retour reste dans le résultat échoué : la garde
finale refuse un candidat `[tar]` sous l'UID Diagnostic, d'origine et d'état inconnus.
Cinq tests locaux vérifient les preuves, sans réessai. CE/DE/externe sont ainsi
acquis sur leurs petits fichiers synthétiques et versions testées ; l'essai global,
le verrouillage des auteurs, le retour des données réelles et les performances
restent non qualifiés. Voir [retour externe et garde finale](NORMALES_RETOUR_EXTERNE_VERIFIE_GARDE_FINALE_REFUSEE_2026-10-18.md).

Le lecteur descriptif de l'état des processus est ensuite validé par 16 tests
locaux, sans modifier les gardes ni relancer l'essai. L'unique lecture A53
s'arrête sur téléphone verrouillé après modèle et politique de verrouillage :
aucune liste de processus ni état lu, nombre de candidats indisponible.
Le déverrouillage est demandé pour une observation distincte en lecture seule.
L'état historique du PID 15443 reste inconnu ; aucune admission ou qualification
de performance nouvelle. Voir [lecteur et arrêt sur verrouillage](NORMALES_ETAT_PROCESSUS_LECTURE_SEULE_2026-10-18.md).

Après confirmation du déverrouillage, une observation distincte avec les six
sources identiques réussit : dix lectures, deux listes, aucun candidat direct
Diagnostic observé. Aucun `stat`/`status` nécessaire, aucun changement téléphone.
La lecture courante est close ; l'origine et l'état historiques de `[tar]`
restent inconnus. Les propriétaires isolés ne sont pas qualifiés par ce lecteur,
la garde reste inchangée et l'ancien essai reste refusé. Voir
[observation A53 déverrouillé](NORMALES_ETAT_PROCESSUS_A53_DEVERROUILLE_2026-10-18.md).

L'analyse suivante identifie que le code zéro du client `exec-in`/`exec-out`
ne suffit pas à qualifier le retour de la commande Android. Un prototype pur
prépare une supervision `shell_v2` avec accusé de fin, séparation des sorties,
ordre et journal avant suite ; les seize commandes internes restent identiques.
Seize tests passent en local, dont quatre dans un shell réel avec commandes
Android simulées. Aucun transport natif livré ni garde changée ; ancien `[tar]`
toujours inexpliqué. L'audit des preuves de capture ne fournit pas de cause du
5,6 ms ; plafond 5 ms, campagne close et variante aplatie rejetée conservés.
Voir [supervision locale et limites](NORMALES_SUPERVISION_COMMANDES_LOCALE_2026-10-18.md).

Le raccordement local au transport borné est ensuite validé par 31 tests,
avec ADB interdit par le harnais. Flux, délais, interruptions, concurrence
jusqu'au reçu et journal tardif sont contrôlés. Six scénarios réutilisent le
contrôleur, le parseur synthétique et la garde inchangés : retour A virtuel,
captures avant analyse et refus final conservant le reçu sans succès global.
Aucun lanceur natif ni accès téléphone ; shell Android, annulation distante,
verrouillage global et retour réel restent ouverts. Suite : préparer un contrôle
Android en lecture seule avant tout nouvel essai de fichiers. Voir
[transport supervisé local](NORMALES_TRANSPORT_SUPERVISE_LOCAL_2026-10-18.md).

Un pilote Android distinct en lecture seule est désormais préparé et validé
par 45 tests locaux, avec ADB réel interdit par le harnais. Neuf sources et le
SDK sont épinglés ; une unique lecture supervisée `id -u`, encadrée par onze
lectures de métadonnées au maximum, est prévue sous 45 secondes. Transport et
gardes conservés, aucune commande de fichier ou d'installation. Le pilote n'est
pas encore exécuté sur l'A53 ; aucun nouveau résultat Android ou de performance.
Voir [pilote supervisé en lecture seule](NORMALES_PILOTE_SUPERVISE_LECTURE_SEULE_PREPARE_2026-10-18.md).

Le pilote préparé est ensuite lancé une fois depuis `c882dffd`, mais s'arrête
dès la lecture du modèle : ADB ne trouve pas l'A53. Un événement, aucun résultat
de lecture téléphone, aucun UID supervisé ou processus lu, aucun réessai.
L'absence du téléphone est identifiée par taille et SHA exacts du message ADB.
Les candidats restent inconnus ; la réservation est consommée et conservée.
Reprise seulement après confirmation du branchement, dans une nouvelle réservation
à sources identiques et nonce neuf. Voir [arrêt A53 absent](NORMALES_PILOTE_SUPERVISE_A53_ABSENT_2026-10-18.md).

Après confirmation du branchement, une réservation distincte à neuf sources
identiques réalise neuf lectures de métadonnées et la commande UID supervisée.
Les sorties se terminent/code hôte zéro, mais UID et accusé ont des fins CRLF,
confirmées par tailles et SHA, face au contrat LF strict. Le pilote reste refusé,
aucune liste après ni normalisation/réessai. Suite locale : contrat de texte
limité et preuve distincte de conservation binaire avant tout transport d'archives.
Aucun gain moteur ou restauration réelle acquis. Voir
[retour CRLF sur l'A53](NORMALES_PILOTE_SUPERVISE_RETOUR_CRLF_2026-10-18.md).

La correction locale du contrat texte passe 55 tests : l'UID fixe et son accusé
doivent être tous deux LF ou tous deux CRLF, sans réécriture des octets. Les
archives gardent leur contrat strict ; les sources et l'échec A53 antérieurs
restent intacts. Aucun accès téléphone. Le contrôle en lecture seule corrigé
est préparé dans un lot neuf ; transport binaire natif, restauration réelle et
performances restent non qualifiés. Voir
[contrôle texte local](NORMALES_CONTROLE_TEXTE_LF_CRLF_LOCAL_2026-10-18.md).

Le contrôle corrigé passe ensuite sur l'A53 : onze lectures de métadonnées et
une lecture UID supervisée en environ 1,8 s, UID et accusé CRLF exacts, code zéro
et fins de transport observées. Aucun candidat Diagnostic direct ; quatre
candidats isolés identiques avant/après, sans attribution de propriétaire.
Dix-sept fichiers natifs conservés, sans écriture téléphone ni réessai.
Suite locale : qualification distincte du transport binaire ; restauration
réelle et performances toujours non qualifiées. Voir
[contrôle texte A53](NORMALES_CONTROLE_TEXTE_A53_2026-10-18.md).

Un chemin binaire direct est ensuite préparé en local : 80 tests passent, ADB
et connexions réseau interdits. Le pilote n'autorise qu'un UID et 1 035 octets
littéraux émis en mémoire ; aucune archive ni donnée utilisateur. Les neuf
sources antérieures sont identiques, les plafonds et gardes restent stricts.
Un contrôle A53 distinct est prêt, sans réservation native ni exécution dans
ce lot. Archives, restauration réelle et performances restent non qualifiées.
Voir [transport binaire local](NORMALES_TRANSPORT_BINAIRE_LOCAL_2026-10-18.md).

Le contrôle binaire distinct passe ensuite sur l'A53 : 1 041 octets exacts
(UID et 1 035 octets synthétiques), accusé LF de 110 octets, quatre paquets,
sortie distante zéro et EOF observé. Onze lectures de métadonnées, environ
2,0 s au total ; aucun candidat Diagnostic direct, trois isolés stables et
non attribués. Dix-sept fichiers natifs conservés, sans fichier utilisateur
lu/modifié ni réessai. Suite locale : entrée binaire et contrats d'archives ;
sauvegarde/restauration réelle et performances restent non qualifiées. Voir
[séquence binaire A53](NORMALES_TRANSPORT_BINAIRE_A53_2026-10-18.md).

La suite locale valide l'entrée binaire et un contrat d'archive : 101 tests
passent, réseau/ADB/extraction interdits. Envoi/réception simultanés malgré des
tampons limités, 21 515 octets exacts dont un TAR synthétique de 20 Ko ; onze
entrées et leurs contenus/métadonnées sont vérifiés sans extraction. Onze
sources antérieures intactes, trois ajoutées, parseur conservé. Un aller-retour
A53 par `cat` est prêt, non exécuté. Création/extraction Android, restauration
réelle et performances restent non qualifiées. Voir
[entrée et archives locales](NORMALES_ENTREE_BINAIRE_ARCHIVES_LOCAL_2026-10-18.md).

L'aller-retour connu passe ensuite sur l'A53 : 21 515 octets envoyés,
21 521 reçus avec UID, TAR 20 Ko et onze entrées exactes ; six paquets d'entrée,
envoi terminé, accusé LF et sortie distante zéro, aucun travail en attente.
Onze métadonnées et un échange en environ 1,8 s, aucun candidat Diagnostic
direct, trois isolés stables et non attribués. Dix-sept preuves natives
conservées ; aucun fichier utilisateur lu/modifié ni extraction. Suite locale :
raccordement au contrôleur d'archives et qualification distincte de création/
extraction ; restauration réelle et performances restent ouvertes. Voir
[aller-retour A53](NORMALES_ALLER_RETOUR_ARCHIVE_A53_2026-10-18.md).

Le transfert est ensuite raccordé localement au contrôleur synthétique inchangé :
122 tests passent, dont le cycle de seize échanges et cinq captures durables.
Capture brute et admission précèdent l'étape suivante ; le retour réutilise les
octets capturés, même avec une sérialisation différente. Erreurs et gardes
finales refusent la suite tout en conservant les reçus valides. Dix-neuf
scénarios simulés, aucun réseau/téléphone/extraction. Suite locale : préparer
le pilote Android distinct ; création/extraction native, restauration réelle
et performances restent ouvertes. Voir
[contrôleur raccordé](NORMALES_CONTROLEUR_ARCHIVES_WIRE_LOCAL_2026-10-18.md).

Le pilote Android distinct de création/extraction est maintenant préparé :
146 tests locaux passent, dix-huit sources et trois dépendances épinglées,
seize opérations/cinq archives, contrôles avant et après bornés à 24 lectures.
Les archives brutes précèdent l’analyse ; erreurs et refus finaux interdisent
la réussite globale, même si le retour synthétique est constaté. Aucun accès
au téléphone dans cette préparation. Le nouvel essai d’écriture synthétique
nécessite son accord distinct ; aucune réservation Android créée ou ancienne
campagne rejouée. Création/extraction native et restauration réelle restent
à qualifier. Voir [pilote préparé](NORMALES_PILOTE_ARCHIVES_WIRE_PREPARE_2026-10-18.md).

L’essai synthétique autorisé de ce pilote a ensuite été exécuté une seule fois
sur l’A53 : onze opérations et trois archives natives exactes réussissent,
puis l’extraction A dans `stage` échoue à l’étape 12 après 4,185 s. Arrêt sans
réessai, étapes suivantes ou contrôle final ; aucun retour initial réalisé.
Les dossiers synthétiques et 53 preuves natives sont conservés. Le code précis
et stderr d’échec manquent : la cause exacte n’est pas attribuée. Suite locale :
conserver ces diagnostics avant toute nouvelle question native. Restauration
réelle, garde globale et performances restent non qualifiées. Voir
[essai A53 arrêté](NORMALES_PILOTE_ARCHIVES_WIRE_A53_2026-10-18.md).

Le journal d’erreur est ensuite enrichi dans un codec distinct, en local :
187 tests passent, dont le refus simulé à l’étape 12 après trois captures.
Code distant observé, stderr exact borné et préfixes tronqués sont conservés
sans modifier l’admission des commandes. Les gardes, échéances et erreurs
concurrentes restent bloquantes. Aucun accès téléphone ou nouvel essai natif ;
la cause de l’ancien refus demeure inconnue. Le diagnostic natif ciblé reste
à préparer. Voir [journal d’erreur local](NORMALES_JOURNAL_ERREURS_WIRE_LOCAL_2026-10-18.md).

Le diagnostic natif ciblé est désormais préparé en lecture seule : aide tar,
puis liste du seul TAR synthétique capturé, sans extraction, chemin de sortie
ou création de dossier Android. 206 tests locaux passent ; vingt-trois sources,
trois dépendances et l’entrée exacte sont épinglées. Les sorties sont conservées
avant analyse et les erreurs gardent code/stderr. Enveloppe d’une minute,
contrôles complets avant/après, aucun accès A53 dans cette préparation.
Ce contrôle distinguera options/lecture de la restitution des métadonnées,
qui restera non qualifiée même si la lecture réussit. Voir
[diagnostic de lecture préparé](NORMALES_DIAGNOSTIC_TAR_LECTURE_PREPARE_2026-10-18.md).

Le 19 octobre, ce contrôle de lecture a réussi une seule fois sur l’A53 en
4,047 s : aide Toybox 0.8.12-android, options annoncées, liste exacte des onze
entrées du TAR avec la combinaison prévue, contrôles complets avant/après.
22 lectures de métadonnées et quatre connexions ; 41 preuves conservées.
Aucune création/extraction de fichier téléphone ou reprise de l’ancien essai.
Les options et la lecture de ce TAR sont observées compatibles en mode liste ;
le chemin d’extraction et ses métadonnées restent à isoler. Voir
[lecture A53 réussie](NORMALES_DIAGNOSTIC_TAR_LECTURE_A53_2026-10-19.md).

L’analyse locale suivante confirme l’égalité de contenu et métadonnées entre
le TAR initial et la capture native ; la cause de l’extraction n’est pas prouvée.
Une question distincte est préparée : un petit fichier témoin puis le même
fichier avec un label PAX ajouté, mêmes options --selinux/restrict/numeric-owner,
dans deux destinations neuves. Témoin capturé et admis avant second cas,
arrêt au premier refus avec code/message. 225 tests locaux passent ; sept
opérations dans une minute sont préparées, aucune n’est exécutée sur A53.
Cet essai d’écriture requiert son accord distinct. Voir
[isolation du label préparée](NORMALES_ISOLATION_LABELS_PREPAREE_2026-10-19.md).

L’essai ciblé ensuite autorisé est consommé en 3,448 s : le témoin sans label
PAX est extrait puis admis, toutes métadonnées de référence comprises. Le cas
avec label de fichier échoue à l’étape 6, code 1 : `setfscreatecon … Permission denied`.
Arrêt immédiat, aucun réessai ni contrôle final, fichiers conservés ; état du
second dossier/processus après erreur non observé. Cette méthode stricte
d’application des labels est refusée dans ce contexte externe Diagnostic.
La cause historique à onze entrées reste non prouvée. Revoir localement le
contrat et la méthode avant toute restauration réelle ou comparaison qui en
dépend. Voir [refus natif isolé](NORMALES_ISOLATION_LABELS_A53_2026-10-19.md).

La revue du contrat conserve ces critères et n’admet pas l’héritage des labels
comme retour général. Une piste de conservation des arbres originaux est cadrée
pour un modèle local : identité/montage, primitive sans copie ni écrasement,
auteurs exclus, états intermédiaires et reprise. Elle ne constitue pas encore
un retour Android ; retenir les originaux ne remplace pas une sauvegarde
indépendante restorable. Aucun nouveau test téléphone, APK ou gain acquis.
Voir [contrat de retour revu](NORMALES_CONTRAT_RETOUR_REVU_2026-10-19.md).

Le modèle abstrait des originaux passe ensuite 19 tests et 36 coupures : 24
reprises exactes sans mouvement dupliqué, 12 intentions ambiguës retenues sans
réessai. Copies déguisées et dérives sont refusées. Une perte d’original confirme
que les déplacements seuls ne fournissent pas un retour indépendant : piste
non admise comme solution autonome, aucun pilote A53 à préparer sur cette base.
Suite locale : cadrer un environnement d’essai distinct sans données existantes
à restaurer, avec identité/jeu reproductible/coût disque à vérifier. Aucun APK,
effacement ou installation décidé. Voir [modèle et décision](NORMALES_ORIGINAUX_MODELE_LOCAL_2026-10-19.md).

Le 20 octobre, le banc distinct est cadré localement : nom proposé SunTrail Banc,
identifiant `com.suntrail.threejs.benchmark`, une seule application supplémentaire
au plus, deux variantes avec données neuves reproductibles. Une nouvelle identité
native et des exclusions OAuth/imports/cloud/transfert restent à préparer et
vérifier ; les APK Diagnostic existants ne conviennent pas. Pack v6 et critères
de comparaison restent inchangés, plafond 5 ms compris. Audit ZIP/disque sans
build, copie ou téléphone ; les pics Gradle et la place A53 restent inconnus.
Voir [cadrage du banc séparé](NORMALES_BANC_ISOLE_CADRAGE_2026-10-20.md).

Les configurations du petit projet de banc sont ensuite générées : identité
distincte, activité de rendu et quatre plugins, manifeste launcher seul,
retraits de permissions et exclusions de transfert, sorties séparées/verrouillées.
15 tests statiques et parsing non exécutant de trois scripts Gradle passent.
La construction reste fermée ; aucun Gradle/APK/téléphone. Fusion native,
navigation/effets externes, compatibilité Web et données reproductibles restent
à qualifier. Inventorier caches et sources natives avant la première évaluation.
Voir [configurations locales](NORMALES_BANC_CONFIG_LOCAL_2026-10-20.md).

Le 20 octobre, la fusion réelle hors ligne du manifeste du banc réussit dès le
premier essai en 22,309 secondes. Le résultat conserve l'identité distincte,
l'unique activité de lancement et deux permissions seulement ; le fournisseur
AndroidX non exporté et le récepteur ProfileInstaller protégé par DUMP sont
explicitement recensés. Les 154 empreintes de sources/ressources et les 13
configurations sont vérifiées, avec sorties et cache de projet dédiés. Aucun
APK, compilation Java ou accès au téléphone ; aucune conclusion supplémentaire
sur la performance. Restent la compilation de la coque, les politiques Web et
les états synthétiques reproductibles avant un essai A53. Rapport :
`NORMALES_BANC_MANIFESTE_LOCAL_2026-10-20.md` ; archive
`experiments/isolated-bench-manifest-local-2026-10-20/manifest.json`.

Le 20 octobre, la coque native du banc compile hors ligne : activité et modules
Java/Kotlin en 25,062 secondes, puis liaison des ressources séparée en 19,799
secondes. La classe réelle et l'archive de ressources sont inspectées et
épinglées ; le manifeste XML reste identique au lot précédent. Deux omissions
des gardes préalables de tâches de navigation sont corrigées avec refus
conservés. Aucun APK, accès téléphone ou nouveau résultat de performance.
Restent les politiques WebView/Intent, les voies de sauvegarde/transfert et les
initialisations/données Web reproductibles avant un futur banc installable.
Rapport : `NORMALES_BANC_COMPILATION_LOCAL_2026-10-20.md` ; archive
`experiments/isolated-bench-compile-local-2026-10-20/manifest.json`.

Le 20 octobre, un verrou natif propre au banc est préparé et compilé : 137
contrôles Java sur API simulées passent, puis vraie compilation Android et
liaison des ressources hors ligne en 21,808 secondes. Navigations locales,
racine de fichiers fixe, Intent launcher seulement et refus des fenêtres/
sélecteurs sont couverts ; DisableDeploy=true est vérifié dans le XML compilé.
Le manifeste reste identique et aucun APK/téléphone n'est utilisé. L'audit du
démarrage produit recense 22 sites conditionnels à exclure ou remplacer :
mode=test ne suffit pas à un banc isolé. Une entrée Web dédiée avec état
synthétique déterministe et chargement local réel reste la prochaine étape.
Les API natives, callbacks Android et mesures de performance restent non
qualifiés à l'exécution. Rapport : `NORMALES_BANC_NAVIGATION_LOCAL_2026-10-20.md` ;
archive `experiments/isolated-bench-navigation-local-2026-10-20/manifest.json`.

Le 20 octobre, une entrée Web dédiée rend quatre vraies tuiles synthétiques
sans importer les comptes, achats ou gestionnaire de packs. Tile, worker et
shaders restent réels ; seule la lecture des données est remplacée. Les sept
cas Chromium locaux passent et deux démarrages finaux séquentiels donnent des
pixels/captures strictement identiques. Le négatif initial en parallèle reste
conservé, sans tolérance ajoutée. TypeScript et contrôles du banc passent.
Ce lot ne qualifie ni le pack Suisse, ni la paire A/candidat, ni la WebView
Android, ni les performances. La suite est de préparer les extraits réels v6
avec élévations parentes et la paire équivalente, toujours en local. Aucun APK
ou accès téléphone. Rapport : NORMALES_BANC_WEB_LOCAL_2026-10-20.md ; archive
experiments/isolated-bench-web-local-2026-10-20/manifest.json.

Le 20 octobre, la paire Web référence RGBA/candidat RG8 connu passe 14 cas
sur des extraits exacts du pack Suisse v6, sans copie du pack. Quatre couleurs
256 et leur parent d'élévation 512 au z12 totalisent 184350 octets ; le vrai
worker rééchantillonne vers z14. Hauteurs, composantes RG des normales et
pixels rendus sont strictement égaux sur quatre démarrages neufs. Neuf overlays
(huit différences d'exécution) sont bornés et le typage canonique passe.
Ce scénario local fixe/séquentiel n'est pas une mesure de performance native :
hashes/readbacks lourds, cycles de vie, ombres, froid/chaud, lecture native du
pack et WebView restent à qualifier. La suite sépare admission et mesure puis
vérifie création/libération/reprise ; aucun APK ou téléphone. Rapport :
NORMALES_BANC_PAIRE_REELLE_LOCAL_2026-10-20.md ; archive
experiments/isolated-bench-pair-local-2026-10-20/manifest.json.

Le 20 octobre, les cycles du banc local séparent préparation, capture et fenêtre
de rendu : six cycles et vingt refus attendus sont contrôlés. Les quatre scènes
neuves/après éviction sont identiques à la référence ; les deux reprises cache
diffèrent chacune de 37 pixels, de façon identique dans les deux variantes, et
sont refusées avant toute fenêtre. Les textures du cache et les géométries se
libèrent ; une table DFG interne d'éclairage 16x16 reste stable. La suite locale
vise la cause de cet écart de reprise ; aucune performance Android n'est admise.
Les 2015 tests passent, mais le contrôle de format global signale sept fichiers
produit préexistants inchangés. Voir [cycles et fenêtres](NORMALES_BANC_CYCLES_LOCAL_2026-10-20.md).

Le 20 octobre, la cause locale des 37 pixels est établie : le tri des meshes
opaques par matériau inverse leur ordre après réemploi LIFO du pool. Soixante
rendus contrôlés échangent puis restaurent exactement les deux images sans
changer les ressources. Un pilote séparé impose le même ordre de tuiles aux
deux variantes : six cycles et vingt refus passent, avec égalité stricte des
images à neuf, en cache et après éviction. Le produit reste inchangé et aucune
performance Android n'est déduite. La suite est la préparation locale des assets
dans la coque distincte. Voir [ordre de rendu du banc](NORMALES_ORDRE_RENDU_BANC_LOCAL_2026-10-20.md).

Le 20 octobre, les assets du pilote corrigé sont préparés sans modification dans
deux projets locaux de même identité benchmark. Quatorze cas négatifs et 154
vérifications du vrai filtre Java passent. Douze cycles Chromium, dont un modèle
du cœur de pont Android, gardent des images strictement identiques ; aucun message
plugin n'y est observé. Aucune fusion Gradle ni WebView réelle n'est exécutée :
isolation native et performance restent ouvertes. La suite locale est la fusion
revue des assets/ressources, sans APK. Voir [assets du banc](NORMALES_ASSETS_BANC_LOCAL_2026-10-20.md).

Le 20 octobre, la fusion Android réelle des assets et ressources réussit dans
deux nouvelles capsules hors ligne : 88 tâches chacune, sans tâche ou sortie
hors périmètre. Les 22 assets attendus sont exacts, et les 406 entrées compilées
ainsi que le manifeste correspondent à la coque précédente ; DisableDeploy et
l'origine locale sont vérifiés. Aucun APK/AAB/DEX ni téléphone. Les preuves Web
précédentes restent valides, puisque leurs octets sont inchangés. La suite locale
prépare la construction debug du banc ; runtime Android et performance restent
ouverts. Voir [fusion Android](NORMALES_ASSETS_FUSION_ANDROID_LOCAL_2026-10-20.md).

Le 20 octobre, les deux APK debug du banc sont construits et vérifiés : environ
8,1 Mo chacun, même identité distincte et clé locale dédiée, signatures et
alignements valides. Les 22 assets et 406 ressources restent exacts ; leurs dix
DEX sont identiques et ne contiennent pas les services produit REC/guidage/GPX.
Aucun téléphone ou installation. La suite utile est un premier contrôle Android
avec la référence seulement, après lecture de l'A53 et accord distinct pour cette
nouvelle application. Fonctionnement WebView et performances restent ouverts.
Voir [APK du banc](NORMALES_APK_BANC_LOCAL_2026-10-20.md).

### 20 octobre — premier Banc natif sur A53 : installation réussie, contrôle refusé

La référence SunTrail Banc a été installée et lancée une fois avec accord explicite.
Android/WebGL2 sont confirmés, mais la préparation s'arrête avant tout terrain :
la sonde d'éclairage déclare zéro texture contre une attendue localement. Aucun
échantillon de performance, candidat ou réinitialisation. Les identités des quatre
autres installations sont inchangées ; leurs données n'ont pas été ciblées et
n'ont pas fait l'objet d'une preuve d'intégrité octet par octet. Les redirections
de lecture ont été retirées. Prochaine étape locale : réparer cette hypothèse
d'allocation sans assouplir les contrôles d'image ou le budget de capture.
L'évaluation Android complète reste ouverte. Voir le
[premier essai Banc A53](NORMALES_PREMIER_BANC_A53_2026-10-20.md).

### 20 octobre — correction locale du contrôle d'éclairage

Une copie du pilote éclaire explicitement sa sonde et vérifie le sampler DFG,
son allocation GPU et sa réutilisation par les quatre tuiles. Le compte strict
reste une texture après libération de la sonde. Six cycles référence/candidat
gardent exactement les images admises, vingt gardes de phase et six gardes de
ressources refusent les cas invalides, sans travail lourd dans les fenêtres.
Les 2015 tests produit, TypeScript et lint passent ; le contrôle global conserve
ses sept échecs de formatage préexistants. Aucun APK ou accès A53 dans ce lot.
La cause précise de l'écart natif reste hypothétique et le nouveau contrôle
n'est pas encore qualifié sur A53. Suite locale : préparer et vérifier les APK
actualisés. Voir le [contrôle d'éclairage](NORMALES_CONTROLE_ECLAIRAGE_BANC_LOCAL_2026-10-20.md).

### 20 octobre — deux APK du banc éclairé prêts

Référence et candidat recompilés hors ligne avec les assets validés, sans accès
au téléphone. Signature dédiée réutilisée, DEX identiques aux anciens APK,
21 assets et 406 ressources exacts, alignement et configuration vérifiés. Le lot
ajoute environ82Mio, sans copie du pack dans Git. L'ancien lecteur de contenu a
été corrigé pour inclure le fichier Capacitor déjà épinglé, sans changer les APK.
Les six cycles Web et 2015 tests produit restent valides ; la qualification A53
du contrôle corrigé reste ouverte. Suite : accord de mise à jour de la référence
Banc seule, puis contrôle initial du rendu sans réinitialisation. Voir les
[APK du banc éclairé](NORMALES_APK_ECLAIRAGE_BANC_LOCAL_2026-10-20.md).

### 20 octobre — référence éclairée : terrain confirmé sur A53

Une mise à jour du seul Banc, autorisée explicitement, charge les quatre tuiles.
La sonde d'éclairage est active et allouée ; le framebuffer et une capture Android
inspectée confirment le terrain. Une capture WebView initialement uniforme est
conservée comme preuve insuffisante. Aucun candidat, reset, suppression de cache
ou échantillon de performance. Identités des quatre autres SunTrail inchangées.
Deux caches propres au Banc sont apparus, dont quatre images couleur de fixtures ;
le pilote exigeant une origine vide, la reprise doit être traitée en local sans
effacement avant comparaison. Aucun nouveau démarrage provoqué. La vitesse et
la qualification complète restent ouvertes. Voir le [rendu A53](NORMALES_BANC_ECLAIRE_A53_2026-10-20.md).

### 21 octobre — reprises du Banc validées en local, APK prêts

L'admission reconnaît désormais uniquement les quatre couleurs de fixtures et
leurs métadonnées exactes, sans suppression de cache. Une origine vide permet
le rendu mais interdit les fenêtres comparatives. Quatre reprises sur la même
origine, référence/référence/candidat/référence, gardent empreinte et images
identiques ;19 origines invalides sont refusées sans altération. Six cycles,
46 gardes et2015 tests passent, avec les sept échecs de formatage préexistants.
Deux APK signés et vérifiés sont prêts, code natif identique, sans téléphone
utilisé. Suite : lecture des caches A53 avant mutation, puis contrôle fonctionnel
référence/candidat/référence après accord distinct. Reprise native et vitesse
restent non qualifiées. Voir la [reprise du banc](NORMALES_REPRISE_BANC_LOCAL_2026-10-21.md).

### 21 octobre — reprise référence/candidat/référence validée sur A53

Après lecture des caches connus, les trois mises à jour/lancements autorisés
passent sans reset ni suppression. L'empreinte des caches et les images GPU
restent exactement identiques ; les captures Android montrent le terrain.
Le candidat RG affiche une estimation applicative de textures de tuiles de7Mio
contre9Mio pour la référence, sans preuve de PSS réel ou de gain de vitesse.
La référence corrigée est remise, autres identités SunTrail préservées. Suite
locale : protocole du coût de contrôle image puis mesure bornée, limite≤5ms
maintenue. Aucun échantillon de performance ouvert dans ce lot. Voir la
[reprise sur A53](NORMALES_REPRISE_BANC_A53_2026-10-21.md).

## 21 octobre — méthode de mesure et contrôle d'image différé

Préparation locale uniquement, après la reprise native fonctionnelle validée.
L'observateur mesure la soumission des appels de rendu et leur cadence JavaScript,
sans prétendre mesurer les présentations écran ou le temps GPU. La copie d'image
synchrone a dépassé 5 ms ; ses refus sont conservés. La lecture WebGL2 différée
finale conserve exactement les pixels et passe un budget actif cumulé de 5 ms,
allocation et libération comprises, dans les neuf contrôles locaux finaux.

Les 22 contrôles propres aux observateurs et trois passages locaux référence →
candidat → référence passent. Les coûts Chromium logiciel ne classent pas les
variantes sur A53. Aucun téléphone, nouvel APK ou changement produit ; Three.js
reste retenu. Prochaine étape locale : raccorder le transport et le délai global
Android, puis proposer un pilote de méthode sur la référence déjà installée,
avant toute comparaison de performance. Voir la
[préparation de mesure](NORMALES_PREPARATION_MESURE_FLUIDITE_2026-10-21.md).

## 21 octobre — collecteur Android raccordé et vérifié en local

Le raccordement hôte partage un délai de 60 secondes entre identité appareil/APK,
connexion, pilote, transfert et fermeture de sa seule redirection. Il réutilise
le contrôle exact des caches et la capture différée, sans nouvel APK. Vingt tests
et cinq scénarios avec vrai CDP/WebGL passent en local ; les opérations ADB sont
simulées. Les refus arrêtent avant toute nouvelle fenêtre et conservent l'état
étranger testé. Aucun accès au téléphone ou changement produit dans ce lot.

La suite est un pilote de méthode sur la seule référence déjà installée, sans
installation, avant la comparaison alternée du candidat. Coût natif de capture,
coût de l'observateur sur le rendu Android, fluidité et mémoire totale restent
ouverts. Voir le [collecteur préparé](NORMALES_COLLECTEUR_ANDROID_LOCAL_2026-10-21.md).

## 21 octobre — pilote A53 arrêté avant les mesures

Le pilote de méthode autorisé sur la référence existante s'est arrêté en
environ 1,81 seconde : SunTrail Banc n'a pas été confirmé au premier plan.
Aucune redirection, connexion de mesure, lecture de cache, capture de pixels
ou fenêtre de dessin ouverte ; aucun réessai ou lecture après refus.
APK, réglages et sources inchangés. Ce refus de disponibilité ne renseigne
pas la vitesse du candidat. Reprise après affichage de SunTrail Banc sur
« Terrain de test prêt » et confirmation d'un nouvel essai court. Voir le
[compte rendu A53](NORMALES_PILOTE_METHODE_A53_2026-10-21.md).

## 21 octobre — Banc prêt, capture différée A53 refusée

Après confirmation du propriétaire, une lecture d'activités reconnaît Banc
au premier plan. Reprise du même pilote autorisé, avec nouvel identifiant,
sans modifier le collecteur ni rejouer la tentative close. Quatre tuiles et
quatre maillages natifs sont confirmés ; le cache initial connu est admis.

Le premier contrôle d'image dépasse le budget : 29,8 ms de travail actif pour
5 ms admises. Arrêt avant sondage de clôture, copie/hachage final ou fenêtre de
rendu ; redirection détenue supprimée, aucun réessai ou lecture après refus.
Ce résultat concerne le contrôle de mesure et ne classe pas les moteurs.
Suite locale : revoir le contrôle d'image avant un nouvel essai natif. Voir le
[refus de capture A53](NORMALES_CAPTURE_DIFFEREE_A53_REFUS_2026-10-21.md).

## 21 octobre — attente GPU avant capture, préparation locale

Une variante ajoute une attente différée de fin des commandes graphiques
avant les requêtes d'état et le transfert de pixels, puis conserve l'attente
avant copie. Même image complète, pixels exacts et budget actif cumulé de
5 ms, sans dessin supplémentaire. C'est une hypothèse d'allègement du contrôle,
pas une cause prouvée du refus A53 à 29,8 ms.

17 tests et cinq scénarios Chromium/CDP passent ; les trois captures du succès
restent sous le plafond local. ADB simulé, aucun nouveau téléphone/APK ou
changement produit. Seul l'observateur de capture diffère. La méthode native,
la fluidité du candidat et la mémoire totale restent ouvertes. Voir la
[préparation avec attente préalable](NORMALES_ATTENTE_AVANT_CAPTURE_LOCAL_2026-10-21.md).

## 21 octobre — attente préalable native refusée, revue du protocole

Le pilote à deux attentes GPU est clos : capture active 12,8 ms pour 5 ms,
instantané d'état à 1,4 ms. Arrêt avant tout sondage de la seconde clôture et
toute fenêtre de dessin,
connexion fermée/redirection supprimée, aucun réessai ou lecture après refus.
Même PID que précédemment ; pas de comparaison froide ni gain 29,8 → 12,8 déduit.

La revue distingue le plafond historique de 5 ms des métadonnées de celui ajouté
à la copie complète de l'image dans le banc. Les deux refus d'image restent
négatifs et ne classent pas les moteurs. Suite locale : préparer un contrat
distinct séparant validation visuelle et fenêtre de mesure, avec coûts publiés,
stabilisation/calibration et garde de métadonnées à 5 ms conservée. Aucun nouveau contrat
ou essai Android admis ici. Voir le
[résultat et la revue des limites](NORMALES_ATTENTE_AVANT_CAPTURE_A53_2026-10-21.md).

## 21 octobre — prototype de contrat visuel séparé

Nouveau contrat préparé en local : image complète hors chronométrage, coûts
publiés et délai propre de 10 s ; le plafond actif de 5 ms de l'image ne s'y
applique pas. Les anciens refus restent intacts et le budget d'instantané
d'état à 5 ms est conservé. Trois lectures sur au moins une seconde vérifient
les mêmes ressources entre contrôle visuel et fenêtre de dessins.

16 tests et six scénarios Chromium/CDP passent, dont une image volontairement
ralentie ; ADB simulé, aucun nouveau téléphone/APK ou changement produit.
Le plateau observé ne qualifie ni la neutralité de la préparation, ni le PSS,
les horloges ou la calibration indépendante. Le pilote technique éventuel exige
un nouvel accord acceptant ce changement explicite, et ne qualifierait pas les
étapes globales A/B/C. Voir la
[proposition et ses limites](NORMALES_PROTOCOLE_VISUEL_SEPARE_LOCAL_2026-10-21.md).

## 21 octobre — pilote visuel séparé validé sur A53

Après acceptation explicite du nouveau contrat, la référence seule passe en
5,47 s : trois images exactes hors dessins, coûts complets 18,4 / 12,3 / 12,4 ms,
instantanés d'état au maximum à 2,8 ms pour 5 ms admises. Trois lectures sur
1 105,1 ms conservent les mêmes signatures ; les fenêtres de 60 puis 120 dessins
n'ajoutent aucune opération lourde ni chargement. Caches admis identiques avant
et après, méthodes restaurées, identité APK/PID inchangée et redirection retirée.

Une tentative, aucun nouvel APK, réglage ou changement produit. Les listes
partagées sérialisées dans les instantanés ne sont pas des copies historiques ;
les signatures figées et les gardes d'entrée sont vérifiées séparément.
Les anciens refus restent intacts. Ce succès technique ne qualifie ni la
neutralité de la préparation, ni les présentations écran, le PSS, la calibration
ou le gain candidat. Suite locale : préparer indicateurs indépendants et bornes
d'horloge avant la calibration alternée ; aucun autre essai téléphone lancé.
Voir le [pilote A53 et ses limites](NORMALES_PROTOCOLE_VISUEL_SEPARE_A53_2026-10-21.md).

## 21 octobre — alignement 60 secondes et comptage Banc préparés localement

Deux incompatibilités identifiées : l'alignement antérieur est limité à 35 s,
et le comptage de présentations à Diagnostic/MainActivity. De nouveaux helpers
séparés acceptent au plus 60 s nominales et uniquement Benchmark/BenchActivity ;
anciens fichiers, budgets d'ancres et plafond d'incertitude conservés. Aucun
ancien refus n'est réanalysé. 28 tests passent, dont un oracle de 105 horloges
synthétiques et neuf fenêtres pour les bornes de comptage/débit. Un exemple
entièrement synthétique raccorde huit ancres et 3 600 frames.

Aucun accès téléphone, APK ou changement produit. Les bornes physiques restent
des hypothèses : aucun indicateur natif, calibration, PSS ou gain candidat admis.
La suite locale est un adaptateur de trace hors ligne Banc/60 s, puis la
qualification indépendante de chaque instrumentation ; les anciens analyseurs
ne deviennent pas compatibles automatiquement. Voir la
[préparation 60 secondes](NORMALES_HORLOGES_60S_BANC_LOCAL_2026-10-21.md).

## 21 octobre — analyse hors ligne des traces Banc/60 s raccordée

Le nouvel analyseur exige le contrat bench-trace60-v1, l'identité Banc et les
helpers 60 s fixés par empreinte. Il vérifie ancres, pertes, couverture de trace,
horloges appariées, instance de processus et liens compositor avant comptage.
21 tests passent, avec oracle indépendant sur 81 fenêtres, adaptateur fichiers,
refus exclusifs, entrées modifiées et arrêt au premier délai dépassé.

Cinq requêtes passent dans le vrai lecteur sur une ancienne trace Diagnostic :
zéro processus/frame Banc, sans renommage ni mesure historique recalculée.
L'exemple entièrement synthétique conserve deux à trois présentations admissibles,
distinctes des soumissions. Aucun accès téléphone, APK ou changement produit.
Horloges physiques, attribution native, calibration, PSS et gain candidat restent
inconnus. Suite locale : conducteur de collecte Banc avec ancres et durée de trace
compatibles 60 s, avant admission et calibration indépendante. Voir
[l'analyseur et ses limites](NORMALES_ANALYSE_TRACE_60S_BANC_LOCAL_2026-10-21.md).

## 21 octobre — conducteur Banc/60 s vérifié en simulation

Le conducteur injecté relie identité, huit ancres sur une horloge hôte, fenêtre
de 60 s, fin de trace et analyse hors ligne. Budget partagé de 100 s dont 3 s
réservées au seul nettoyage détenu ; lecture d'ancre complète limitée à 250 ms.
21 tests passent, incluant vrai adaptateur fichiers Python sur données/CSV
synthétiques, perte d'accusé, délais, dérives, disque plein et double erreur.
Un passage complet et quatre refus sont conservés. Anciennes sources intactes.

Aucun transport natif ni accès téléphone ; seules les simulations sont acceptées.
Le brouillon FrameTimeline/process stats de 70 s n'est pas exécuté. Les adaptateurs
Banc réels (contexte, horloge, rendu 60 s et propriété/transfert de trace) restent
à raccorder puis tester en navigateur appartenant au banc. Attribution et bornes
physiques, calibration, PSS et bénéfice candidat restent inconnus. Voir
[le conducteur et ses limites](NORMALES_CONDUCTEUR_BANC_60S_LOCAL_2026-10-21.md).

## 21 octobre — adaptateurs navigateur et vraie fenêtre de 60 s

13 tests déterministes et un passage réel dans Chromium passent sur les quatre
tuiles du banc existant, sans reconstruction : 3 601 dessins soumis pendant
60 000 ms prescrites, callback de fin observé 2,3 ms après, deux images exactes
hors fenêtre. Ressources/caméra et compteur renderer cohérents. Rechargement :
lecteur refusé sans nouvelle requête ou rebinding ; texte exact non capturé.
Aucun appel extérieur ou erreur de page/fermeture observé.

Aucun accès A53, APK ou code produit. Les adaptateurs appartiennent au navigateur
de test et ne sont pas encore intégrés au conducteur, qui reste en simulation.
Aucune trace FrameTimeline/BOOT ou qualification de présentation native ; SwiftShader
ne classe pas le candidat. Suite locale : mode navigateur explicite du conducteur,
puis trace détenue et contrôles. Horloges physiques, calibration et PSS restent
ouverts. Voir les [adaptateurs vérifiés](NORMALES_ADAPTATEURS_NAVIGATEUR_60S_LOCAL_2026-10-21.md).

## 21 octobre — conducteur Web raccordé et vérifié réellement

Le nouveau contrat owned-browser-session60-v1 relie les adaptateurs sans identité
Android inventée : ouverture, deux images hors fenêtre, quatre ancres navigateur,
une fenêtre de 60 s, lecture finale du contexte et fermeture détenue. 14 tests
passent et un essai réel Chromium/SwiftShader confirme 3 601 soumissions, callback
final +2,8 ms, deux images exactes et zéro erreur de page/fermeture ou appel extérieur.
Budget commun 90 s dont réserve 2 s ; horloge hôte unique, relevés complets 1,4–2,8 ms.

Aucun A53, APK ou code produit. L'ancien conducteur simulé reste intact. Aucune
trace, ancre BOOTTIME, présentation indépendante, PSS ou calibration native acquis.
Suite utile : trace détenue dans le navigateur, avec origine et transfert bornés,
sans la confondre avec FrameTimeline Android. Aucun gain candidat déduit. Voir
[le conducteur Web intégré](NORMALES_CONDUCTEUR_NAVIGATEUR_INTEGRE_LOCAL_2026-10-21.md).

## Trace Web attribuée, 22 octobre 2026

Un seul passage de référence de 60 s : 3 601 dessins soumis, images avant/après
conformes, trace légère de 60 426 octets sans perte déclarée. Deux repères uniques
du même contexte et même thread encadrent la fenêtre : enveloppe 60 028,5 ms,
marges 2,3/26,2 ms. Les 24 tests passent. L'attribution de cette enveloppe est
validée ; ni tranche exacte, calibration d'horloges, profil CPU, frames présentées,
PSS, comparaison du candidat ou gain A53 n'en découlent. Aucun téléphone, APK
ou code produit modifié. Three.js reste retenu. Voir
[NORMALES_TRACE_NAVIGATEUR_60S_LOCAL_2026-10-22.md](NORMALES_TRACE_NAVIGATEUR_60S_LOCAL_2026-10-22.md).
La suite utile est la preuve indépendante de présentation et le raccordement natif,
avant comparaison A/B ; aucun intérêt à répéter ce même passage Web.

## Lecteur de présentation Android préparé, 22 octobre 2026

Le lecteur hors ligne d'historiques SurfaceFlinger est testé (six tests et trois
refus synthétiques). Aucun nouveau passage Web, accès A53 ou APK. Deux réponses
construites donnent trois instants distincts ; ce n'est pas une mesure téléphone.
Le profil strict 127 lignes/16Kio, deux lectures de 250ms maximum, refuse les
réponses vides, erreurs et changements d'identité. Aucun FPS ni continuité60s,
horloge, lien WebGL ou indépendance physique qualifiés. La prochaine étape utile
nécessite l'A53 : compatibilité de deux lectures ciblées sans reset ni installation,
arrêt au premier refus. A/B toujours non admis. Voir
[NORMALES_LECTEUR_PRESENTATION_ANDROID_LOCAL_2026-10-22.md](NORMALES_LECTEUR_PRESENTATION_ANDROID_LOCAL_2026-10-22.md).

## Réponse de présentation A53 et refus v1, 22 octobre 2026

Banc ouvert par l'utilisateur, processus et couche visible recoupés. Une commande
--latency réussie en118,5997ms fournit127lignes/1516octets ; le parseur v1 refuse
une ligne à temps souhaité nul. Arrêt : seconde lecture non lancée, aucun réessai,
installation, reset ou réglage. Le v1 reste refusé. Un lecteur v2 distinct vérifié
hors ligne (huit tests) retrouve15instants effectifs dans ce même historique ;
il n'a pas été testé sur téléphone. Aucun FPS, continuité60s, horloge, indépendance,
calibration ou gain A53 qualifié. Suite : contrôle court v2 avant calibration/A-B.
Voir [NORMALES_PRESENTATION_ANDROID_A53_2026-10-22.md](NORMALES_PRESENTATION_ANDROID_A53_2026-10-22.md).

## Deux lectures v2 A53 réussies, 22 octobre 2026

Le contrôle de format passe :110,5073/117,2963ms, écart711,0119ms, sous budgets.
Deux réponses identiques,15instants terminés communs, zéro nouvel instant. Aucun
dessin ou geste provoqué, donc aucun gain de fluidité ni progression qualifiés.
Lecteur et ses huit tests inchangés, refus v1 préservé ; aucune installation,
reset ou modification de réglage. Suite utile : petit pilote de progression
pendant des dessins connus, avec identité de document et image, avant calibration
et A/B. Lire [NORMALES_PRESENTATION_ANDROID_V2_A53_2026-10-22.md](NORMALES_PRESENTATION_ANDROID_V2_A53_2026-10-22.md).

## Pilote30dessins arrêté avant rendu, 22 octobre 2026

Après un refus Awake, l'utilisateur réveille le téléphone. La tentative neuve
référence s'arrête à image-before sur la garde métadonnées5ms/horloge : zéro dessin
ou lecturelatency ; connexion fermée et redirection supprimée. Durée exacte perdue
par la sérialisation d'erreur, donc cause précise inconnue. Diagnostic corrigé
localement (5tests), runtime30dessins testé7cas simulés ; aucun réessai natif ou
plafond changé. Prochaine tentative : recueillir valeur/étape exactes du préalable,
sans admission rétroactive ni préchauffage favorable. Progression/calibration/A-B
non admis ; succès des deux lectures statiques précédent conservé. Voir
[NORMALES_PRESENTATION_30_DESSINS_A53_2026-10-22.md](NORMALES_PRESENTATION_30_DESSINS_A53_2026-10-22.md).

## Métadonnées12ms et proposition séparée, 22 octobre 2026

Le diagnostic natif mesure snapshot12ms >5ms, refus avant copie/dessins/latency.
Connexion et redirection propres fermées ; cause interne du coût inconnue.
Une proposition locale change explicitement le contrat : relevé complet avant/après
hors dessins, plafond1000ms/coût publié, garde légère toujours5ms. Identités
complètes, images10s/30dessins5s/session60s conservées. Onze tests passent ; aucun
essai natif de cette proposition et acceptation explicite encore requise.
Anciens refus intacts, progression/calibration/A-B non admis. Voir
[NORMALES_DIAGNOSTIC_METADONNEES_A53_2026-10-22.md](NORMALES_DIAGNOSTIC_METADONNEES_A53_2026-10-22.md).

## Pilote30dessins accepté réussi, 22 octobre 2026

Après acceptation explicite du contrat séparé :30dessins/compteur+30, images exactes
avant/après, historique Android8→32soit24nouveaux instants sur la couche ciblée.
Session5801,9313ms, ressources/caméra/fenêtres inchangées, APK identique avant/après,
nettoyage sans erreur. Le signal de présentation progresse ; cela ne signifie
ni24dessins présentés sur30ni6images perdues, aucun FPS/gain admis. Anciens refus
préservés, aucun APK/reset/réglage. Horloges, coût/indépendance/continuité60s et
calibration restent à qualifier avant A/B. Voir
[NORMALES_PRESENTATION_30_DESSINS_REUSSIE_A53_2026-10-22.md](NORMALES_PRESENTATION_30_DESSINS_REUSSIE_A53_2026-10-22.md).

## Domaines des horloges de présentation, préparation locale du 22 octobre 2026

Le raccordement envisagé nécessite un pont explicite : l'alignement existant
utilise BOOTTIME via `/proc/uptime`, tandis que les fences de présentation AOSP
utilisent MONOTONIC. Un helper séparé compose les intervalles sans modifier les
anciens outils ; 11 tests, un oracle de 1 089 cas et l'exemple synthétique 60 s
passent. Ce calcul reste conditionnel : aucune acquisition native du pont ni
preuve physique Samsung n'est fournie. Le pilote 30 dessins reste réussi ;
aucun FPS, perte ou gain candidat n'est ajouté. Suite : préparer l'acquisition
bornée des deux horloges, puis qualifier ce pont avant calibration. Aucun accès
téléphone dans ce lot. Voir
[NORMALES_DOMAINES_HORLOGES_PRESENTATION_LOCAL_2026-10-22.md](NORMALES_DOMAINES_HORLOGES_PRESENTATION_LOCAL_2026-10-22.md).

## Lecteur natif des deux horloges prêt localement, 22 octobre 2026

Un lecteur DEX séparé de 4 772 octets est compilé hors ligne avec les outils
existants, sans reconstruire SunTrail. Huit cas JVM, sept tests de décodage et
deux tests d'autorisation passent. Il prépare deux triplets BOOT/MONO/BOOT ;
aucune exécution Android, acquisition physique ou calibration n'est admise.
Le pilote proposé exige un accord spécifique pour copier ce seul fichier dans
un dossier neuf temporaire sur l'A53, puis l'exécuter une fois et le conserver.
Aucun APK, réglage, lancement/arrêt ou dessin SunTrail n'est prévu. Le plan reste
non autorisé, le conducteur n'a pas été exécuté. Suite : accord puis essai unique
de disponibilité/coût, sans le confondre avec un pont complet ou un gain moteur.
Voir [NORMALES_LECTEUR_NATIF_HORLOGES_PREPARE_2026-10-22.md](NORMALES_LECTEUR_NATIF_HORLOGES_PREPARE_2026-10-22.md).

## Lecteur natif d'horloges réussi sur A53, 22 octobre 2026

Après accord explicite, l'essai unique acquiert les deux triplets attendus,
vérifie nonce/boot/UID et empreinte DEX avant/après. Les fichiers temporaires
sont conservés ; aucun APK, réglage ou lancement/arrêt/dessin SunTrail. Le passage
dure 2,593 s, dont 1,745 s pour l'appel lecteur complet. Ce coût refuse son usage
tel quel sous le plafond de 250 ms des ancres ; la disponibilité seule est acquise.
Les deux compteurs diffèrent d'environ 8,9 jours. Les enveloppes internes de
9,346/1,384 µs ne qualifient pas une précision physique ni le domaine Samsung.
Suite locale : préparer un lecteur démarré une seule fois hors fenêtre, puis
qualifier les échanges, domaines et précisions avant calibration. Aucun FPS ou
gain candidat ajouté. Voir
[NORMALES_LECTEUR_NATIF_HORLOGES_A53_2026-10-22.md](NORMALES_LECTEUR_NATIF_HORLOGES_A53_2026-10-22.md).

## Lecteur persistant préparé localement, 22 octobre 2026

Un nouveau DEX de 8 132 octets conserve un processus ouvert et répond à des
demandes numérotées, puis acquitte son arrêt. Le client sépare démarrage 10 s et
relevés complets 250 ms. Vingt cas Java et seize tests Python passent localement,
dont deux scénarios de vrais tuyaux JVM à horloges synthétiques et sept refus
conservés. Une première suite bloquée en bac à sable est interrompue ; sa cause
reste inconnue, la suite passe dans l'environnement Windows normal. Aucun ADB,
nouveau coût A53, qualification physique ou gain candidat. Suite locale :
assembler et vérifier le futur pilote natif avant un accord pour ce nouveau DEX.
Voir [NORMALES_LECTEUR_PERSISTANT_HORLOGES_LOCAL_2026-10-22.md](NORMALES_LECTEUR_PERSISTANT_HORLOGES_LOCAL_2026-10-22.md).

## Pilote A53 du lecteur persistant préparé, 22 octobre 2026

Le conducteur est assemblé sans modifier le lecteur : un démarrage hors demandes,
deux demandes complètes limitées à 250 ms, arrêt acquitté puis boot/empreinte finaux,
budget partagé 60 s et aucun réessai. Quatorze nouveaux tests locaux passent ;
les 36 cas précédents sont réutilisés après empreintes identiques. Aucun ADB réel
ou téléphone contacté. Le plan reste non autorisé ; suite : accord spécifique
pour le nouveau DEX de 8 132 octets et ce pilote unique. Aucun coût natif, précision
physique, FPS ou gain candidat ajouté. Voir
[NORMALES_PILOTE_LECTEUR_PERSISTANT_PREPARE_2026-10-22.md](NORMALES_PILOTE_LECTEUR_PERSISTANT_PREPARE_2026-10-22.md).

## Pilote du lecteur persistant réussi sur A53, 22 octobre 2026

L'essai unique autorisé réussit : démarrage 630,0363 ms hors demandes, deux
demandes complètes de 3,1074 et 2,3119 ms sous 250 ms, arrêt acquitté et enfant
ADB sorti à 0 sans erreur ni sortie supplémentaire. Global 2 406,3136 ms,
boot/nonce/PID déclaré et empreinte DEX finaux vérifiés. Fichier temporaire
conservé, aucun APK/réglage/lancement/arrêt/dessin SunTrail. Le budget de demande
passe dans ce pilote ; ni précision physique, ni stabilité longue ou neutralité
ne sont admises. Suite locale : raccorder le flux au collecteur d'ancres avec
identités et domaines explicites avant pont/60 s/calibration. Aucun FPS/PSS/gain
candidat ajouté. Voir
[NORMALES_PILOTE_LECTEUR_PERSISTANT_A53_2026-10-22.md](NORMALES_PILOTE_LECTEUR_PERSISTANT_A53_2026-10-22.md).

## Collecteur de flux raccordé localement, 22 octobre 2026

Le nouveau collecteur construit huit ancres sur une seule horloge Python, sans
mélanger les bornes Node et sans fabriquer un ancien texte d'uptime. Domaine
MONOTONIC/BOOTTIME et précision native sont explicites dans un contrat distinct ;
les anciens outils restent intacts. Vingt-trois tests passent, dont un flux JVM
réel avec navigateur simulé. Le calcul reste conditionnel et l'admission native
refusée faute de preuves physiques. Aucun ADB/CDP ou téléphone contacté. Suite
locale : transport persistant vers l'adaptateur navigateur CDP, avec reçus Node
conservés séparément et enveloppe Python, avant qualification native/calibration.
Voir [NORMALES_COLLECTEUR_FLUX_HORLOGES_LOCAL_2026-10-22.md](NORMALES_COLLECTEUR_FLUX_HORLOGES_LOCAL_2026-10-22.md).

## Transport navigateur raccordé localement, 22 octobre 2026

Le collecteur Python pilote maintenant un vrai Chromium local via un processus
Node persistant. Quinze tests passent et un essai de 60 secondes fournit huit
ancres, 3 601 soumissions, des images identiques et des fermetures confirmées.
Les reçus Node complets sont conservés séparément ; toutes les enveloppes restent
sur l'horloge Python. Le lecteur JVM est réel mais ses horloges natives sont
simulées : aucune performance A53, précision physique ou calibration n'est admise.
Suite locale : préparer l'adaptateur du document Android de Banc, dont l'URL HTTPS
est volontairement interdite par l'adaptateur local actuel. Aucun téléphone ni
code produit modifié. Voir
[NORMALES_TRANSPORT_NAVIGATEUR_HORLOGES_LOCAL_2026-10-22.md](NORMALES_TRANSPORT_NAVIGATEUR_HORLOGES_LOCAL_2026-10-22.md).

## Lecteur du document Android préparé localement, 23 octobre 2026

Un lecteur distinct contrôle l'URL HTTPS native, la cible CDP, le loader, le
contexte et l'origine temporelle autour de lectures fixes sans dessin ni
injection. Dix-sept tests et deux scénarios Chromium/CDP finaux passent ;
Capacitor et les déclarations Android y restent simulés. Aucun téléphone,
code produit, APK ou nouveau résultat de performance. Il reste à raccorder
le transport natif : son ancienne interface `call/close` ignore les événements
CDP nécessaires au nouveau lecteur. Aucun pilote A53 prêt ni qualification
native n'est revendiqué. Voir
[NORMALES_LECTEUR_DOCUMENT_ANDROID_LOCAL_2026-10-23.md](NORMALES_LECTEUR_DOCUMENT_ANDROID_LOCAL_2026-10-23.md).

## Canal CDP avec événements raccordé, 23 octobre 2026

Le nouveau transport relaie les notifications de contexte et se raccorde au
lecteur Android sans modifier l'ancien pilote. Quinze tests et deux scénarios
sur de vrais WebSocket/Chromium locaux passent : quatre lectures, contexte reçu
avant réponse, reload refusé sans requête supplémentaire et fermeture confirmée.
Les indicateurs Android et les déclarations natives restent simulés ; aucun
téléphone, code produit ou nouveau résultat de performance. Suite locale :
assembler le lanceur avec précontrôles Android et redirection possédée avant
de proposer un court essai A53. Voir
[NORMALES_CANAL_CDP_EVENEMENTS_LOCAL_2026-10-23.md](NORMALES_CANAL_CDP_EVENEMENTS_LOCAL_2026-10-23.md).

## Pilote de lecture Android assemblé localement, 24 octobre 2026

Le précontrôle Android existant, le boot, le forwarding possédé, le lecteur et
le transport sont assemblés avec quatre lectures, postcontrôle et nettoyage.
Quatorze tests et deux scénarios Chromium/CDP complets passent, avec les commandes
Android simulées. Le plan natif est scellé pour un seul pilote de 60 secondes
maximum, sans installation, dessin, écriture téléphone ou réessai. Aucun ADB/A53
utilisé et aucun nouveau résultat de performance. Suite : accord et essai A53
de ce plan précis, avant fenêtre native/calibration/A-B. Voir
[NORMALES_PILOTE_HORLOGE_ANDROID_PREPARE_2026-10-24.md](NORMALES_PILOTE_HORLOGE_ANDROID_PREPARE_2026-10-24.md).

## Lectures natives du document réussies sur A53, 24 octobre 2026

Après un premier arrêt conservé faute de processus Banc et une nouvelle demande
humaine après ouverture de l'app, le pilote réussit quatre lectures de 33,8733 à
39,4147 ms, sous 250 ms. Global 3 595,5491 ms, APK/PID/premier plan/boot identiques,
socket fermé et redirection possédée retirée. Aucun APK, réglage, fichier téléphone
ou dessin modifié/demandé. Ce succès court ne qualifie pas précision physique,
dérive longue, alignement JS/compositeur, calibration ou gain candidat. Suite
locale : fenêtre Android et raccordement aux ancres avant pont/calibration/A-B.
Aucun test natif supplémentaire lancé. Voir
[NORMALES_PILOTE_HORLOGE_DOCUMENT_A53_2026-10-24.md](NORMALES_PILOTE_HORLOGE_DOCUMENT_A53_2026-10-24.md).

## Fenêtre Android de 60 secondes préparée localement, 24 octobre 2026

La nouvelle fenêtre passe 23 tests et un essai Chromium réel de 60 secondes :
3 601 appels de rendu retournés, compteur exact et images identiques. La garde
légère reste sous 5 ms (maximum local ~0,2 ms) ; les relevés complets et images
restent hors des dessins chronométrés. Android/Capacitor sont simulés : aucun
nouveau résultat A53, frame présentée, gain candidat ou calibration. Le refus
initial de lancement sandbox est conservé ; aucun téléchargement de navigateur.
Suite locale : transport natif distinct et raccordement aux ancres, avec son
propre budget global. L'ancien canal reste en lecture seule et les accords
natifs précédents sont consommés. Aucun téléphone ni code produit modifié. Voir
[NORMALES_FENETRE_ANDROID_60S_LOCALE_2026-10-24.md](NORMALES_FENETRE_ANDROID_60S_LOCALE_2026-10-24.md).

## Fenêtre et ancres du document raccordées localement, 24 octobre 2026

Un canal CDP distinct partage l'époque du lecteur Android avec la fenêtre de
60 secondes et récupère les mesures par blocs bornés. Vingt-quatre tests et deux
essais Chromium complets passent : 3 602 appels de rendu, huit relevés d'horloge et
images identiques par essai ; module retiré et session CDP détachée. Android et les
déclarations APK/PID/boot restent simulés. Aucun téléphone, code produit, gain
candidat ou calibration. L'ancien canal en lecture seule est inchangé. Suite
locale : connecteur WebSocket possédé et lanceur natif avec pré/postcontrôles et
budget global distinct ; aucun nouvel essai A53 prêt. Voir
[NORMALES_FENETRE_ANCRES_CDP_LOCALES_2026-10-24.md](NORMALES_FENETRE_ANCRES_CDP_LOCALES_2026-10-24.md).

## Lanceur Android de la fenêtre préparé localement, 24 octobre 2026

Le socket dédié et le lanceur avec pré/postcontrôles natifs sont assemblés.
Trente et un tests et deux scénarios Chromium/WebSocket réels passent, avec les
commandes Android simulées : fenêtre de 60 secondes/huit lectures, puis annulation
contrôlée. Module et socket fermés, forwarding simulé retiré et tiers préservé.
Le nouveau plan borné à 150 secondes cible la référence Banc, sans APK ni donnée
téléphone modifiée ; il exige un accord distinct avant toute exécution A53.
Aucun téléphone, résultat candidat ou calibration dans ce lot. Suite : un essai
natif de méthode autorisé avant pont/calibration/A-B. Voir
[NORMALES_LANCEUR_FENETRE_ANDROID_PREPARE_2026-10-24.md](NORMALES_LANCEUR_FENETRE_ANDROID_PREPARE_2026-10-24.md).

## Essai de fenêtre A53 arrêté avant mesure, 24 octobre 2026

Le plan de fenêtre autorisé est lancé une seule fois après vérification de ses
52 empreintes. Arrêt après 11 commandes de lecture, en 1 815,1399 ms : processus
Banc non trouvé par `pidof`, alors que l'APK installé est conforme à la référence.
Aucun dessin, lecture d'horloge document, module, socket ou forwarding créé.
Pas de réessai ni commande téléphone supplémentaire. La validation native reste
ouverte ; ouvrir Banc et confirmer un nouvel essai du même plan sera nécessaire.
Les preuves locales et ce refus sont conservés. Voir
[NORMALES_FENETRE_ANDROID_A53_2026-10-24.md](NORMALES_FENETRE_ANDROID_A53_2026-10-24.md).

## Fenêtre de référence réussie sur A53, 24 octobre 2026

Après ouverture humaine de Banc et nouvel accord explicite, le même plan réussit
sur l'A53 : fenêtre de 60 secondes, 7 184 appels de rendu et incréments exacts,
huit lectures sous 250 ms, image native identique et identité/boot stables.
Global 64 165,7889 ms ; garde maximale ~1,8 ms sous 5 ms. Module retiré, socket
fermé, forwarding retiré et absence vérifiée. Aucun APK, réglage ou fichier
téléphone modifié, ni commande postérieure à la vérification finale. Premier
refus conservé ; pas d'autre essai. Ce succès de méthode ne qualifie pas frames
présentées, précision physique, calibration ou gain du candidat. Suite locale :
pont vers horloges Android/compositeur et coût d'observation avant A/B. Voir
[NORMALES_FENETRE_ANDROID_A53_2026-10-24.md](NORMALES_FENETRE_ANDROID_A53_2026-10-24.md).

## Lecteur et fenêtre sur horloge Node commune, 24 octobre 2026

Le raccordement local passe 30 tests et une fenêtre Chromium/WebSocket/JVM réelle
de 60 secondes : huit lectures document et quatre demandes JVM, douze ancres
distinctes sur une même horloge Node. Lecteur acquitté/arrêté avant transfert,
module et socket fermés. Les valeurs Android restent simulées. L'analyse
conditionnelle conserve les timestamps et traite explicitement leur représentation
IEEE-754/JSON ; les calculs d'intervalles antérieurs restent identiques. L'ancien
succès A53 sans ces ancres n'est pas réinterprété. Aucun téléphone ni code produit
modifié, aucune admission physique ou performance. Suite locale : raccordement
des présentations et nouveau conducteur commun, sans élargir l'ancien plan natif.
Voir
[NORMALES_PONT_HORLOGES_FENETRE_LOCAL_2026-10-24.md](NORMALES_PONT_HORLOGES_FENETRE_LOCAL_2026-10-24.md).

## Collecteur de présentations raccordé localement, 24 octobre 2026

Le collecteur de présentations et le modèle d’horloges sont raccordés localement :
29 tests passent ; 243 lectures sur 60 secondes virtuelles encadrent les 7 200 instants
synthétiques connus entre 7 197 et 7 203. Les contrôles refusent pertes d’historique,
identités divergentes, départ/fin insuffisants et signal figé. Le décodeur v2 est inchangé.

Les hypothèses FIFO/stabilité/ordre/unicité et le domaine d’horloge restent à qualifier
physiquement. Aucun accès A53 ni FPS natif dans ce lot ; toutes les admissions de performance
restent fermées. Prochaine étape locale : conducteur conjoint et transport natif explicite.
Voir [le rapport](NORMALES_PRESENTATIONS_FENETRE_LOCALES_2026-10-24.md).

## Conducteur conjoint validé localement, 25 octobre 2026

Le conducteur conjoint passe en local : 46 tests, fenêtre Chromium de 60 secondes,
3 602 appels de rendu, 12 ancres et 230 relevés de présentation simulés. Les arrêts,
annulations et échecs concurrents sont vérifiés ; les deux refus de fixture sont conservés.
Les ressources locales sont fermées. Aucun accès A53, aucune admission de gain ou de FPS.

Les présentations et leur lien d’horloge restent modélisés, sans preuve d’indépendance
physique. Il reste à préparer l’inspecteur de propriété natif et le lanceur complet avant
un nouveau pilote A53 distinctement autorisé. Voir [le rapport](NORMALES_CONDUCTEUR_CONJOINT_LOCAL_2026-10-25.md).

## Inspection native préparée et contrainte de coût identifiée, 25 octobre 2026

L’inspecteur de propriété et le pilote de lecture seule sont préparés : 33 tests locaux
passent, sans accès à l’A53. Le replay des reçus du 22 octobre donne 470,309 ms pour deux
contrôles complets fenêtre/SurfaceFlinger, avant processus et présentation, contre 250 ms
pour un relevé dans le protocole conjoint actuel. Ces coûts sont historiques, pas remesurés.

Le lancement conjoint reste fermé ; aucun budget n’est relâché. Le prochain essai utile
est l’inspection native seule, sans rendu ni installation, pour vérifier le format et
les coûts actuels. Il faudra ensuite préparer explicitement un protocole séparant contrôles
complets aux bornes et gardes légères. Aucune admission de performance.
Voir [le rapport](NORMALES_INSPECTION_NATIVE_PREPAREE_2026-10-25.md).

## Inspection A53 arrêtée sur le précontrôle Android, 25 octobre 2026

L’A53 est reconnu (SM-A536B, SDK 36, utilisateur 0), mais le pilote s’arrête après cinq
commandes : `dumpsys power` renvoie 255, sans timeout local. Aucune inspection de couche
n’est atteinte. Les enfants locaux sont fermés et le pilote n’est pas rejoué.

Sur demande suivante de l’utilisateur, l’APK Banc est vérifié et son activité est ramenée
au premier plan. Un diagnostic isolé avec l’ancien mode d’entrée standard renvoie aussi 255. Cause non attribuée ; aucune admission de performance. Préparer un précontrôle de
veille compact et vérifiable avant un nouvel essai. Voir [le rapport](NORMALES_INSPECTION_NATIVE_A53_2026-10-25.md).

## Précontrôles compacts et inspection A53 réussis, 25 octobre 2026

Le précontrôle compact et le transport des dumps sont corrigés : 58 tests locaux passent.
Le pilote natif final réussit en 3,159 s / 24 commandes : APK et activité Banc avant/après,
même processus aux bornes, fenêtre visible et buffer 26195 / PID 4302 / UID 10276 cohérents.
Les refus intermédiaires et leurs versions de sources restent conservés ; leur cause exacte
n’est pas entièrement isolée. Aucun dessin piloté, installation ou réglage changé.

Une paire fenêtre/SurfaceFlinger coûte ici 335,2871 ms ; sa projection doublée est
670,5742 ms, avant les relevés de processus. La prochaine étape reste locale : contrôles
complets aux bornes et gardes légères pendant la fenêtre. Le test conjoint et toute admission
de FPS/performance restent fermés. L’A53 est libéré. Voir [le rapport](NORMALES_PRECONTROLES_COMPACTS_A53_2026-10-25.md).

## Gardes légères et propriété aux bornes préparées localement, 25 octobre 2026

Le nouveau contrat est validé localement : deux inspections complètes aux bornes,
gardes documentaires locales et contrôle d’historique pendant la fenêtre. 32 tests passent ;
essai Chromium/JVM réel de 60 secondes, 3 601 dessins et 230 relevés simulés. Maximum observé
d’une garde sur le PC : 0,1689 ms. Les ressources locales sont fermées.

La fraîcheur est explicitement limitée aux bornes pour la propriété native ; aucune identité
mise en cache n’est présentée comme rafraîchie à chaque relevé. Les sources natives restent
simulées, aucune admission de FPS/performance. La suite est le raccordement natif local et
un nouveau manifeste ; aucun besoin immédiat de l’A53. Voir [le rapport](NORMALES_GARDES_LEGERES_LOCALES_2026-10-25.md).

## Adaptateur natif des bornes raccordé et vérifié localement, 25 octobre 2026

Le fournisseur est raccordé aux commandes natives bornées et au parseur de propriétaire existant, avec un canal possédé distinct du contrôle et du lecteur interactif. Les deux captures complètes de huit commandes restent hors fenêtre ; les lectures de la couche exacte sont plafonnées à 250 ms. La fermeture concurrente du fournisseur et du canal évite un blocage à l’annulation, sans accepter une fermeture non confirmée.

Les **15 tests locaux** passent. Une fenêtre réelle de **60 secondes** avec Chromium, WebSocket et JVM a soumis **3 601 dessins**, produit **12 ancrages** et traité **181 lectures synthétiques** à travers **197 vrais processus Node**. Le rejeu des réponses brutes de propriété et la correspondance exacte des octets de latence sont validés. Ressources possédées fermées ; aucun ADB ni accès au téléphone.

Les données Android restent simulées : ce succès ne qualifie ni la présentation native indépendante ni un gain de performance. Le lanceur complet et l’analyse des reçus natifs restent à assembler localement avant un nouvel essai appareil. Les sources produit, les cinq espaces de travail et les travaux étrangers sont préservés ; les contrôles produit antérieurs sont réutilisés par identité, avec leurs sept défauts historiques de formatage. Rapport : [adaptateur natif des bornes](NORMALES_ADAPTATEUR_NATIF_BORNES_LOCAL_2026-10-25.md).

## Lanceur conjoint et analyse native assemblés, fenêtre réelle encore refusée, 25 octobre 2026

Le contrôle externe, les canaux séparés, le lecteur interactif et l’adaptateur des présentations sont raccordés. Le lecteur réutilise exclusivement le DEX préexistant dont l’empreinte est contrôlée avant/après ; aucune copie, installation ou ouverture d’application n’est incluse. L’analyse distingue les réponses natives archivées des simulations et conserve les qualifications physiques et de performance à faux.

**27 tests locaux réussissent**, dont le montage complet avec fenêtre virtuelle, les refus, le rejeu des octets et les fermetures. En revanche, deux nouvelles fenêtres avec vrais Chromium/WebSocket/JVM/processus Node sont **refusées vers 45 secondes** sur le plafond de lecture de 250 ms. Les ressources sont fermées, les refus conservés et aucune garde relâchée. La cause racine du ralentissement local reste inconnue ; aucune fenêtre réelle complète ni mesure A53 nouvelle n’est validée.

Le prochain point est la qualification du transport avant toute comparaison candidat, avec un éventuel pilote de référence A53 soumis au nouveau plan et à son accord. Ces refus locaux ne mesurent pas la fluidité du téléphone. Produit et travaux étrangers préservés ; aucun APK ni accès appareil. Rapport : [lanceur conjoint et limites](NORMALES_LANCEUR_NATIF_CONJOINT_LOCAL_2026-10-25.md).

## Pilote natif conjoint A53 refusé par la garde PC, 25 octobre 2026

L’unique essai de référence autorisé s’arrête après **6,906 s**, sans réessai. L’image et la propriété initiales sont conformes. Quatre lectures natives de présentation finissent entre **120,075 et 136,540 ms**, sous 250 ms, et deux paquets d’horloges sont rejoués. La cinquième lecture est arrêtée par le plafond de 5 ms de la garde légère du PC, avant sa commande de présentation.

Cette garde inclut l’écriture synchrone de son journal ; l’origine exacte du retard reste inconnue. Le coût fautif n’est pas conservé, car les statistiques ne comptent que les gardes réussies. La fenêtre 60 s et les contrôles après restent absents : **aucun FPS ni gain candidat**. Arrêt acquitté du lecteur, module/session/socket et canaux fermés, redirection possédée retirée et absence vérifiée.

Quatre tests d’audit partiel passent ; les 27 tests locaux du montage sont réutilisés par identité. Les journaux bruts restent privés sur le PC, avec empreintes ; archive dérivée et commit local, sans installation, copie téléphone ou réglage changé. La suite est locale : coût et diagnostic du journal, traitement des gardes refusées, compatibilité CRLF et emballage des reçus natifs. Aucun besoin du téléphone pour cette préparation. Rapport : [pilote conjoint A53](NORMALES_PILOTE_CONJOINT_A53_2026-10-25.md).

## Journal en mémoire bornée et garde observable validés localement, 25 octobre 2026

L’écriture d’un fichier par événement pendant la mesure est remplacée par une sérialisation immédiate en mémoire bornée, puis une sauvegarde après collecte et fermeture. Les plafonds restent actifs, dont les gardes à 5 ms et lectures à 250 ms. Les statistiques conservent désormais les coûts refusés. Le rejeu admet LF/CRLF sans réécrire les octets et inclut les reçus du canal de contrôle.

**40 tests locaux passent**, ainsi qu’une nouvelle fenêtre réelle locale de **60 s** avec 3 601 dessins, 183 lectures simulées et 199 processus locaux. Les 553 gardes passent (maximum 0,1448 ms) ; 1 712 événements sont sauvegardés après mesure en 14,4981 ms. Journal et reçus sont rejoués exactement, analyse conditionnelle et fermetures validées.

Ce succès reste une simulation Android, sans gain téléphone ni admission physique. Aucun essai A53 n’a été relancé ; son précédent refus reste conservé. Le nouveau lanceur/plan attend un nouvel accord avant un pilote de référence A53, avec une réserve de sauvegarde incluse dans les 150 s globales. Rapport : [journal borné et preuve locale](NORMALES_JOURNAL_BORNE_LOCAL_2026-10-25.md).

## Pilote A53 borné : gardes conformes, raccordement historique refusé, 25 octobre 2026

L’essai de référence autorisé avec le journal corrigé s’arrête après **7,141 s**, sans réessai. Les **17 gardes réussissent**, maximum **0,0916 ms**, et le journal complet est sauvegardé/vérifié. Image et identité initiales conformes ; quatre lectures admises de 125,859 à 138,148 ms. Nettoyage des ressources et retrait de la redirection possédée confirmés.

Le refus au relevé 5 est `Settled history overlap lost`. La comparaison actuelle ignore les relevés 2–4 contenant chacun une image en cours, puis compare les relevés 1 et 5 sans recouvrement. Les réponses adjacentes ont pourtant des recouvrements exacts de **3, 34, 73 et 90 triplets achevés**. Ce cas est reproduit sur les octets sauvegardés ; aucune règle n’est modifiée ni nouvelle méthode admise dans ce lot.

La fenêtre 60 s reste invalide : aucun FPS, gain candidat ou choix de moteur. Quatre tests d’audit local passent, 40 tests du montage réutilisés. Brut privé conservé, archive dérivée et commit local ; aucun APK, copie téléphone ou réglage changé. Suite locale : formaliser et vérifier un raccordement prudent des parties achevées des relevés intermédiaires dans Node et Python, avec refus des pertes réelles. Aucun besoin d’A53 pour cette préparation. Rapport : [pilote A53 à journal borné](NORMALES_PILOTE_JOURNAL_BORNE_A53_2026-10-25.md).

## Raccordement des images en cours vérifié localement, 25 octobre 2026

Un nouveau profil conditionnel raccorde chaque relevé adjacent en conservant les parties achevées. Une image en cours doit persister ou être confirmée avec sa paire demandé/prêt inchangée ; perte, modification, ambiguïté et ordre incohérent restent refusés. Les bornes entièrement achevées et une queue résolue restent requises. Les hypothèses physiques et les plafonds ne sont pas relâchés.

**74 tests passent**, avec décisions identiques Node/Python sur 22 cas. Les cinq réponses A53 sauvegardées se raccordent sous cette règle et confirment trois promesses ; leur ancien essai reste refusé, sans fenêtre complète ni contrôles après inventés. Aucun test téléphone n’a été lancé.

Une nouvelle fenêtre réelle locale de **60 s** réussit : 3 601 dessins, 179 relevés simulés, 88 images en cours confirmées, zéro restante, 541 gardes sans refus. Journal, relecture, analyse conditionnelle et fermetures sont vérifiés. Aucun FPS ou gain téléphone. Le nouveau plan attend un accord explicite avant un pilote A53. Rapport : [raccordement des images en cours](NORMALES_RACCORDEMENT_IMAGES_EN_COURS_LOCAL_2026-10-25.md).

## Pilote du raccordement sur A53 : préfixe accepté, disponibilité inconnue refusée, 26 octobre 2026

L’essai unique autorisé accepte quinze relevés, confirme onze images en cours, puis refuse le seizième : présentation **et** disponibilité inconnues, donc aucune paire d’identification complète (`UNKNOWN_PENDING_KEY`). La fenêtre complète de 60 s n’existe pas ; aucun FPS, gain candidat ou choix final de moteur. Ce refus caractérise la méthode de mesure, sans prouver un ralentissement du moteur.

Cinquante gardes passent (max 0,0958 ms), quinze lectures admises restent sous 250 ms (max 160,9938 ms). Image initiale et identité avant vérifiées. Journal de 338 événements sauvegardé, nettoyage confirmé, aucun réessai. Quatre tests d’audit local passent ; les 74 tests du montage sont réutilisés par identité. Aucun APK, copie téléphone ou réglage changé. Suite locale : déterminer une méthode prouvable pour les images dont la disponibilité est encore inconnue, ou écarter cette source du protocole. A53 débranchable. Rapport : [pilote de raccordement A53](NORMALES_PILOTE_RACCORDEMENT_A53_2026-10-26.md).

## Décision sur les présentations : abandon du polling comme preuve d’admission, 26 octobre 2026

Le préfixe A53 est reproduit à l’identique en JavaScript/Python : quinze relevés acceptés, onze confirmations, puis refus sur deux temps inconnus. Cinq tests locaux montrent notamment le risque de masquer une ligne inconnue et l’absence d’identité déductible du seul premier horodatage. Ils ne prouvent pas des doublons sur le téléphone. Sources AOSP/Perfetto consultées, limites Samsung et SurfaceView conservées.

Décision : écarter `SurfaceFlinger --latency` comme preuve d’admission du banc actuel, conserver ses diagnostics et ne pas développer une troisième clé d’horodatages. Reprendre l’examen local de la voie FrameTimeline déjà préparée le 21 octobre, avec processus/couche/jetons, pertes et horloges à qualifier. Aucun nouveau pilote téléphone ni conclusion moteur. Aucun accès appareil ou changement produit ; l’A53 reste inutile à cette préparation. Rapport : [décision sur la source de présentations](NORMALES_DECISION_SOURCE_PRESENTATIONS_2026-10-26.md).

## Attribution FrameTimeline renforcée et vérifiée localement, 26 octobre 2026

Nouvel adaptateur explicite autour de l’analyseur du 21 octobre : surface déclarée exacte, instance application, lien unique et statut présenté du compositeur, refus des abandons système/ambiguïtés/redémarrages. Les pertes, horloges et bornes antérieures restent contrôlées. **17 tests locaux passent** ; requête réelle sur SQLite synthétique et une requête du lecteur existant sur trace Diagnostic historique. Les 20 colonnes sont compatibles, mais aucune image Banc n’y figure : aucune qualification A53 ou nouvelle mesure de gain. Sources anciennes intactes, aucun accès appareil ni changement produit.

Suite locale : préparer le transport d’une trace détenue, bornée et vérifiable, avant raccordement au contrôle et avant tout nouveau pilote téléphone. La couverture de la WebView/surface exacte, le coût de trace et l’indépendance restent ouverts. Rapport : [couverture FrameTimeline locale](NORMALES_COUVERTURE_FRAMETIMELINE_LOCAL_2026-10-26.md).

## Transport de trace raccordé à l’analyse en simulation locale, 26 octobre 2026

Le modèle utilise de vrais processus Node/Python et des données synthétiques : accusé lié à la tentative, transfert borné, fichier exclusif/empreinte, analyse FrameTimeline renforcée et refus persistants. **17 tests passent** ; cinq passages durables conservent un succès et quatre refus attendus, avec fermeture de tous les processus possédés. Un simple message de connexion ne valide pas le démarrage. Aucun passage réel de 60/70 s ni lecteur binaire simulé présenté comme natif.

L’accusé JSON appartient au producteur factice, pas à Perfetto Android. Suite locale : spécifier l’adaptateur Android concret et sa preuve de démarrage/propriété/fin, sans introduire de session détachée ou relancer le brouillon ancien. Aucun plan/accord téléphone, aucun accès appareil ou changement produit. Rapport : [transport local de trace](NORMALES_TRANSPORT_TRACE_LOCAL_2026-10-26.md).

## Contrat Android défini, prochain contrôle A53 en lecture seule, 26 octobre 2026

Lecteur binaire du service Perfetto et cycle de propriété préparés : accusé CLI, session unique active, identité client stable, fin de session et fichier stable/empreinte. **35 tests locaux** et quatre simulations (un succès sous preuves déclarées, trois refus), sans accès téléphone ni trace Android. Durée finie sans arrêt par signal ni suppression ; transport natif de création/transfert et délais encore à spécifier/qualifier. Aucun relèvement implicite du budget de démarrage ancien.

Un contrôle en lecture seule est exécutable séparément : modèle/SDK et version/aide/état de Perfetto, cinq commandes fixes, dix secondes globales, aucun enregistrement ni fichier téléphone. Prochaine action : ce contrôle sur A53 accessible, sans besoin d’ouvrir Banc. Il ne qualifie ni démarrage, ni couverture réelle, ni performance. Rapport : [contrat Android de trace](NORMALES_CONTRAT_TRACE_ANDROID_LOCAL_2026-10-26.md).

## Lecture A53 : Perfetto v49 observé, état binaire encore refusé, 26 octobre 2026

Le premier contrôle lit modèle/SDK/version et l’aide, puis s’arrête sur son code 1 (aide complète, cas identifié hors ligne). Son résultat refusé est conservé. Une seule lecture complémentaire exécute la cinquième commande jusque-là non exécutée, sans répéter les quatre autres : état Perfetto reçu avec code zéro en 147,9057 ms, 105 066 octets, mais décodage refusé. Transport direct suspecté ; aucun octet réparé ou donnée de session inventée. Au total cinq commandes prévues exécutées, aucune trace/installation/écriture téléphone/réglage.

13 tests locaux valident l’audit et un transport base64 strict. La lecture encodée unique est préparée, non exécutée ; l’A53 sera nécessaire, sans ouvrir Banc. Compatibilité complète, sessions/sources, couverture et performances non qualifiées. Rapport : [compatibilité partielle Perfetto A53](NORMALES_COMPATIBILITE_PERFETTO_A53_2026-10-26.md).

## Lecture encodée A53 exploitable et vérifiée indépendamment, 26 octobre 2026

Une seule commande encodée, 163,4116 ms, code zéro : 122 062 octets d’enveloppe, 89 199 octets binaires conservés. L’ancien lecteur refuse les longueurs redondantes ProtoZero ; correction dans un nouveau lecteur puis rejeu des mêmes octets, sans nouvelle lecture téléphone. Le résultat initial refusé reste intact. Deux lecteurs concordent, dont google.protobuf 7.35.0 : 37 sources annoncées, FrameTimeline/statistiques de processus présentes, aucune session visible pour shell au moment du relevé.

**46 tests passent** (35 régressions avec le nouveau lecteur, 11 tests dédiés). Compatibilité de lecture vérifiée, aucune source activée, trace, écriture téléphone ou conclusion de performance. Suite locale : transport Android concret de création/fin/transfert, délais et propriété, avec ce lecteur ; la couverture réelle Banc et le coût de trace restent ouverts. A53 débranchable. Rapport : [lecture encodée vérifiée](NORMALES_LECTURE_ENCODEE_PERFETTO_A53_2026-10-26.md).

## Transport Android de capture implémenté et testé localement, 26 octobre 2026

Nouvelle bibliothèque : service encodé, création exclusive, démarrage/acquittement et client stable, session active, callback borné, attente de fin naturelle, transfert encodé et fichier stable/empreinte, vérification finale. Accès natif soumis à un accord lié au plan exact et aux écritures téléphone ; aucun accord créé ni appareil utilisé ici. Aucun signal/suppression/detach. Les états distants non résolus restent visibles après erreur.

**25 tests passent**, dont 20 scénarios de protocole (trois succès de transport, 17 refus attendus) par processus Node réels et horloge simulée ; aucun vrai passage 60/70 s ni contenu de trace natif. Suite locale : raccorder le rendu Banc, images et horloges, puis l’analyse FrameTimeline du fichier reçu. Le plan de transport seul reste `draw:false` ; le pilote complet n’est pas encore prêt. Produit inchangé, A53 inutile à cette préparation. Rapport : [adaptateur de capture local](NORMALES_ADAPTATEUR_CAPTURE_LOCAL_2026-10-26.md).

## Chaîne Banc/capture raccordée localement, 26 octobre 2026

Préparation, images, huit ancres, rendu, transfert possédé et analyse du fichier
reçu sont raccordés sous une échéance commune. **20 tests passent** et un unique
essai Chromium rend réellement pendant 60 secondes (3 601 dessins, deux images
identiques), avec fermeture de toutes les ressources possédées. Le nouveau profil
explicite d’arrondi IEEE conserve les horodatages et refuse les vrais dépassements.

Les données BOOT/Android/FrameTimeline sont simulées : les bornes synthétiques
2..3 ne mesurent pas les dessins réels ou l’A53. Aucun gain candidat, synchronisation
physique ou pilote natif complet qualifié. Suite locale : conducteur natif, lecteur
BOOT annulable et plan composite ; le transport précédent reste `draw:false`.
Produit inchangé, aucun accès téléphone. Rapport :
[chaîne Banc/capture locale](NORMALES_CHAINE_BANC_CAPTURE_LOCAL_2026-10-26.md).

## Pilote natif complet de référence préparé, 26 octobre 2026

Le conducteur relie maintenant identité Android, ouverture de Banc, connexion
possédée, minute de rendu, capture système finie et analyse du fichier reçu.
**25 tests locaux passent** : douze scénarios (deux succès simulés, dix refus),
accord composite, lectures BOOT et annulations de sous-processus. La redirection
étrangère est conservée ; une fin distante inconnue reste signalée.

Le nouveau plan couvre explicitement ouverture, rendu et écritures de trace ;
aucun accord natif créé ni téléphone utilisé. Le premier essai réel doit encore
établir couverture et précision, notamment la lecture BOOT sous les seuils
inchangés. Les coûts de l’horloge virtuelle ne sont pas des mesures A53.
Suite : accord pour ce pilote de référence, avant toute comparaison du candidat.
Rapport : [pilote de capture préparé](NORMALES_PILOTE_CAPTURE_REFERENCE_PREPARE_2026-10-26.md).

## Pilote A53 clos avant le contrôle initial, 26 octobre 2026

L’essai unique autorisé confirme le bon APK et le propriétaire de Banc, puis
refuse le contrôle d’image initial : l’application est encore en phase
`admission`. Arrêt en 7,28 s, module retiré, socket/session fermés et redirection
possédée supprimée ; journal complet et 28 commandes natives code zéro.
**Aucune minute mesurée ni trace système démarrée, aucune comparaison obtenue.**

Il manque au conducteur une attente explicite de la fin du chargement de Banc
avant le contrôle. L’état ultérieur du téléphone n’a pas été relu après ce refus.
Suite locale : attente bornée de `benchBoot.rendered`, liée au document, avec
refus sur échec/expiration ; tester et sceller avant un nouvel accord natif.
A53 inutile à cette correction. Les refus et journaux privés sont conservés.
Rapport : [refus de préparation sur A53](NORMALES_CAPTURE_REFERENCE_A53_REFUS_PREPARATION_2026-10-26.md).

## Attente explicite de Banc prêt corrigée localement, 26 octobre 2026

Le conducteur observe maintenant la fin du démarrage, dans le document lié,
avant installation du module et contrôle d’image. Attente bornée à dix secondes,
avec refus sur échec, changement de document ou expiration. Préparation explicitement
plafonnée à 26 s ; global 150 s/réserve 5 s et seuils de mesure inchangés.

**66 tests passent**. Un démarrage réel Chromium, volontairement retardé,
confirme trois observations de préparation puis disponibilité et image exacte,
avec nettoyage complet. Plateforme Android simulée ; aucun accès A53 ni nouveau
rendu chronométré de 60 s. Le refus natif précédent reste conservé. Suite : accord
pour l’unique pilote de référence corrigé, avant toute comparaison de performances.
Rapport : [attente de fin de chargement](NORMALES_ATTENTE_BANC_PRET_LOCAL_2026-10-26.md).

## Pilote corrigé : A53 en veille au contrôle initial, 26 octobre 2026

Le nouvel essai unique autorisé refuse le préflight en 677 ms : état d’alimentation
non éveillé. Cinq commandes code zéro, tous processus locaux fermés et journal
complet ; Banc, l’attente de disponibilité et la capture n’ont pas été lancés.
Plan corrigé inchangé, aucune nouvelle conclusion de performance. Suite : réveil
et déverrouillage, puis accord pour une nouvelle tentative du même protocole,
sans nouveau chantier local. Rapport : [refus sur veille](NORMALES_ATTENTE_BANC_A53_REFUS_VEILLE_2026-10-26.md).

## A53 : préparation et image franchies, création de sortie refusée, 26 octobre 2026

La nouvelle tentative passe la disponibilité native (déjà prêt, une lecture),
puis valide l’image initiale exacte. Le blocage de préparation est franchi.
Ensuite Android refuse le sous-dossier demandé pour la trace : arrêt avant
démarrage de l’enregistrement, aucun rendu mesuré ni ancre. Nettoyage complet ; écriture
de dossier non confirmée, champ d’état conservé à `null`, journaux privés intacts.

Suite locale : contrat de fichier créé directement par le service Perfetto,
avec création exclusive, propriétaire et transfert vérifiés. Cette solution est
documentée en amont mais n’est pas encore implémentée dans le conducteur.
A53 inutile à la préparation ; aucune comparaison de performances obtenue.
Rapport : [image native validée et sortie refusée](NORMALES_ATTENTE_BANC_A53_IMAGE_VALIDEE_SORTIE_REFUSEE_2026-10-26.md).

## Sortie de trace par le service corrigée localement, 26 octobre 2026

Le conducteur ne crée plus de sous-dossier shell : un nouveau fichier à nonce
est demandé directement au service Perfetto, avec création exclusive et
propriétaire observé. Client et service sont identifiés séparément ; inode,
liens, mode, UID, taille et empreinte sont contrôlés jusqu’à la fin du transfert.

**58 tests passent**, transport et conducteur complet simulés. Collision de
création réelle sur PC sans écrasement ; métadonnées Android et captures toujours
simulées. Durées/tampon/global et seuils de mesure inchangés. Aucun accès A53,
produit inchangé, anciens refus privés préservés. Nouveau plan v3 préparé sans
accord ; suite : pilote unique autorisé sur A53 réveillé et déverrouillé.
Rapport : [sortie créée par le service](NORMALES_SORTIE_SERVICE_PERFETTO_LOCAL_2026-10-26.md).

## Capture A53 récupérée, alignement refusé, 27 octobre 2026

Le pilote v3 autorisé ouvre Banc et franchit l'attente réelle `checking` →
`rendered`, puis vérifie les images avant/après. Le service crée la sortie avec
son UID observé 9999 ; une trace de 3,19 Mo est récupérée avec identité et
empreinte stables. La minute de rendu se termine, huit ancres sont conservées.

L'analyse s'arrête avant les requêtes FrameTimeline : incertitude d'alignement
152,218 ms, au-dessus des 100 ms autorisées. Le refus est reproduit sur PC avec
l'algorithme et les données inchangés. Aucune performance ni comparaison
candidat qualifiée. Ressources temporaires fermées, fichiers conservés, aucun
APK/réglage changé ; produit et cinq espaces préservés. Prochaine préparation :
réduire ou mieux borner le transport des ancres en local, sans relance native
automatique ni hausse silencieuse du seuil. Voir
[capture A53 et refus des horloges](NORMALES_SORTIE_SERVICE_A53_CAPTURE_REUSSIE_HORLOGES_REFUSEES_2026-10-27.md).

## Canal BOOT persistant préparé localement, 27 octobre 2026

Un nouveau canal évite une nouvelle commande par ancre et conserve le format
BOOT du collecteur. **30 tests locaux passent**, dont le protocole shell réel
sur fichiers fictifs, les refus terminaux et la reproduction du refus natif
avec l'algorithme inchangé. Un modèle entièrement synthétique à transport court
passe sous 100 ms ; aucune précision A53 ni performance n'en est déduite.

Le conducteur n'est pas encore raccordé à ce canal. La supervision et la durée
du processus distant, sa disparition après annulation, le montage complet et
son nouveau plan restent à préparer avant tout accord A53. Aucun nouvel accès
téléphone, aucun changement produit, ancien refus conservé. Voir
[canal persistant local](NORMALES_CANAL_BOOT_PERSISTANT_LOCAL_2026-10-27.md).

## Lecteur persistant raccordé au pilote, préparation du 27 octobre 2026

Le conducteur complet est maintenant raccordé au lecteur persistant, avec
identité du processus aux bornes, échéance distante et contrôle séparé de son
absence après arrêt. **44 tests locaux passent** sur le montage final ; trois
conducteurs complets simulés réussissent, dix-neuf conservent leur refus.
Commandes de contrôle et lancement sont vérifiés sur fichiers fictifs locaux.

Le nouveau plan est scellé pour un essai unique après accord distinct ; aucun
nouvel accès A53 pendant cette préparation. Calcul et limite de 100 ms restent
inchangés. L'ancien refus A53 à 152,218 ms est conservé, aucun gain de fluidité
ou candidat conclu. Compatibilité Samsung, nouvelle incertitude et contenu de
trace restent à qualifier. Voir
[conducteur persistant préparé](NORMALES_CONDUCTEUR_BOOT_PERSISTANT_LOCAL_2026-10-27.md).

## Pilote persistant A53 arrêté avant capture, 27 octobre 2026

L'essai v4 autorisé valide Banc et son image ; le lecteur répond prêt en
131,2 ms. Le contrôle initial d'identité dépasse 500 ms et est annulé avec
un préfixe conservé. Aucun contrôle après complet, aucune ancre, trace ou
minute de rendu nouvelle.

Le nettoyage obtient la réponse brute `ABSENT\r\n` pour le PID annoncé, mais
le conducteur attendait LF seul et refuse ce format. L'audit local conserve
le refus et les flags initiaux de nettoyage distant non confirmé ; toutes
les ressources PC sont fermées. Aucune nouvelle lecture appareil après arrêt.
Suite locale : alléger le contrôle d'identité sans relever son budget et
traiter explicitement CRLF/LF. Produit et cinq espaces préservés, aucun gain
qualifié. Voir [refus du contrôle d'identité](NORMALES_BOOT_PERSISTANT_A53_REFUS_IDENTITE_2026-10-27.md).

## Identité du lecteur allégée et absence CRLF corrigée, 27 octobre 2026

Le pilote v5 conserve les mêmes données d'identité avant/après, avec une seule
commande externe d'encodage au lieu de six. Les réponses d'absence LF et CRLF
sont admises explicitement ; les autres formats restent refusés. **67 tests
locaux passent**, dont quatre conducteurs simulés réussis et dix-neuf refus.
Ancien et nouveau contrôles restituent les mêmes données sur fichiers fictifs.

Les 500 ms d'identité, les 250 ms par ancre et les 100 ms d'alignement sont
inchangés. Aucun nouveau coût Samsung ni gain de fluidité mesuré ; l'ancien
refus et ses flags restent intacts. Plan v5 scellé avant nouvel accord A53,
produit et cinq espaces préservés. Voir
[contrôle allégé et fins de ligne](NORMALES_IDENTITE_LECTEUR_ALLEGEE_LOCAL_2026-10-27.md).

## Essai v5 A53 : format confirmé, identité encore refusée, 27 octobre 2026

Le lecteur répond prêt en 96,9 ms et l'image de Banc est conforme. La garde
d'identité dépasse encore 500 ms, avec seulement BOOT complet dans le préfixe
sauvegardé. Aucune capture, ancre ou minute de rendu nouvelle. La collecte
ligne par ligne ne résout pas le blocage et n'est pas retenue telle quelle.

La réponse native d'absence CRLF est désormais acceptée ; ressources possédées
fermées et aucun nettoyage distant en attente selon le contrôle prévu.
Identité complète et cycle de vie restent non qualifiés. Produit et cinq
espaces préservés, aucun gain de fluidité ou candidat conclu. Prochaine
préparation locale : étudier une lecture groupée brute et vérifier son
encadrement avant/après, sans relever les délais. Voir
[essai v5 refusé](NORMALES_IDENTITE_ALLEGEE_A53_REFUS_2026-10-27.md).

## Identité groupée préparée localement, 27 octobre 2026

Le pilote v6 lit boot/statut/stat/ligne de commande puis boot/statut/stat en
une seule invocation, et encode globalement le bloc binaire. Les frontières
sont liées au PID et aux arguments exacts, octets NUL conservés. Les deux
étages doivent réussir ; une sortie complète avec code d'échec reste refusée.

**70 tests locaux passent**, dont quatre conducteurs simulés réussis et
dix-neuf refus. Les données extraites sont identiques sur fichiers fictifs.
La limite de 500 ms et l'alignement de 100 ms restent inchangés ; coût Samsung
et précision ne sont pas mesurés. Anciens refus natifs conservés, nouveau plan
scellé avant accord A53. Voir
[collecte groupée préparée](NORMALES_IDENTITE_GROUPEE_LOCAL_2026-10-27.md).

## V6 A53 : identité et alignement admis, trace refusée, 27 octobre 2026

La collecte groupée passe sur A53 : identité à 110,3/188,3 ms, minute de rendu
terminée et images conformes. L'alignement conditionnel atteint 98,842401 ms
sous les 100 ms autorisées, avec peu de marge et sans qualification physique.
Trace de 3,25 Mo transférée avec intégrité et ressources possédées fermées.

L'analyse réelle refuse ensuite la configuration de trace : fichier sans
vidanges périodiques et tampon DISCARD signalés, plus un compteur global
d'abandon non attribué à une image. Le diagnostic des compteurs du tampon
reste distinct du refus original ; aucune couverture FrameTimeline ni FPS
admis, aucun gain candidat. Suite locale : nouvelle configuration d'enregistrement
bornée, puis plan/accord distinct. Voir
[identité et horloges A53, refus de trace](NORMALES_IDENTITE_GROUPEE_A53_HORLOGES_ADMISES_TRACE_REFUSEE_2026-10-27.md).

La configuration suivante est préparée localement : tampon circulaire, écritures
toutes les 5 secondes et vidanges toutes les 10 secondes. Cent tests Node et
quatre tests Python passent ; le vrai analyseur reproduit les deux anciennes
alertes et vérifie leur disparition sur de petits fichiers locaux. Un contrat
prospectif exige le même service et aucune hausse du compteur global depuis la
trace sauvegardée, sans effacer les erreurs brutes. Aucun nouvel essai A53 ni gain
natif ; nouvel accord requis avant ce pilote. Voir
[trace périodique préparée](NORMALES_TRACE_PERIODIQUE_LOCAL_2026-10-27.md).

L'essai unique suivant est clos sur A53 : la configuration corrigée est bien
enregistrée et les deux anciennes alertes disparaissent. Le compteur global est
toutefois passé de 1 à 2 depuis la trace de référence ; les huit relevés actuels
restent à 2, sans attribution temporelle de cette hausse. Le dernier relevé ne
confirme pas non plus la vidange finale (7 demandes, 6 succès, 0 échec déclaré).
Rendu/images, transfert et fermeture des ressources passent ; relecture locale
des horloges à 96,12 ms, conditionnelle. Trace toujours refusée, aucune présentation
ou performance admise, aucun réessai. Suite locale avant tout nouveau pilote. Voir
[trace périodique A53, refus conservé](NORMALES_TRACE_PERIODIQUE_A53_REFUS_2026-10-27.md).

Le diagnostic local suivant confirme que le dernier paquet de statistiques v7
précède son marqueur de fin (48 222 contre 48 227). Un modèle vérifié contre le
code amont montre qu'un même relevé 7/6/inconnu est compatible avec un succès ou
un échec final : aucune conclusion ne peut en être tirée. Dix-neuf tests ciblés
passent ; les anciennes preuves restent intactes. La hausse globale 1→2 reste
non datée. Suite : obtenir des relevés frais de la même session et une preuve
finale directe, puis valider ce collecteur seul avant une nouvelle minute de
rendu. Aucun nouveau pilote A53 prêt ou autorisé. Voir
[chronologie locale des statistiques](NORMALES_TRACE_CHRONOLOGIE_LOCAL_2026-10-27.md).

Le nouveau collecteur direct est maintenant implémenté : relevés avant démarrage,
après arrêt et après lecture sur une même connexion, succès final explicite et
vérification du fichier reconstruit. Quarante-huit tests locaux passent, avec
service simulé, vrai TCP local et vrai analyseur de format ; les métadonnées Samsung
sauvegardées restent lisibles, sans réadmission. Un contrôle appareil du collecteur
seul est préparé : session de 1 seconde, 25 secondes maximum, trace sur le PC,
aucun APK ni réglage modifié. Nouvel accord nécessaire avant l'essai ; compatibilité
A53 et mesure de fluidité encore ouvertes. Voir
[collecteur direct préparé](NORMALES_COLLECTEUR_DIRECT_LOCAL_2026-10-27.md).

Le contrôle court du collecteur est maintenant admis sur A53 (28 octobre) : session
de 1 seconde, contrôle total de 3,52 s, compteur global 2→2→2 et réussite finale
explicite (2 vidanges demandées, 2 réussies, zéro échec). Le fichier PC et les
réponses directes concordent, le véritable analyseur lit la trace, les tampons
sont libérés avec acquittement et la connexion/redirection sont fermées. Les
anciens refus restent intacts ; absence distante indépendante non revendiquée.
Aucune fenêtre de rendu, présentation ou performance admise. Suite : intégration
locale aux gardes de rendu et d'horloges avant une nouvelle minute autorisée. Voir
[collecteur direct, contrôle A53 admis](NORMALES_COLLECTEUR_DIRECT_A53_ADMIS_2026-10-28.md).

Le raccordement au rendu complet est préparé localement : sources annoncées et
session vérifiées, notification de démarrage attendue avant le rendu, compteurs
frais et stables, images/horloges/présentations conservées. Les connexions de mesure
et WebView sont nettoyées séparément, avec contrôle de l'absence de session via
la même connexion après libération. La relecture de la courte trace sauvegardée
montre une dispersion d'horloge de 77 ns : le nouveau contrat impose BOOTTIME
explicitement et propage cette dispersion dans les marges, sans dépasser 100 ms
ni prétendre prouver l'absence de veille. 82 tests locaux couvrent le raccordement
et ses refus ; aucun nouvel essai A53, aucun gain qualifié.
La prochaine étape requiert un accord pour une référence de 60 s, collecte de
70 s et budget global de 150 s. Voir
[rendu avec collecteur direct préparé](NORMALES_RENDU_COLLECTEUR_DIRECT_LOCAL_2026-10-28.md).

L'essai réel de cette préparation est désormais clos et refusé (28 octobre) :
la fenêtre de rendu de 60 s s'est terminée, mais le compteur global de rejets est
passé de 2 à 3. Les pertes surveillées dans le tampon sont nulles et le vidage
final a réussi ; l'origine du rejet global reste inconnue. Arrêt avant lecture
du tampon, sans fichier de trace ni analyse des présentations. Un diagnostic
séparé sur les ancres sauvegardées trouve aussi 104,17 ms d'incertitude, au-delà
des 100 ms autorisées. Nettoyage confirmé, aucun APK/réglage/fichier téléphone
modifié, aucun réessai. La suite est locale ; aucun gain ni nouveau moteur admis.
Voir [rendu direct A53 refusé](NORMALES_RENDU_DIRECT_A53_REFUSE_2026-10-28.md).

Une nouvelle préparation locale conserve les contrôles d'identité autour de la
lecture navigateur et horodate seulement la lecture elle-même. Elle ajoute deux
relevés des compteurs avant/après le rendu, hors des dessins chronométrés, pour
mieux situer un rejet sans l'ignorer. Les plafonds de 250 ms par lecture et
100 ms d'incertitude totale restent inchangés. 124 tests locaux passent ; le
pilote est préparé pour un nouvel accord distinct, sans essai A53 exécuté.
Le rejet global reste inexpliqué et l'ancien refus ne change pas. Voir
[lecture encadrée et relevés préparés](NORMALES_MESURES_LECTURE_ENCADREE_PREPAREE_2026-10-28.md).

L'essai de ce pilote sur A53 le 29 octobre est clos après 3,29 s, au contrôle
d'entrée : Android confirme l'ouverture de Banc, mais le contrôle suivant
retrouve l'accueil au premier plan et Banc en cours de fermeture. Aucun rendu,
horodatage ou relevé de trace n'est démarré ; aucune cause de plantage démontrée.
Commandes locales fermées, aucun nettoyage en attente ni réessai. Une lecture
distincte des erreurs existantes et de l'historique d'arrêt de Banc est proposée,
sans nouveau lancement. Voir [contrôle d'entrée refusé](NORMALES_PILOTE_ENCADRE_A53_ENTREE_REFUSEE_2026-10-29.md).

La lecture seule du 29 octobre est terminée (quatre commandes,379 ms) : aucun
message d'erreur ou arrêt enregistré pour le PID du dernier essai. La revue de
l'APK exact confirme toutefois un défaut du lanceur : il omettait l'action MAIN
exigée par Banc, qui appelle finish() sur une création refusée. La commande est
corrigée en local avec MAIN/LAUNCHER et le composant exact ;62 tests passent,
dont le démarrage à froid simulé. Aucun APK ni produit modifié. L'exécution
corrigée sur téléphone attend un nouvel accord ; les obstacles de compteurs et
d'horloge restent distincts. Voir [lanceur MAIN corrigé](NORMALES_LANCEUR_BANC_MAIN_CORRIGE_2026-10-29.md).

L'essai MAIN/LAUNCHER du29 octobre a franchi l'ouverture et terminé60 s de rendu.
Les huit ancres sauvegardées passent le contrôle nominal d'horloge à79,70 ms,
sous100 ms ; cela reste conditionnel, sans preuve du domaine d'une trace.
La collecte est refusée au relevé après rendu et ancres : rejets globaux3→4,
contre3 avant rendu. Origine inconnue, pertes surveillées du tampon nulles,
aucun fichier de trace lu, aucun gain qualifié. Nettoyage confirmé, aucun APK
ou réglage modifié. L'essai est clos ; bilan d'utilité avant nouvelle variante,
pas de relance du même test. Voir [lancement franchi, collecte refusée](NORMALES_LANCEUR_MAIN_A53_RENDU_REFUSE_2026-10-29.md).

La relecture locale du 29 octobre identifie deux défauts du lecteur de traces :
jeton système NULL au lieu de zéro et préfixe exact TX dans le nom de couche.
Les 6 015 lignes Banc de l'ancienne trace sont désormais reliées, sans qualifier
la fenêtre complète ni une vitesse. Dix tests du lecteur et huit du contrôle
simulé passent. Les refus natifs restent conservés ; l'origine du rejet global
est inconnue. Une lecture courte des erreurs existantes de traced est préparée,
sans nouveau rendu, et attend un accord distinct. Pas de relance automatique si
elle reste inconclusive. Voir [relecture locale](NORMALES_TRACE_RELECTURE_LOCALE_2026-10-29.md).

La lecture A53 des journaux existants du 29 octobre est close : cinq commandes
en861,77 ms, identité du service identique avant/après. Deux messages retracent
la configuration et la fin de la session précédente ; aucun n'explique le
rejet global. Attribution inconclusive, aucun nouveau rendu ou changement du
téléphone. Piste close sans réessai. La suite est une décision locale de méthode
indépendante avant une nouvelle mesure, sans ignorer le refus actuel. Voir
[journaux du service](NORMALES_JOURNAUX_SERVICE_A53_INCONCLUSIFS_2026-10-29.md).

La suite locale du 29 octobre donne priorité au volet mémoire du candidat de
normales, indépendamment de la capture de présentations Android. Un lecteur PSS
vérifie host, renderers et clients des services sur trois rapports Diagnostic
historiques ; huit tests passent, sans additionner swap/estimations graphiques.
L'alerte thermique historique reste exclue. Ce n'est pas une nouvelle mesure du
candidat. Le raccordement d'acquisition et les identités vivantes de Banc restent
à préparer avant admission et paires mémoire ; aucune adoption ni nouveau plan
appareil. Voir [lecteur mémoire local](NORMALES_LECTEUR_MEMOIRE_LOCAL_2026-10-29.md).

Le raccordement mémoire du29 octobre est préparé : 24 tests locaux passent,
identités de processus et liaisons WebView encadrent les relevés, température et
APK sont vérifiés avant/après. Un seul contrôle de compatibilité sur la référence
Banc est prêt : ouverture normale, 90 s maximum, sans installation ni dessin
commandé, arrêt au premier refus. Aucun A53 utilisé dans ce lot ; accord distinct
encore requis. Un succès ne comparerait pas encore les variantes et ne prouverait
ni pic ni simultanéité. Voir [acquisition mémoire préparée](NORMALES_ACQUISITION_MEMOIRE_PREPAREE_2026-10-29.md).

Le contrôle mémoire A53 du29 octobre est clos avant ouverture de Banc : le rapport
Samsung d'alimentation dépasse le plafond de262144 octets, après quatre lectures
réussies. Aucun APK vérifié, aucune lecture mémoire ou dessin démarré. Fermeture
locale confirmée, terminaison distante de la commande non vérifiée indépendamment,
pas de session de mesure persistante. Le préfixe est conservé sans admission.
La suite locale prépare une lecture du seul état d'alimentation, sans relever
arbitrairement le plafond ni relancer cet essai. Voir [arrêt sur volume du rapport](NORMALES_MEMOIRE_A53_ETAT_ALIMENTATION_REFUSE_2026-10-29.md).

Le raccordement mémoire est corrigé localement le29 octobre en réutilisant le
lecteur d'état proto déjà présent et exécuté avec succès sur A53 (2492 octets
transportés). Son décodeur reste inchangé ; seule la phase power du conducteur
est remplacée. Les autres gardes mémoire restent identiques et29 tests locaux
passent. Le nouveau protocole v2 garde90s/34commandes et requiert un nouvel
accord avant un seul essai. Le refus v1 demeure intact ; aucun nouveau résultat
mémoire. Voir [état compact raccordé](NORMALES_MEMOIRE_ETAT_COMPACT_PREPARE_2026-10-29.md).

La lecture mémoire v2 est admise sur A53 le29 octobre :22commandes en3,56s,
APK référence exact avant/après, host/renderer et liaisons stables, température0.
Le retour HOT de Banc est confirmé. La somme de deux rapports PSS successifs
est163471Kio ; ce descriptif ne qualifie ni gain, pic, cinq cycles ou comparaison.
Le rejeu hors ligne des22réponses passe ; aucun nouvel ADB. Les29tests locaux
restent valides. L'admission du lecteur est close : préparer les phases mémoire
référence/candidat, sans refaire ce pilote identique. Voir [lecture A53 admise](NORMALES_LECTURE_MEMOIRE_A53_ADMISE_2026-10-29.md).

La préparation comparative du29 octobre corrige deux effets du banc : conservation
forte des matériaux retirés et extraction de pixels propre à la référence. Les
workers et les huit différences candidat restent inchangés ;22images et les
caches aprèscycles sont exacts,28tests conducteur passent. DeuxAPK Banc nouveaux
sont signés/vérifiés (payload Android inchangé), noninstallés. Cinqpaires alternées
et40instantanés au total sont préparés, avec retourAPK entrant et15min max.
Un accord installation distinct reste requis. Aucun résultat mémoire comparatif
ni pic/FPS/énergie établi ; lescycles ne sont pas des pertes decontexte. Voir
[comparaison mémoire prête](NORMALES_COMPARAISON_MEMOIRE_CINQ_PAIRES_PREPAREE_2026-10-29.md).

## Critères globaux restant à qualifier

Pour un candidat effectivement retenu : scènes pertinentes du plan, manque
Matterhorn distinct, froid/chaud distingués, cinq répétitions alternées par
scénario, aperçu et détail final à 95 % de couverture visible mesurés séparément,
gestes réels, convergence, longues tâches et frames présentées attribuées,
PSS de pointe/rétention après cinq cycles, retours chauds, hors ligne et
perte/restauration du contexte. S23 nécessite sa validation propre. Autonomie
seulement par sessions comparables sans recharge ; aucun gain déduit du CPU/RAM.

Ces contrôles se dimensionnent au changement retenu. Il n’est pas utile de
relancer toutes les campagnes des candidats abandonnés. Le plan complet reste
ouvert ; les lots caméra/zoom 2D sont clos et les preuves antérieures conservées.

## Conservation et sources

Le candidat suivant raccorde le nettoyage à `materialPool.ts`, avec quatre slots
de samplers partagés par matériau et aucune liste de générations. Dix cycles et
652 assertions passent ; les buffers RG retenus après cinq restaurations passent
de 2,5 Mio à zéro dans le banc, sans destruction complète du renderer. Cinq paires
de terrain, cinq de profondeur directe et deux de 2D sont exactes. Les samplers
des matériaux réutilisés et les clés de programmes sont conservés ; aucun code
produit ni dépendance n'est modifié. La prochaine étape est l'assemblage Diagnostic
local et sa vérification avant un test A53 autorisé. Voir
`NORMALES_POOL_SAMPLERS_BORNE_LOCAL_2026-10-11.md`. Les ombres complètes et les
mesures de mémoire/fluidité natives restent ouvertes.

Base du bilan : `3fedf3c8f6129dedb5d2cee446413138fededd0e`. La revue vérifie
que `src/` est inchangé depuis le commit du zoom adopté, les empreintes des
sources caméra, les qualifications citées et les cinq espaces Git. Les suites
produit inchangées sont réutilisées, sans nouvelle déclaration de check global
vert : sept défauts de formatage historiques persistent. Pas d’accès ADB,
modification produit, installation, push ou publication dans ce lot documentaire.

Sources datées et empreintes :
[revue du bilan](experiments/plan-status-2026-10-11/review.json).
Les rapports des premiers prototypes sont conservés dans leurs worktrees,
ceux des corrections récentes dans le principal. La revue n’archive aucun
réglage privé, APK ou pack ; elle distingue leurs observations historiques
des vérifications locales de conservation effectuées aujourd’hui.
