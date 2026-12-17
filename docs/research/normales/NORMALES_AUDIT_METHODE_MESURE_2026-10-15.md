# Normales — audit de la méthode de mesure, 15 octobre 2026

**La méthode actuelle n'est pas encore admise pour comparer la mémoire ou la
fluidité sur téléphone. Le blocage dépasse le seul manifeste à 5 ms : préparation
coûteuse, retour mémoire non contrôlé, garde caméra actif pendant les rendus et
collecte des indicateurs encore incomplète.** Aucun budget n'est relevé, aucun
ancien échec reclassé. Three.js et le candidat RG/gardes restent inchangés.

Audit local depuis `59265b34`, dans les étapes 1/7 du
[plan initial](../plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md).
Il clôt l'analyse prévue après le [transport dense non retenu](NORMALES_TRANSPORT_DENSE_LOCAL_2026-10-13.md).
Aucun appareil accédé, APK produit, pilote natif relancé ou code produit modifié.

## Ce qui se déroule avant, pendant et après la fenêtre

| Moment      | Travail du pilote actuel                                                                                                                                                               | Limite de l'interprétation                                                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Avant       | Admission 2D, passage 3D, caméra imposée avec demande active, résidence stable, masque de couverture, empreinte complète, trois relevés espacés de 550 ms, scène/format et appariement | Les contrôles vérifient les états échantillonnés ; ils allouent et peuvent chauffer CPU/GPU. Aucun contrôle de stabilisation de la mémoire ne suit l'empreinte.    |
| Juste avant | Démarrage Perfetto, ancres navigateur/Android, attente de 20 ms, marqueur `begin`                                                                                                      | Les ancres ont des bornes de trajet ; les 20 ms ne prouvent pas un retour mémoire ou thermique.                                                                    |
| Pendant     | Fenêtre de 30 à 35 s ; garde caméra, callback d'horloge à chaque soumission, trace Perfetto                                                                                            | Pas de lecture complète du cache, masque ou empreinte dans cette fenêtre. Les deux hooks et la trace restent une charge à qualifier.                               |
| Après `end` | Ancres, trois relevés, masque, empreinte, trois autres relevés, contrôles d'identité, fin de trace et analyse                                                                          | La trace peut contenir ces opérations lourdes. Une future analyse doit découper par les marqueurs et leurs marges, jamais traiter toute la trace comme la fenêtre. |

L'orchestrateur `pilot.mjs` et le conducteur `native.mjs` sont audités ensemble.
Le garde fixe impose `isUserInteracting=true` ; c'est une scène prescrite à
demande active. Ce scénario ne mesure ni le repos normal ni la navigation libre.
Le callback d'horloge ne crée pas de RAF supplémentaire, mais compte des
soumissions CPU, pas des images présentées sur Android.

## Budgets distincts, tous conservés

| Contrôle                           | Budget actuel                                                     | Ce qu'il borne réellement                                                                                                             |
| ---------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Lecture légère et capture complète | 5 ms par appel                                                    | Intervalle synchrone chronométré dans le helper. Pour la capture complète : sept phases, huit lectures d'horloge.                     |
| Résidence stable                   | 60 s partagées                                                    | Attentes, communication et canonisation PC incluses. Le délai est vérifié entre opérations, sans annuler une opération déjà en cours. |
| Couverture                         | 1 500 ms ; 128 propriétaires ; 4 millions de pixels               | Préparation hors fenêtre avec rendu de masque, lecture GPU et objets temporaires.                                                     |
| Empreinte                          | 30 s ; 160 entrées ; 4 Mio par ressource ; 384 Mio cumulés hashés | Préparation complète, y compris relectures des canvas mutables ; chaque snapshot interne reste soumis à 5 ms.                         |
| Message brut                       | 4 Mio vérifiés sur PC                                             | Taille JSON après arrivée ; ce contrôle ne borne pas l'allocation ou la sérialisation déjà effectuée sur téléphone.                   |

Les documents d'origine définissent des plafonds de protection, sans apporter
de calibration démontrant une neutralité de la méthode sur A53. Dans le corpus
audité, aucune dérivation expérimentale de 5 ms comme seuil de neutralité globale
n'est fournie. Cela ne justifie pas de le modifier après observation des échecs.
Les plafonds de couverture et d'empreinte répondent à un autre besoin : borner
une préparation explicitement hors fenêtre. Leur respect ne qualifie pas le
coût du garde caméra ni la mémoire de la fenêtre suivante.

`observerMs` ne comprend pas le retour sérialisé de la page, le transfert,
la taille JSON calculée sur PC, ni sa canonisation. Le trajet hôte enregistré
contient plusieurs de ces coûts sans les séparer côté téléphone. Un appel
accepté à 4,9 ms ne devient donc pas une opération distante totale sous 5 ms.
Les durées murales ne permettent pas non plus d'attribuer tout un dépassement
à du calcul CPU plutôt qu'à l'ordonnancement ou à une pause.

## Empreintes : beaucoup de relectures, pas un snapshot unique

Le helper complet appelle `snapshot()` au début, à chaque contrôle `unchanged()`,
puis à la fin. Ces contrôles ont lieu pour chaque entrée, après chaque ressource
hashée, pour chaque canvas revérifié et une dernière fois avant la sortie.
Pour un appel terminé, le nombre est donc :

`snapshots internes = entrées + ressources hashées + canvas revérifiés + 3`.

