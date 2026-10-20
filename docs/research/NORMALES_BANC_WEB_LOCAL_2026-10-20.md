# Banc isolé — entrée Web et terrain synthétique, 20 octobre 2026

Une entrée Web dédiée démarre et rend quatre vraies tuiles de terrain dans
Chromium local. Les sept cas fonctionnels passent ; deux démarrages neufs de
la version finale donnent exactement les mêmes pixels WebGL **et** les mêmes
captures PNG, sans tolérance ajoutée. TypeScript, ESLint et les contrôles de
format/équivalence des sources propres au banc passent. Aucun téléphone ou
APK ; aucun fichier produit dans src/ ou android/ modifié.

Le simple import de Tile entraînait 149 modules, avec comptes Supabase, achats
et gestion des packs. Une seule frontière est remplacée dans la construction
du banc : src/modules/tileLoader.ts devient data-source.ts, source fermée aux
quatre tuiles prévues. Une coordonnée, un mode 2D, une réutilisation couleur ou
des options hors contrat provoquent un échec explicite ; aucune fausse réponse
de service ni fonction produit rendue artificiellement positive. La frontière
de lecture est donc différente de celle du produit et ne qualifie pas son
chargement depuis PMTiles ou OPFS.

Le bundle final épingle 74 sources, dont 62 modules effectivement émis. Il
conserve les fichiers réels Tile.ts, workerManager.ts, tileWorker.ts,
normalEncoding.ts, les files de construction, caches de textures, géométries
et matériaux. Le worker est vérifié dans sa construction distincte ; un premier
assemblage n'avait pas ce contrôle de provenance et n'a pas été admis comme
preuve complète. Les modules comptes, achats, gestion des packs et démarrage
produit sont absents du graphe émis. Le native guard du lot e8ec9716 n'est pas
exécuté par ce test Chromium et conserve ses limites de qualification Android.

Le jeu de données est **procédural et synthétique** : quatre couples PNG
Terrain-RGB/couleur 256×256, 550 621 octets au total, issus d'une formule entière
fixe et identifiés par taille et SHA-256. Il ne provient pas du pack Suisse.
Le profil fixe origine, résolution 32, date, caméra, buffer 640×480, DPR 1 et
désactivation des couches hors périmètre. Les identifiants internes et tout
l'état mémoire de Three.js ne sont pas déclarés identiques. Le profil et les
huit images sont contrôlés par empreinte avant import du rendu.

Avant cette lecture, le démarrage refuse une origine contenant localStorage,
sessionStorage, bases IndexedDB, caches ou Service Workers. Il ne supprime ni
ne migre rien. Ces contrôles Web ne constituent pas un protocole Android de
reconnaissance, réinitialisation ou sauvegarde des données. Le worker réel crée
ses deux caches habituels et y écrit les huit blobs fournis : ces écritures
connues font partie de ce démarrage neuf. La source fournit les images sans
requête réseau dans le worker ; le test vérifie ses réponses et les huit clés
finales. La relecture d'une origine déjà peuplée et le scénario chaud restent
hors du contrat de ce lot.

Les cas Chromium finaux sont : deux origines neuves, stockage local étranger,
cache étranger, profil altéré, PNG altéré et mauvaise URL d'entrée. Les deux
premiers produisent quatre maillages, quatre réponses worker complètes,
normales et shaders présents, au moins quatre appels de rendu et une surface
effectivement différente du fond. Les cinq refus se produisent avant création
des workers ; les sentinelles étrangères restent intactes. Aucune requête
hors de l'origine du serveur 127.0.0.1 du test n'est admise ou observée. Ces
résultats ne sont pas une preuve générale concernant toutes les API natives,
les sockets ou les Service Workers : le contexte de test bloque ces derniers.

Le premier scénario parallèle passait les contrôles fonctionnels, mais échouait
à l'égalité exacte des images. Une paire de captures conservée diffère sur 14
composantes sur 921 600, avec écart maximal 5. Le résultat négatif n'est pas
transformé en succès par une tolérance. Le pilote synthétique charge désormais
les tuiles et attend leur maillage dans un ordre fixe, puis fait converger le
fondu avec un pas de simulation fixe. Deux démarrages de cette version, puis
deux de la construction finale après contrôle des types/formats, ont un
framebuffer et une capture strictement identiques. Cette correction du pilote
est cohérente avec une dépendance à l'ordre d'arrivée/création des ressources ;
elle ne prouve pas à elle seule le mécanisme GPU exact de l'écart initial.

Ce choix séquentiel concerne la **préparation synthétique**, pas une mesure du
chargement concurrent d'une carte en mouvement. Le gestionnaire réel crée
quatre workers pour la largeur fixée à 640 pixels ; ils ne sont pas remplacés,
mais le pilote ne les sature pas. Les mesures d'images/s, mémoire, CPU, autonomie,
coût de capture ≤5 ms et comparaison native des normales restent ouvertes.
Le readPixels de contrôle complet n'est pas présenté comme une capture admise
dans cette limite de 5 ms. Aucun résultat de performance n'est déduit.

Le bundle final, images comprises, occupe 3 178 270 octets. Les constructions
intermédiaires restent locales ; elles et les caches Vite sont exclus de Git.
Seuls les petits programmes, profils, images synthétiques, captures et preuves
sont archivés. Aucun pack de 620 Mo, APK de référence ou répertoire produit
recopié. Les deux APK canoniques et les cinq espaces de travail sont vérifiés
et préservés ; commit local uniquement, sans push.

La suite locale est de préparer des extraits exacts du pack v6, avec les
élévations parentes et leur rééchantillonnage réel, puis la paire référence/
candidat dont seule l'implémentation des normales doit différer. Réutiliser la
frontière de données et la provenance worker vérifiées ici ; ne pas reprendre
main.ts ou appInit.ts du produit. L'égalité des entrées et les scénarios froid/
chaud, couverture, caméra, gestes et cycle de vie devront être contrôlés avant
un essai A53 séparément autorisé. Android WebView, le garde natif et un APK
installable ne sont pas qualifiés par ce lot. Three.js reste retenu.

Preuves : outputs/progressive-terrain/normal-isolated-bench-web-local-2026-10-20/.
Archive : experiments/isolated-bench-web-local-2026-10-20/manifest.json.