Six cas comptés dans le vrai helper, avec 1, 3 et 8 entrées, en DataTexture et
canvas simulés, confirment la formule. Ils vérifient aussi la fermeture du
lecteur et la restauration de la frontière globale simulée. Ils ne mesurent
pas le temps A53 ni le GPU.

La préparation A53 sauvegardée du 13 octobre contient 120 entrées, 274 ressources
hashées et 43 canvas revérifiés : **440 snapshots internes sont déduits du code
inchangé**. Ce n'est pas un compteur enregistré sur l'appareil et les durées
individuelles ne sont pas conservées. On ne peut ni les sommer a posteriori ni
attribuer à ces relectures la cause précise des échecs à 5,6 ou 6,2 ms.

Ce même appel enregistré prend **4 347,1 ms**, traite 197 145 792 octets cumulés
et consacre **165,8 ms** à la passe finale synchrone des canvas, dont 98,4 ms
au SHA synchrone. Le masque précédent prend 53,1 ms. Ces observations sont
hors fenêtre. La collecte de l'empreinte avait réussi, mais cette campagne
avait ensuite été refusée par l'ancien contrôle caméra : elle reste refusée.

La réduction des témoins à 1 376 octets est réelle, tout comme le compteur de
scratch logique de 3 147 104 octets. Ces chiffres ne comptent pas les copies
internes du navigateur, le stockage natif des canvas ou les déchets attendant
leur collecte. La fermeture réduit le canvas à 1×1 et retire les références
temporaires ; elle ne prouve pas que le PSS est revenu à son niveau antérieur.
Les trois observations structurelles après préparation ne contrôlent pas cela.

## Charge qui reste dans la fenêtre

Le vrai garde caméra reconstruit la pose, actualise ses matrices et vérifie le
cadrage dans le hook de scène puis après chaque rendu. Les conversions de
vecteurs et copies de matrices produisent des tableaux temporaires. Il conserve
le dernier enregistrement de pose, sans conserver lui-même tout l'historique.

Une composition locale du vrai garde et du vrai contrôleur d'horloge avec des
objets Three.js effectue 100 callbacks : 900 appels `toArray` sur les trois
vecteurs instrumentés, 100 enregistrements de pose distincts et 102 lectures
d'horloge de fenêtre, début et fin compris. Les hooks, la demande active et les
propriétaires sont restaurés. Le conducteur de callbacks est simulé : **aucune
durée, taille du tas ou allocation native n'est déduite de ces comptes**.

Ces observations suffisent à refuser l'hypothèse « aucune charge dans la fenêtre ».
Elles ne démontrent pas un surcoût problématique : une calibration appariée du
montage exact reste nécessaire. La calibration solaire historique d'un autre
observateur ne se transfère pas à ces hooks.

## Ce que le pilote n'est pas encore censé produire

Le pilote se déclare `pilotAdmissionOnly`. Sa trace active FrameTimeline et
`process_stats` avec scan initial des processus ; elle ne constitue pas une
collecte attribuée de PSS de pointe/rétention. Aucun collecteur PSS n'est raccordé
dans ce conducteur. L'analyse fournie vérifie aujourd'hui les ancres, domaines
de trace et erreurs ; elle n'appelle pas encore le helper séparé de comptage
des présentations éligibles. La présence de FrameTimeline dans la configuration
ne signifie donc pas que des FPS ont été calculés.

Les 2 ms de précision navigateur et 100 ppm de dérive restent des hypothèses
déclarées, avec `physicalBoundsMeasured=false`. Un alignement cohérent sous ces
hypothèses ne constitue pas leur calibration matérielle. Ces limites étaient
déjà annoncées ; elles ne sont pas des gains manquants que l'audit aurait mesurés.

Le dernier pilote A53 reste arrêté au premier manifeste 2D à **5,6 ms > 5 ms**,
sans candidat ni fenêtre. Ses six vérifications de restauration restent vraies.
Ni cette campagne ni les campagnes précédentes ne sont relancées ou réécrites.

## Décision et prochaine action bornée

L'audit est terminé. **Ne pas fabriquer une nouvelle variante de capture ou un
APK pour tenter simplement de franchir la garde actuelle.** Le format dense et
les captures spécialisées non retenus restent écartés. L'adoption RG/gardes et
la comparaison globale du plan restent ouvertes, sans gain PSS/FPS revendiqué.

La prochaine action utile est un banc local ciblé des deux hooks composés :
vérifier une éventuelle réduction des temporaires et mesurer son coût avec et
sans instrumentation, en conservant le même scénario et les contrôles exacts.
Si ce banc ne fournit pas une méthode défendable, arrêter cette piste.

Avant tout nouvel essai natif, un contrat distinct devra préciser la question
mesurée, les critères d'arrêt avant les résultats, les fenêtres et indicateurs,
la calibration des hooks/trace/horloges, l'attribution mémoire et le traitement
des effets de préparation. Une pause fixe, une purge, une chauffe favorable ou
un GC forcé ne suffiront pas à qualifier la neutralité. Un éventuel protocole
différent ne réhabilitera aucun résultat ancien.

## Conservation et contrôle

Sources, extraits avec lignes, empreintes des données historiques, six cas de
dénombrement et composition des 100 callbacks sont conservés dans
[l'audit lisible](experiments/normal-measurement-audit-local-2026-10-15/audit.json).
Les cinq espaces Git et les fichiers étrangers sont contrôlés ; aucun APK,
pack, donnée privée ou binaire n'est ajouté à l'archive. Les suites produit
inchangées ne sont pas relancées et aucun nouveau check global vert n'est annoncé.
